import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/client';
import FormInput from '../../components/FormInput';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', roll_number: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await register(form);
      navigate('/student');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h1>Create Student Account</h1>
        <div className="subtitle">Register to start ordering from the canteen</div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <FormInput label="Full Name" value={form.name} onChange={update('name')} required minLength={2} />
          <FormInput label="Email" type="email" value={form.email} onChange={update('email')} required />
          <FormInput label="Student ID" placeholder="e.g. STD101" value={form.roll_number} onChange={update('roll_number')} required />
          <FormInput label="Password" type="password" value={form.password} onChange={update('password')} required minLength={6} />
          <button className="btn btn-primary" type="submit" disabled={isSubmitting} style={{ width: '100%' }}>
            {isSubmitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <div style={{ marginTop: 18, fontSize: 13, textAlign: 'center' }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
