import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { historyAPI } from '../api';
import { useDesk } from '../context/desk';
import { useTitle } from '../hooks/useTitle';
import { explain } from '../lib/errors';
import { filed } from '../lib/requests';
import { NEXT, toolById } from '../lib/tools';
import JobFields from './JobFields';
import Notice from './Notice';
import { Part } from './results/parts';
import ToolResult from './results/ToolResult';
import ResumeSheet from './ResumeSheet';
import Working from './Working';
import './ToolPage.css';

const EMPTY = {
  resume: 'Add your resume first. Paste the words or upload a file.',
  title: 'Add the job title.', company: 'Add the company’s name.', post: 'Paste the job post, so there’s something to check against.',
};

// Every tool is this page: your resume and the job, then the wait, then the result.
export default function ToolPage({ tool }) {
  const { runOf, start, stop, note, sheet, job, loadResumes } = useDesk();
  const run = runOf(tool.id);
  const [errors, setErrors] = useState({});
  const result = useRef(null);
  const view = run.status === 'busy' ? 'busy' : run.status === 'done' && !run.editing ? 'result' : 'form';
  useTitle(view === 'busy' ? `Working: ${tool.name}` : view === 'result' ? `Ready: ${tool.name}` : tool.name);

  // The result takes over the page, so start at its top and let screen readers know it's there
  useEffect(() => {
    if (run.seen || !['done', 'failed'].includes(run.status)) return;
    window.scrollTo(0, 0);
    result.current?.focus({ preventScroll: true });
    note(tool.id, { seen: true });
  }, [run.status, run.seen, note, tool.id]);

  function go(e) {
    e.preventDefault();
    const filled = { ...job, resume: sheet.text };
    const wrong = ['resume', ...tool.need].filter((name) => !filled[name].trim());
    setErrors(Object.fromEntries(wrong.map((name) => [tool.fields[name], EMPTY[name]])));
    if (wrong.length) { document.getElementById(tool.fields[wrong[0]]).focus(); return; }
    const asked = Object.keys(tool.fields).filter((name) => name !== 'resume');
    window.scrollTo(0, 0);
    start(tool.id, {
      resumeId: sheet.id === 'custom' ? null : sheet.id, resumeTitle: sheet.title, resumeText: sheet.text.trim(),
      ...Object.fromEntries(asked.map((name) => [name, job[name].trim()])),
    });
  }
  const clear = (id) => setErrors((was) => (was[id] ? { ...was, [id]: undefined } : was));

  async function save() {
    if (run.saving || run.saved) return;
    const tell = (change) => note(tool.id, change, run.result);
    tell({ saving: true, saveProblem: null });
    try {
      await historyAPI.saveResult(filed(tool.id, run.result, run.inputs));
      tell({ saving: false, saved: true });
      if (!run.inputs.resumeId) loadResumes(); // pasted text has just become one of your resumes
    } catch (err) {
      tell({ saving: false, saveProblem: explain(err) });
    }
  }

  return (
    <div className="tool">
      <div className="head">
        <h1>{tool.name}</h1>
        {view === 'result' ? <About inputs={run.inputs} /> : <p>{tool.intro}</p>}
      </div>

      {view === 'form' && (
        <form onSubmit={go} noValidate>
          {run.status === 'failed' && <Notice problem={run.problem} />}
          <div className="tool__form">
            <ResumeSheet textId={tool.fields.resume} error={errors[tool.fields.resume]} onWrite={() => clear(tool.fields.resume)} />
            <div className="tool__fields">
              <JobFields tool={tool} errors={errors} clear={clear} />
              <p className="acts tool__go">
                <button type="submit" className="btn" id={tool.submit.id}><span>{tool.submit.label}</span></button>
                {run.status === 'done' && <button type="button" className="link" onClick={() => note(tool.id, { editing: false })}>Back to the last result</button>}
              </p>
            </div>
          </div>
        </form>
      )}

      {view === 'busy' && <Working title={tool.working} since={run.since} text={run.inputs.resumeText} onCancel={() => stop(tool.id)} />}

      {view === 'result' && (
        <div className="result" ref={result} tabIndex={-1} role="region" aria-label={`Result of ${tool.name}`}>
          <div className="acts result__acts">
            {run.saved
              ? <p role="status"><strong>Saved.</strong> <Link className="link" to="/history">See it in your history</Link></p>
              : <button type="button" className="btn btn--small" aria-disabled={run.saving || undefined} onClick={save}><span>{run.saving ? 'Saving' : 'Save this'}</span></button>}
            <button type="button" className="btn btn--plain btn--small" onClick={() => note(tool.id, { editing: true })}><span>Change it and run again</span></button>
          </div>
          <Notice title="It wasn’t saved" problem={run.saveProblem} />
          <ToolResult tool={tool.id} data={run.result} />
          <Part title="What next" about={run.inputs.title || run.inputs.company || run.inputs.post ? 'Your resume and this job come with you.' : 'Your resume comes with you.'}>
            <ul className="nexts">
              {NEXT[tool.id].map(toolById).map((t) => <li key={t.id}><Link to={t.path}><h3>{t.name}</h3><p>{t.line}</p></Link></li>)}
            </ul>
          </Part>
          <p className="result__small">This was written by AI, which gets things wrong. Check it before you use it.</p>
        </div>
      )}
    </div>
  );
}

function About({ inputs: i }) {
  const job = [i.title, i.company].filter(Boolean).join(' at ');
  return <p>{job ? `${job}. ` : i.post ? 'For the job post you pasted. ' : ''}Read from {i.resumeTitle ? `“${i.resumeTitle}”` : 'the text you pasted'}.</p>;
}
