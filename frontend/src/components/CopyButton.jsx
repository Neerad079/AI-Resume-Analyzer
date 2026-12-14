import { useEffect, useRef, useState } from 'react';

export default function CopyButton({ text, what }) {
  const [said, setSaid] = useState('');
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setSaid('Copied');
    } catch {
      setSaid('Couldn’t copy. Select the text instead.');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaid(''), 2200);
  }

  return (
    <span className="copy">
      <button type="button" className="link" onClick={copy}>Copy<span className="sr"> {what}</span></button>
      <span role="status" className="copy__said">{said}</span>
    </span>
  );
}
