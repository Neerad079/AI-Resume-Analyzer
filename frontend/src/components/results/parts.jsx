import { capital, fullStop } from '../../lib/format';
import { Plus, Tick } from '../Pen';
import './results.css';

// A section of a result: its name in the margin, what it says beside it. Nothing at all if there's nothing to say.
export function Part({ title, note, about, show = true, children }) {
  if (!show) return null;
  return (
    <section className="part">
      <div className="part__side">
        <h2>{title}</h2>
        {about && <p>{about}</p>}
        {note && <p className="pen">{note}</p>}
      </div>
      <div className="part__body">{children}</div>
    </section>
  );
}

// Problems, each with its fix
export function Issues({ items }) {
  return (
    <ul className="lines">
      {items.map(({ name, problem, fix }, i) => (
        <li key={i}>
          <div>
            <p>{name && <strong>{fullStop(name)} </strong>}{fullStop(name ? capital(problem) : problem)}</p>
            {fix && <p className="fix"><b>Fix:</b> {fullStop(fix)}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Ticks({ items }) {
  return <ul className="lines">{items.map((item, i) => <li key={i}><Tick /><p>{item}</p></li>)}</ul>;
}

export function Words({ items, missing }) {
  return <ul className="words">{items.map((item, i) => <li key={i}>{missing && <Plus />}{item}</li>)}</ul>;
}

// Words taken from your resume
export const Yours = ({ children }) => <span className="hl">{children}</span>;

// A rewrite can hold gaps like [~X%] for numbers only you know. They show as blanks in your colour.
export function WithGaps({ children }) {
  return String(children).split(/(\[[^\]]{1,60}\])/).map((bit, i) => (
    i % 2 ? <mark className="gap" key={i}>{bit.slice(1, -1)}</mark> : bit
  ));
}
