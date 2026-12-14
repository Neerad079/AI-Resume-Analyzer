import { useState } from 'react';
import { count } from '../../lib/format';
import { GRADES, polish } from '../../lib/results';
import CopyButton from '../CopyButton';
import { Grade, Mark } from '../Pen';
import { Issues, Part, WithGaps, Yours } from './parts';

export default function PolishResult({ data }) {
  const r = polish(data);
  const [only, setOnly] = useState('');
  const graded = Object.keys(GRADES).filter((g) => r.tally[g]);
  const shown = only ? r.bullets.filter((b) => b.grade === only) : r.bullets;

  return (
    <>
      <div className="verdict">
        {r.overall && <div className="verdict__marks"><Mark value={r.overall} of="overall" /></div>}
        <div className="verdict__say">
          <h2>{r.overall ? GRADES[r.overall] : 'Your bullets'}</h2>
          {r.summary && <p>{r.summary}</p>}
          <p className="small">Grades go from D up to S. This looked at {count(r.bullets.length, 'bullet')}.</p>
        </div>
      </div>

      <section className="part">
        <div className="part__side">
          <h2>Bullet by bullet</h2>
          <p>Yellow in a rewrite is a gap. Put your real number there.</p>
          {graded.length > 1 && (
            <div className="sift" role="group" aria-label="Show bullets by grade">
              <button type="button" aria-pressed={!only} onClick={() => setOnly('')}>All</button>
              {graded.map((g) => <button type="button" key={g} aria-pressed={only === g} onClick={() => setOnly(g)}>{g} <small>{r.tally[g]}</small></button>)}
            </div>
          )}
        </div>
        <ul className="rewrites bullets">
          {shown.map((b) => (
            <li key={b.id}>
              <Grade value={b.grade} />
              <div>
                {b.was && <p className="was"><Yours>{b.was}</Yours></p>}
                {b.problem && <p>{b.problem}</p>}
                {b.now && b.now !== b.was && (
                  <>
                    <p className="now"><WithGaps>{b.now}</WithGaps></p>
                    {b.ask && <p className="pen ask-pen">{b.ask}</p>}
                    <p className="acts">
                      <CopyButton text={b.now} what="this rewrite" />
                    </p>
                    {b.parts.length > 0 && (
                      <details className="more">
                        <summary>How it’s put together</summary>
                        <dl>{b.parts.map(([name, said]) => <div key={name}><dt>{name}</dt><dd><WithGaps>{said}</WithGaps></dd></div>)}</dl>
                      </details>
                    )}
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Part title="Where to start" show={r.first.length > 0}><Issues items={r.first.map((problem) => ({ problem }))} /></Part>
      <Part title="Stronger verbs" about="For the weak ones on your page." show={r.verbs.length > 0}>
        <ul className="lines">{r.verbs.map((v, i) => <li key={i}><p><Yours>{v.weak}</Yours> could be {v.better.join(', ')}</p></li>)}</ul>
      </Part>
    </>
  );
}
