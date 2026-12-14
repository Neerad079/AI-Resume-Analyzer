import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { resumeAPI } from '../api';
import Notice from '../components/Notice';
import Page from '../components/Page';
import { Mark, Written } from '../components/Pen';
import ResumeEditor from '../components/ResumeEditor';
import { Issues, Part } from '../components/results/parts';
import SavedList from '../components/SavedList';
import { useAuth } from '../context/AuthContext';
import { useDesk } from '../context/desk';
import { useDrop } from '../hooks/useDrop';
import { useResumeFile } from '../hooks/useResumeFile';
import { useSlow, WAKING } from '../hooks/useSlow';
import { useTitle } from '../hooks/useTitle';
import { explain } from '../lib/errors';
import { ACCEPT, ACCEPT_WORDS, nameWithoutEnding } from '../lib/files';
import { date } from '../lib/format';
import { diagnosis, match } from '../lib/results';
import { rowsOf } from '../lib/saved';
import { TOOLS } from '../lib/tools';
import './desk.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const { resumes, loadResumes, saved, loadSaved } = useDesk();
  const [editing, setEditing] = useState(false);
  useTitle('Your desk');
  useEffect(() => { loadSaved(); }, [loadSaved]);

  const rows = useMemo(() => rowsOf(saved.list), [saved.list]);
  const resume = resumes.list.find((r) => r.isDefault) ?? resumes.list[0];
  const checked = useMemo(() => rowsOf(saved.list.filter((p) => p.id === resume?.id)), [saved.list, resume?.id]);
  const marked = checked.find((r) => r.mark && r.tool !== 'INTERVIEW_PREP'); // that one is about you on the day, not the page
  const fixes = useMemo(() => toFix(checked), [checked]);
  const loading = resumes.status === 'loading';
  const slow = useSlow(loading);
  const first = user.fullName?.trim().split(/\s+/)[0];

  return (
    <div className="desk">
      <div className="head">
        <h1>{first ? `${first}’s desk` : 'Your desk'}</h1>
        {(resume || loading) && <p>HireIQ reads the yellow one unless you pick another.</p>}
        {resumes.status === 'ready' && !resume && <p>Start with the yellow sheet. Every tool reads from it.</p>}
      </div>

      <div className="desk__top">
        {loading && (
          <div className="desk__mine">
            <div className="page yours desk__wait" role="status">{slow ? WAKING : <span className="sr">Getting your resumes</span>}</div>
            <p className="desk__name" aria-hidden="true"><strong>&nbsp;</strong><span>&nbsp;</span><span>&nbsp;</span></p>
          </div>
        )}
        {resumes.status === 'failed' && !resume && (
          <Notice title="Your resumes didn’t load" problem={resumes.problem}><p><button type="button" className="link" onClick={loadResumes}>Try again</button></p></Notice>
        )}
        {resumes.status === 'ready' && !resume && <FirstResume onDone={loadResumes} />}
        {resume && (
          <div className="desk__mine">
            <Page text={resume.resumeText}>{marked && <Mark value={marked.mark.value} of={marked.mark.of} />}</Page>
            <p className="desk__name">
              <strong>{resume.title}</strong>
              <span>{marked ? `${marked.toolName} gave it ${spoken(marked.mark)}.` : saved.status === 'ready' ? 'Not marked yet.' : '\u00a0'}</span>
              <button type="button" className="link" onClick={() => setEditing(true)}>Change it</button>
              <Link className="link" to="/resumes">All {resumes.list.length > 1 && resumes.list.length} resumes</Link>
            </p>
          </div>
        )}

        <ul className="shelf" aria-label="Tools">
          {TOOLS.map((t) => {
            const last = rows.find((r) => r.tool === t.id);
            return (
              <li key={t.id}>
                <Link to={t.path}>
                  <h2>{t.name}</h2>
                  <p>{last ? `Last saved ${date(last.when)}${last.job ? ` for ${last.job}` : ''}.` : t.short}</p>
                  {last?.mark && <b className="pen"><Written>{last.mark.value}</Written><span className="sr"> {last.mark.of}</span></b>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {saved.status === 'failed' && resume && (
        <Notice title="Your saved results didn’t load" problem={saved.problem}><p><button type="button" className="link" onClick={loadSaved}>Try again</button></p></Notice>
      )}
      <Part title="Fix these first" about={fixes && `From the ${fixes.row.toolName} result you saved on ${date(fixes.row.when)}.`} show={!!fixes}>
        {fixes && <><Issues items={fixes.items} /><p><Link className="link" to={`/history?open=${fixes.row.key}`}>See the whole result</Link></p></>}
      </Part>
      <Part title="Saved lately" show={rows.length > 0}>
        <SavedList rows={rows.slice(0, 5)} />
        {rows.length > 5 && <p><Link className="link" to="/history">See them all</Link></p>}
      </Part>

      {editing && <ResumeEditor resume={resume} onClose={() => { setEditing(false); loadSaved(); }} />}
    </div>
  );
}

// "64 out of 100", "8 and 5 out of 10", "a C", "an A"
const spoken = ({ value, of }) => (/^[A-Z]$/.test(value) ? `${/[AS]/.test(value) ? 'an' : 'a'} ${value}` : `${value} ${of}`);

// The worst problems from the last check that found any
function toFix(rows) {
  for (const row of rows) {
    if (!row.data || typeof row.data !== 'object') continue;
    const items = row.tool === 'DIAGNOSER' ? diagnosis(row.data).critical : row.tool === 'RECRUITER_MATCH' ? match(row.data).mustFix : [];
    if (items.length) return { row, items: items.slice(0, 3) };
  }
  return null;
}

// Nothing here yet: one sheet that takes a file or pasted text, and becomes your resume
function FirstResume({ onDone }) {
  const [text, setText] = useState('');
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(false);

  async function keep(words, title) {
    setBusy(true); setProblem(null);
    try {
      await resumeAPI.create({ title, resumeText: words.trim(), isDefault: true });
      await onDone();
    } catch (err) {
      setText(words); setProblem(explain(err)); setBusy(false);
    }
  }
  const file = useResumeFile((words, name) => keep(words, nameWithoutEnding(name).slice(0, 150)));
  const drop = useDrop(file.read);

  return (
    <section className="yours first" aria-labelledby="first-h" {...drop.props}>
      <h2 id="first-h">Put your resume on the desk</h2>
      <p>You can change it any time.</p>
      <p className="resume__foot">
        <label className="btn file">
          <span>{file.busy || busy ? 'Reading it' : 'Upload a file'}</span>
          <input type="file" accept={ACCEPT} onChange={(e) => { file.read(e.target.files[0]); e.target.value = ''; }} />
        </label>
        <small>{ACCEPT_WORDS}</small>
      </p>
      {file.problem && <p className="field__error" role="alert">{file.problem}</p>}
      <Notice title="It wasn’t saved" problem={problem} />
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim() && !busy) keep(text, 'My resume'); }}>
        <label htmlFor="first-text">Or paste the words</label>
        <div className="resume__words"><textarea id="first-text" className="resume__text" spellCheck="false" value={text} onChange={(e) => setText(e.target.value)} /></div>
        {text.trim() && <p><button type="submit" className="btn btn--small" aria-disabled={busy || undefined}><span>{busy ? 'Saving' : 'Keep this one'}</span></button></p>}
      </form>
      {drop.over && <p className="resume__drop" aria-hidden="true">Drop it here</p>}
    </section>
  );
}
