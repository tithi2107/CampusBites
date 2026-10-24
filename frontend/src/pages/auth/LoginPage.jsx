import { useState } from 'react';
import { Link } from 'react-router-dom';
import FormInput from '../../components/FormInput';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    // TODO: wire up to the auth API
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h1>Campus Canteen</h1>
        <div className="subtitle">Sign in to order food or manage the canteen</div>

        <form onSubmit={handleSubmit}>
          <FormInput label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <FormInput label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>
            Sign In
          </button>
        </form>

        <div style={{ marginTop: 18, fontSize: 13, textAlign: 'center' }}>
          New student? <Link to="/register">Create an account</Link>
        </div>
      </div>
    </div>
  );
}
