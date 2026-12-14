import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { historyAPI } from '../api';
import Ask from '../components/Ask';
import Notice from '../components/Notice';
import ToolResult from '../components/results/ToolResult';
import SavedList from '../components/SavedList';
import { useDesk } from '../context/desk';
import { useSlow, WAKING } from '../hooks/useSlow';
import { useTitle } from '../hooks/useTitle';
import { date } from '../lib/format';
import { merge, olderRows, rowsOf } from '../lib/saved';
import { TOOLS } from '../lib/tools';
import './desk.css';

const PAGE = 50;

// The list of everything you've saved. With ?open=<key> in the address, one of them in full.
export default function HistoryPage() {
  const { saved, loadSaved } = useDesk();
  const [older, setOlder] = useState({ items: [], pages: 0, next: 0, tried: false });
  const [tool, setTool] = useState('');
  const [resume, setResume] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const open = params.get('open');

  // Results from before they were kept with a resume. They're extra, so if they don't load the page goes on without them.
  const loadOlder = useCallback(async (page) => {
    try {
      const { data } = await historyAPI.list(page, PAGE);
      setOlder((was) => ({ items: page ? [...was.items, ...(data.content ?? [])] : data.content ?? [], pages: data.totalPages ?? 0, next: page + 1, tried: true }));
    } catch {
      setOlder((was) => ({ ...was, tried: true }));
    }
  }, []);
  useEffect(() => { loadSaved(); loadOlder(0); }, [loadSaved, loadOlder]);

  const rows = useMemo(() => { const kept = rowsOf(saved.list); return merge(kept, olderRows(older.items, kept)); }, [saved.list, older.items]);
  const one = open && rows.find((r) => r.key === open);
  // The older ones are worth waiting for only when there's nothing else to show, or when one of them is what you opened
  const waiting = saved.status === 'loading' || (!older.tried && (!rows.length || !!open?.startsWith('old-')));
  const gone = open && !one && !waiting && saved.status === 'ready';
  const slow = useSlow(waiting);
  useTitle(one ? `${one.job || one.toolName}, saved result` : 'History');

  const resumes = [...new Set(rows.map((r) => r.resume).filter(Boolean))];
  const ofResume = resume ? rows.filter((r) => r.resume === resume) : rows;
  const shown = tool ? ofResume.filter((r) => r.tool === tool) : ofResume;
  const sift = (id, name) => (
    <button type="button" key={id} aria-pressed={tool === id} onClick={() => setTool(id)}>{name} <small>{ofResume.filter((r) => !id || r.tool === id).length}</small></button>
  );

  async function remove(r) {
    await (r.key.startsWith('old-') ? historyAPI.delete(r.key.slice(4)) : historyAPI.deleteResult(r.key));
    await Promise.all([loadSaved(), loadOlder(0)]);
    if (open) navigate('/history', { replace: true });
  }

  return (
    <div className="desk" key={open}>
      {open ? (
        <div className="head">
          <h1 className="long">{one ? one.job || one.toolName : gone ? 'That result isn’t here' : 'Saved result'}</h1>
          <div className="head__side">
            {one && <p>{one.job && `${one.toolName}. `}Saved {date(one.when)}{one.resume && `, read from “${one.resume}”`}.</p>}
            {gone && <p>It may have been deleted.</p>}
            <p className="acts">
              <Link className="link" to="/history">Back to your history</Link>
              {one && <button type="button" className="link" onClick={() => setDeleting(one)}>Delete it</button>}
            </p>
          </div>
        </div>
      ) : (
        <div className="head">
          <h1>History</h1>
          <p>Every result you’ve saved, newest first.</p>
        </div>
      )}

      <div>
        {saved.status === 'failed' && (
          <Notice title="Your history didn’t load" problem={saved.problem}><p><button type="button" className="link" onClick={loadSaved}>Try again</button></p></Notice>
        )}
        {waiting && !one && <p role="status">{slow ? WAKING : 'Getting your results'}</p>}
        {one && <ToolResult tool={one.tool} data={one.data} />}

        {!open && !waiting && saved.status === 'ready' && !rows.length && <p className="none">Nothing saved yet. Run a tool, then press “Save this” on the result.</p>}
        {!open && !waiting && rows.length > 0 && (
          <>
            <div className="sifts">
              <div className="sift" role="group" aria-label="Show results from one tool">
                {sift('', 'All')}
                {TOOLS.filter((t) => rows.some((r) => r.tool === t.id)).map((t) => sift(t.id, t.name))}
              </div>
              {resumes.length > 1 && (
                <select className="input" aria-label="Show results from one resume" value={resume} onChange={(e) => setResume(e.target.value)}>
                  <option value="">Every resume</option>
                  {resumes.map((name) => <option key={name}>{name}</option>)}
                </select>
              )}
            </div>
            {shown.length > 0 ? <SavedList rows={shown} onDelete={setDeleting} /> : <p className="none">Nothing from that tool with this resume.</p>}
            {older.next < older.pages && <p><button type="button" className="link" onClick={() => loadOlder(older.next)}>Load older results</button></p>}
          </>
        )}
      </div>

      {deleting && (
        <Ask title="Delete this result?" doing={() => remove(deleting)} onClose={() => setDeleting(null)}>
          <p>{deleting.toolName}{deleting.job && ` for ${deleting.job}`}, saved {date(deleting.when)}. Your resume stays.</p>
        </Ask>
      )}
    </div>
  );
}
