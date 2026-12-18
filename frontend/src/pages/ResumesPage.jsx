import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { accountAPI, historyAPI, resumeAPI } from '../api';
import Ask from '../components/Ask';
import CopyButton from '../components/CopyButton';
import Notice from '../components/Notice';
import Page from '../components/Page';
import ResumeEditor from '../components/ResumeEditor';
import { useAuth } from '../context/AuthContext';
import { useDesk } from '../context/desk';
import { useSlow, WAKING } from '../hooks/useSlow';
import { useTitle } from '../hooks/useTitle';
import { explain } from '../lib/errors';
import { count, date } from '../lib/format';
import './desk.css';

export default function ResumesPage() {
  const { resumes, loadResumes, saved, loadSaved } = useDesk();
  const [editing, setEditing] = useState(null); // a resume, or 'new'
  const [deleting, setDeleting] = useState(null);
  const [problem, setProblem] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const { user, logout } = useAuth();
  useTitle('Resumes');
  useEffect(() => { loadSaved(); }, [loadSaved]);
  const slow = useSlow(resumes.status === 'loading');
  const savedWith = (r) => saved.list.find((p) => p.id === r.id)?.savedResults?.length ?? 0;

  async function makeDefault(r) {
    setProblem(null);
    try {
      await resumeAPI.update(r.id, { title: r.title, resumeText: r.resumeText, isDefault: true });
      await loadResumes();
    } catch (err) {
      setProblem(explain(err));
    }
  }
  // Deleting through history also picks the next default, which deleting the resume alone doesn't do
  async function remove(r) {
    await historyAPI.deleteProfile(r.id);
    await Promise.all([loadResumes(), loadSaved()]);
  }

  return (
    <div className="desk">
      <div className="head">
        <h1>Resumes</h1>
        <div className="head__side">
          <p>Keep one for each kind of job. Every tool opens with the default one.</p>
          <p className="acts"><button type="button" className="btn btn--small" id="add-resume-btn" onClick={() => setEditing('new')}><span>Add a resume</span></button></p>
        </div>
      </div>

      <div>
        <Notice problem={problem} />
        {resumes.status === 'loading' && <p role="status">{slow ? WAKING : 'Getting your resumes'}</p>}
        {resumes.status === 'failed' && (
          <Notice title="Your resumes didn’t load" problem={resumes.problem}><p><button type="button" className="link" onClick={loadResumes}>Try again</button></p></Notice>
        )}
        {resumes.status === 'ready' && !resumes.list.length && <p className="none">Nothing here yet. Add your resume and every tool can read from it.</p>}
        <ul className="sheets">
          {resumes.list.map((r) => (
            <li key={r.id}>
              <div className="sheets__page"><Page text={r.resumeText} /></div>
              <h2>{r.title}</h2>
              <p>{r.isDefault && <strong>Default. </strong>}{savedWith(r) > 0 && `${count(savedWith(r), 'saved result')}. `}{date(r.createdAt) && `Added ${date(r.createdAt)}.`}</p>
              <p className="acts">
                <button type="button" className="link sheets__change" onClick={() => setEditing(r)}>Change it<span className="sr">: {r.title}</span></button>
                {!r.isDefault && <button type="button" className="link" onClick={() => makeDefault(r)}>Make default<span className="sr">: {r.title}</span></button>}
                <CopyButton text={r.resumeText} what={`the text of ${r.title}`} />
                <button type="button" className="link" onClick={() => setDeleting(r)}>Delete<span className="sr"> {r.title}</span></button>
              </p>
            </li>
          ))}
        </ul>
      </div>

      <section className="account" aria-labelledby="account-h">
        <h2 id="account-h">Your account</h2>
        <p>Logged in as {user?.email}. <Link className="link" to="/privacy">What HireIQ keeps</Link></p>
        <p><button type="button" className="link" id="delete-account-btn" onClick={() => setLeaving(true)}>Delete my account</button></p>
      </section>

      {leaving && (
        <Ask title="Delete your account?" yes="Delete my account" doing={async () => { await accountAPI.delete(); logout(); window.location.replace('/'); }} onClose={() => setLeaving(false)}>
          <p>Your account, your resumes and every saved result go for good. You can make a new account later, but none of this comes back.</p>
        </Ask>
      )}
      {editing && <ResumeEditor resume={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <Ask title="Delete this resume?" doing={() => remove(deleting)} onClose={() => setDeleting(null)}>
          <p>“{deleting.title}” goes for good{savedWith(deleting) > 0 && `, and so ${savedWith(deleting) === 1 ? 'does the result' : `do the ${savedWith(deleting)} results`} saved with it`}.</p>
        </Ask>
      )}
    </div>
  );
}
