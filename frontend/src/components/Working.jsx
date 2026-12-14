import { useEffect, useMemo, useState } from 'react';

function useSeconds(since) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return Math.max(0, Math.round((now - since) / 1000));
}

// The wait, while the AI reads. The pen goes down your own page, and the clock is real.
export default function Working({ title, since, text, onCancel }) {
  const seconds = useSeconds(since);
  const lines = useMemo(() => text.split('\n').map((l) => l.trim()).filter((l) => l.length > 2).slice(0, 18), [text]);

  return (
    <section className="working" aria-labelledby="working-h">
      <div className="yours working__sheet" aria-hidden="true">
        {lines.map((line, i) => <p key={i} style={{ '--i': i }}><span>{line}</span></p>)}
      </div>
      <div className="working__say">
        <div role="status"><h2 id="working-h">{title}</h2></div>
        <p className="working__time" aria-hidden="true">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</p>
        <p>This can take a minute or two. It carries on if you open another page.</p>
        <p><button type="button" className="link" onClick={onCancel}>Cancel</button></p>
      </div>
    </section>
  );
}
