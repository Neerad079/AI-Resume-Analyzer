import { useDesk } from '../context/desk';
import { useDrop } from '../hooks/useDrop';
import { useResumeFile } from '../hooks/useResumeFile';
import { ACCEPT, ACCEPT_WORDS, nameWithoutEnding } from '../lib/files';

// The yellow sheet: which of your resumes to use, and the words on it. Drop a file anywhere on it.
export default function ResumeSheet({ textId, error, onWrite }) {
  const { resumes, loadResumes, sheet } = useDesk();
  const file = useResumeFile((text, name) => { sheet.replace(text, nameWithoutEnding(name)); onWrite?.(); });
  const drop = useDrop(file.read);
  const wrong = file.problem || error;

  return (
    <section className="yours resume" aria-labelledby={`${textId}-h`} data-over={drop.over || undefined} {...drop.props}>
      <div className="resume__top">
        <h2 id={`${textId}-h`}>Your resume</h2>
        {resumes.status === 'loading' && <span className="input" aria-hidden="true" />}
        {resumes.list.length > 0 && (
          <select className="input" aria-label="Which resume to use" value={sheet.id} onChange={(e) => { file.clear(); sheet.choose(e.target.value); onWrite?.(); }}>
            {resumes.list.map((r) => <option key={r.id} value={r.id}>{r.title}{r.isDefault ? ' (default)' : ''}</option>)}
            <option value="custom">Pasted or uploaded text</option>
          </select>
        )}
      </div>
      {resumes.status === 'failed' && (
        <p className="resume__note">Your saved resumes didn’t load. <button type="button" className="link" onClick={loadResumes}>Try again</button></p>
      )}
      <div className="resume__words">
        <textarea
          id={textId} className="resume__text" aria-label="The words on your resume" spellCheck="false"
          aria-invalid={wrong ? true : undefined} aria-describedby={wrong ? `${textId}-error` : undefined}
          placeholder={resumes.status === 'loading' ? 'Looking for your saved resumes' : 'Paste your resume here, or drop the file on this sheet.'}
          value={sheet.text} onChange={(e) => { sheet.write(e.target.value); onWrite?.(); }}
        />
      </div>
      {wrong && <p className="field__error" id={`${textId}-error`} role={file.problem ? 'alert' : undefined}>{wrong}</p>}
      <p className="resume__foot">
        <label className="btn btn--plain btn--small file">
          <span>{file.busy ? 'Reading the file' : 'Upload a file'}</span>
          <input type="file" accept={ACCEPT} onChange={(e) => { file.read(e.target.files[0]); e.target.value = ''; }} />
        </label>
        <small>{ACCEPT_WORDS}</small>
      </p>
      {drop.over && <p className="resume__drop" aria-hidden="true">Drop it here</p>}
    </section>
  );
}
