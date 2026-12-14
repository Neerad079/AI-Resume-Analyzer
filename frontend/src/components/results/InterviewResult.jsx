import { capital, fullStop } from '../../lib/format';
import { interview } from '../../lib/results';
import { Mark } from '../Pen';
import { Part, Ticks, Yours } from './parts';

const Pairs = ({ items }) => <dl className="pairs">{items.map(([name, said]) => said && <div key={name}><dt>{name}</dt><dd>{said}</dd></div>)}</dl>;

// What they'll notice, what it suggests to them, and last what to do about it
const Chain = ({ items, answer }) => (
  <ul className="lines">
    {items.map(([what, ...rest], i) => {
      const last = rest.at(-1);
      return (
        <li key={i}>
          <div>
            <p><strong>{fullStop(capital(what))}</strong> {rest.slice(0, -1).map((bit) => fullStop(capital(bit))).join(' ')}</p>
            {last && <p className="fix"><b>{answer}:</b> {fullStop(last)}</p>}
          </div>
        </li>
      );
    })}
  </ul>
);

export default function InterviewResult({ data }) {
  const r = interview(data);
  return (
    <>
      <div className="verdict">
        {r.score != null && <div className="verdict__marks"><Mark value={r.score} of="out of 10" label="Confidence in hiring you" /></div>}
        <div className="verdict__say">
          <h2>{r.risk || 'Your interview'}</h2>
          {r.concern && <p>{r.concern}</p>}
        </div>
      </div>
      <Part title="Questions to expect" about="Answer each one out loud before you read the strong version." show={r.questions.length > 0}>
        <ol className="questions">
          {r.questions.map((q, i) => (
            <li key={i}>
              {q.kind && <p className="kind">{q.kind[0] + q.kind.slice(1).toLowerCase()}</p>}
              <h3>{q.ask}</h3>
              {q.why && <p>{q.why}</p>}
              <Pairs items={[['A weak answer', q.weak], ['A strong answer', q.strong]]} />
            </li>
          ))}
        </ol>
      </Part>
      <Part title="What they may not believe" note="have proof ready" show={r.doubts.length > 0}>
        <ul className="lines">
          {r.doubts.map((d, i) => <li key={i}><div><p><Yours>{d.claim}</Yours></p>{d.why && <p className="fix">{d.why}</p>}{d.say && <p className="fix"><b>Say:</b> {d.say}</p>}</div></li>)}
        </ul>
      </Part>
      <Part title="How to answer the hard ones" show={r.defences.length > 0}>
        <ul className="questions">{r.defences.map((d, i) => <li key={i}><h3>{d.threat}</h3><Pairs items={d.say} /></li>)}</ul>
      </Part>
      <Part title="Where they may push" show={r.soft.length > 0}><Chain items={r.soft} answer="Get ahead of it" /></Part>
      <Part title="How the team works" about="Read between the lines of the job post." show={r.culture.length > 0}><Chain items={r.culture} answer="Show you fit" /></Part>
      <Part title="What holds up" about="Come back to these when a question goes badly." show={r.strengths.length > 0}><Ticks items={r.strengths} /></Part>
    </>
  );
}
