import { useEffect, useRef, useState } from 'react';
import { resumeAPI } from '../api';
import { useDesk } from '../context/desk';
import { useDrop } from '../hooks/useDrop';
import { useResumeFile } from '../hooks/useResumeFile';
import { explain } from '../lib/errors';
import { ACCEPT, ACCEPT_WORDS, nameWithoutEnding } from '../lib/files';
import Field from './Field';
import Notice from './Notice';

// Add a resume, or change one. Leave `resume` out to add.
export default function ResumeEditor({ resume, onClose }) {
  const { resumes, loadResumes } = useDesk();
  const first = !resume && resumes.list.length === 0;
  const [start] = useState({ title: resume?.title ?? '', text: resume?.resumeText ?? '', main: first || !!resume?.isDefault });
  const [now, setNow] = useState(start);
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const box = useRef(null);
  useEffect(() => { box.current.showModal(); }, []);

  const set = (change) => { setNow((was) => ({ ...was, ...change })); setErrors({}); };
  const file = useResumeFile((text, name) => setNow((was) => ({ ...was, text, title: was.title || nameWithoutEnding(name).slice(0, 150) })));
  const drop = useDrop(file.read);
  const changed = now.title !== start.title || now.text !== start.text || now.main !== start.main;
  const close = () => (changed && !busy ? setLeaving(true) : box.current.close());

  async function save(e) {
    e.preventDefault();
    if (busy) return;
    const wrong = {
      ...(!now.title.trim() && { 'resume-title': 'Give it a name, so you can tell it from the others.' }),
      ...(!now.text.trim() && { 'resume-body': 'Paste your resume or upload a file.' }),
    };
    setErrors(wrong); setLeaving(false);
    const [id] = Object.keys(wrong);
    if (id) { document.getElementById(id).focus(); return; }
    setBusy(true); setProblem(null);
    const body = { title: now.title.trim(), resumeText: now.text.trim(), isDefault: now.main };
    try {
      await (resume ? resumeAPI.update(resume.id, body) : resumeAPI.create(body));
      await loadResumes();
      box.current.close();
    } catch (err) {
      setProblem(explain(err)); setBusy(false);
    }
  }

  return (
    <dialog
      ref={box} className="editor yours" aria-labelledby="editor-h" onClose={onClose}
      onCancel={(e) => { if (changed) { e.preventDefault(); setLeaving(true); } }} {...drop.props}
    >
      <form onSubmit={save} noValidate>
        <div className="editor__top">
          <h2 id="editor-h">{resume ? 'Change this resume' : 'Add a resume'}</h2>
          <button type="button" className="link" onClick={close}>Close</button>
        </div>
        <Notice title="It wasn’t saved" problem={problem} />
        <Field
          id="resume-title" label="Name" hint="Only you see this" placeholder="Data analyst, short version" maxLength={150} autoFocus={!resume}
          error={errors['resume-title']} value={now.title} onChange={(e) => set({ title: e.target.value })}
        />
        <Field
          id="resume-body" label="What it says" as="textarea" spellCheck="false" placeholder="Paste it here, or drop the file on this sheet."
          error={file.problem || errors['resume-body']} value={now.text} onChange={(e) => { file.clear(); set({ text: e.target.value }); }}
        />
        <p className="resume__foot">
          <label className="btn btn--plain btn--small file">
            <span>{file.busy ? 'Reading the file' : now.text ? 'Upload a newer file' : 'Upload a file'}</span>
            <input type="file" accept={ACCEPT} onChange={(e) => { file.read(e.target.files[0]); e.target.value = ''; }} />
          </label>
          <small>{ACCEPT_WORDS}</small>
        </p>
        {!start.main && (
          <label className="check"><input type="checkbox" checked={now.main} onChange={(e) => set({ main: e.target.checked })} /><span>Use this one unless I pick another</span></label>
        )}
        {leaving ? (
          <div className="notice" role="alert">
            <p><strong>Your changes aren’t saved</strong></p>
            <p className="acts">
              <button type="button" className="link" onClick={() => setLeaving(false)}>Keep editing</button>
              <button type="button" className="link" onClick={() => box.current.close()}>Throw them away</button>
            </p>
          </div>
        ) : <p><button type="submit" className="btn" aria-disabled={busy || undefined}><span>{busy ? 'Saving' : 'Save it'}</span></button></p>}
      </form>
      {drop.over && <p className="resume__drop" aria-hidden="true">Drop it here</p>}
    </dialog>
  );
}
