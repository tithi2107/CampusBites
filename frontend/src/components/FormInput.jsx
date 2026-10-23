export default function FormInput({ label, type = "text", value, onChange, required, error, as = "input", children, ...rest }) {
  return (
    <div className="form-group">
      {label && <label>{label}</label>}
      {as === "select" ? (
        <select className="form-select" value={value} onChange={onChange} required={required} {...rest}>
          {children}
        </select>
      ) : as === "textarea" ? (
        <textarea className="form-textarea" value={value} onChange={onChange} required={required} {...rest} />
      ) : (
        <input className="form-input" type={type} value={value} onChange={onChange} required={required} {...rest} />
      )}
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
