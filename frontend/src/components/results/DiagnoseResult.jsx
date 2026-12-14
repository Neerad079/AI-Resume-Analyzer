import { diagnosis } from '../../lib/results';
import CopyButton from '../CopyButton';
import { Mark } from '../Pen';
import { Issues, Part, Ticks, WithGaps, Words, Yours } from './parts';

export default function DiagnoseResult({ data }) {
  const r = diagnosis(data);
  const gaps = r.rewrites.some((b) => /\[[^\]]+\]/.test(b.now));
  return (
    <>
      <div className="verdict">
        <div className="verdict__marks">
          {r.software != null && <Mark value={r.software} of="out of 10" label="For software" />}
          {r.recruiter != null && <Mark value={r.recruiter} of="out of 10" label="For a recruiter" />}
        </div>
        {r.signal && (
          <div className="verdict__say">
            <h2>{r.signal}</h2>
            <p>That’s the overall signal this page sends. Work down from the top: the first problems cost you the most.</p>
          </div>
        )}
      </div>
      <Part title="Fix first" about="These can get a resume dropped before anyone reads it." note="start here" show={r.critical.length > 0}><Issues items={r.critical} /></Part>
      <Part title="Fix next" about="These leave a weaker impression." show={r.moderate.length > 0}><Issues items={r.moderate} /></Part>
      <Part title="Small things" show={r.minor.length > 0}><Issues items={r.minor} /></Part>
      <Part title="Words for this kind of job" about="Add the missing ones only if they’re true of you." show={r.present.length + r.weak.length + r.missing.length > 0}>
        {r.missing.length > 0 && <><h3>Missing</h3><Words items={r.missing} missing /></>}
        {r.weak.length > 0 && <><h3>Mentioned, but barely</h3><Words items={r.weak} /></>}
        {r.present.length > 0 && <><h3>Already there</h3><Words items={r.present} /></>}
      </Part>
      <Part title="Your weakest lines, rewritten" about={gaps ? 'Yellow in a rewrite is a gap. Put your real number there.' : 'The AI can make numbers up. Swap in your real ones before you use a line.'} show={r.rewrites.length > 0}>
        <ul className="rewrites">
          {r.rewrites.map((b, i) => (
            <li key={i}>
              {b.was && <p className="was"><Yours>{b.was}</Yours></p>}
              <p className="now"><WithGaps>{b.now}</WithGaps></p>
              {b.why && <p>{b.why}</p>}
              <CopyButton text={b.now} what={`rewrite ${i + 1}`} />
            </li>
          ))}
        </ul>
      </Part>
      <Part title="What already works" show={r.good.length > 0}><Ticks items={r.good} /></Part>
      <Part title="What to do, in order" show={r.todo.length > 0}>
        <ol className="lines numbered">{r.todo.map((step, i) => <li key={i}><p>{step}</p></li>)}</ol>
      </Part>
    </>
  );
}
