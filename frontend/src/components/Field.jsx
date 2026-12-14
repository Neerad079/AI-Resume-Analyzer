// A labelled field with an optional hint and error. `as` picks the element: input, textarea or select.
// `extra` sits across from the label, for a button such as "Show".
export default function Field({ id, label, hint, extra, error, as: Control = 'input', children, className = '', ...rest }) {
  return (
    <div className={`field ${className}`}>
      <div className="field__top">
        <label htmlFor={id}>{label}{hint && <small>{hint}</small>}</label>
        {extra}
      </div>
      <Control id={id} className="input" aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} {...rest}>
        {children}
      </Control>
      {error && <p className="field__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
