// Something went wrong. Says what, and keeps the server's own words one click away.
export default function Notice({ title = 'That didn’t work', problem, children }) {
  if (!problem) return null;
  const { text, details } = typeof problem === 'string' ? { text: problem } : problem;
  return (
    <div className="notice" role="alert">
      <p><strong>{title}</strong></p>
      <p>{text}</p>
      {children}
      {details && <details><summary>What the server said</summary><code>{details}</code></details>}
    </div>
  );
}
