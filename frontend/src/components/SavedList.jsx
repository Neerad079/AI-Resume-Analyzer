import { Link } from 'react-router-dom';
import { date } from '../lib/format';
import { Written } from './Pen';

// Saved results, one to a line: the job, which tool, when, and the mark it got
export default function SavedList({ rows, onDelete }) {
  return (
    <ul className="saved">
      {rows.map((r) => (
        <li key={r.key}>
          <Link to={`/history?open=${r.key}`}>
            <span className="saved__what">
              <strong>{r.job || r.toolName}</strong>
              <small>{r.job && r.toolName}{r.resume && `${r.job ? ', read' : 'Read'} from “${r.resume}”`}</small>
            </span>
            <span className="saved__when">{date(r.when)}</span>
            {r.mark && <span className="saved__mark pen"><Written>{r.mark.value}</Written><span className="sr"> {r.mark.of}</span></span>}
          </Link>
          {onDelete && <button type="button" className="link" onClick={() => onDelete(r)}>Delete<span className="sr"> {r.toolName}{r.job && `, ${r.job}`}, {date(r.when)}</span></button>}
        </li>
      ))}
    </ul>
  );
}
