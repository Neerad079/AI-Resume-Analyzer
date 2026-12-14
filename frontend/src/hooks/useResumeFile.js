import { useState } from 'react';
import { resumeAPI } from '../api';
import { explain } from '../lib/errors';
import { whyNot } from '../lib/files';

// Reads the words out of a resume file, then hands them to onText(text, fileName).
export function useResumeFile(onText) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  async function read(file) {
    if (!file || busy) return;
    const wrong = whyNot(file);
    setProblem(wrong);
    if (wrong) return;
    setBusy(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const { data } = await resumeAPI.parse(form);
      const text = (data.extractedText || '').trim();
      if (text) await onText(text, file.name);
      else setProblem('There are no words in that file. If it’s a scan or a picture, paste the text instead.');
    } catch (err) {
      const said = explain(err).text;
      setProblem(/parse file/i.test(said) ? 'That file couldn’t be opened. It may be damaged or locked with a password. Try another copy, or paste the text.' : said);
    } finally {
      setBusy(false);
    }
  }

  return { busy, problem, read, clear: () => setProblem('') };
}
