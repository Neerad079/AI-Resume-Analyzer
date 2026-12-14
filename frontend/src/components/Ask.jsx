import { useEffect, useRef, useState } from 'react';
import { explain } from '../lib/errors';
import Notice from './Notice';

// Asks before something is deleted for good. `doing` runs on yes, and the dialog stays open if it fails.
export default function Ask({ title, children, yes = 'Delete it', no = 'Keep it', doing, onClose }) {
  const box = useRef(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  useEffect(() => { box.current.showModal(); }, []);

  async function go() {
    if (busy) return;
    setBusy(true); setProblem(null);
    try {
      await doing();
      onClose();
    } catch (err) {
      setProblem(explain(err)); setBusy(false);
    }
  }

  return (
    <dialog ref={box} className="ask" aria-labelledby="ask-h" onClose={onClose}>
      <h2 id="ask-h">{title}</h2>
      {children}
      <Notice problem={problem} />
      <p className="acts">
        <button type="button" className="btn btn--plain" autoFocus onClick={() => box.current.close()}><span>{no}</span></button>
        <button type="button" className="btn" aria-disabled={busy || undefined} onClick={go}><span>{busy ? 'Deleting' : yes}</span></button>
      </p>
    </dialog>
  );
}
