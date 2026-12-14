import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { historyAPI, resumeAPI } from '../api';
import { explain } from '../lib/errors';
import { send } from '../lib/requests';
import { DeskContext } from './desk';

const NO_JOB = { title: '', company: '', post: '' };
const IDLE = { status: 'idle' };

// Everything that should survive switching tabs: your resumes, the one you've pulled out, the job you're
// looking at, and what each tool is doing. It goes when you sign out, because it's only mounted while you're in.
export function DeskProvider({ children }) {
  /* Your resumes */
  const [resumes, setResumes] = useState({ status: 'loading', list: [] });
  const loadResumes = useCallback(async () => {
    try {
      const { data } = await resumeAPI.list();
      setResumes({ status: 'ready', list: data || [] });
    } catch (err) {
      setResumes((was) => ({ status: 'failed', list: was.list, problem: explain(err) }));
    }
  }, []);
  useEffect(() => { loadResumes(); }, [loadResumes]);

  /* The one you've pulled out. `draft` is text you've typed, pasted or uploaded over it, `name` the file it came from. */
  const [pick, setPick] = useState({ id: null, draft: null });
  const chosen = useMemo(() => {
    if (pick.id === 'custom') return null;
    const { list } = resumes;
    return list.find((r) => r.id === pick.id) ?? list.find((r) => r.isDefault) ?? list[0] ?? null;
  }, [pick.id, resumes]);
  const sheet = useMemo(() => ({
    id: chosen ? chosen.id : 'custom',
    title: chosen?.title ?? pick.name ?? '',
    text: pick.draft ?? chosen?.resumeText ?? '',
    choose: (id) => setPick(id === 'custom' ? { id, draft: '' } : { id: Number(id), draft: null }),
    write: (draft) => setPick((was) => ({ ...was, id: chosen ? chosen.id : 'custom', draft })),
    replace: (draft, name) => setPick({ id: 'custom', draft, name }),
  }), [chosen, pick.draft, pick.name]);

  /* The job you're looking at, shared by the tools that need one */
  const [job, setJobState] = useState(NO_JOB);
  const setJob = useCallback((change) => setJobState((was) => ({ ...was, ...change })), []);

  /* What the tools are doing. A run carries on while you look at another page. */
  const [runs, setRuns] = useState({});
  const going = useRef({});
  const set = useCallback((tool, change) => setRuns((was) => ({ ...was, [tool]: typeof change === 'function' ? change(was[tool]) : change })), []);
  const start = useCallback(async (tool, inputs) => {
    going.current[tool]?.abort();
    const mine = new AbortController();
    going.current[tool] = mine;
    set(tool, { status: 'busy', since: Date.now(), inputs });
    let next;
    try {
      const { data } = await send(tool, inputs, { signal: mine.signal });
      next = { status: 'done', result: data, inputs };
    } catch (err) {
      next = { status: 'failed', problem: explain(err), inputs };
    }
    if (going.current[tool] === mine) set(tool, next); // unless it was cancelled or started again
  }, [set]);
  const stop = useCallback((tool) => {
    const was = going.current[tool];
    going.current[tool] = null;
    was?.abort();
    set(tool, IDLE);
  }, [set]);
  // `about` is the result a note belongs to. If the tool has moved on to another one since, the note is dropped.
  const note = useCallback((tool, change, about) => set(tool, (was) => (about && was?.result !== about ? was : { ...was, ...change })), [set]);
  useEffect(() => {
    const all = going.current;
    return () => Object.keys(all).forEach((tool) => { const was = all[tool]; all[tool] = null; was?.abort(); });
  }, []);

  /* Everything you've saved, by resume */
  const [saved, setSaved] = useState({ status: 'loading', list: [] });
  const loadSaved = useCallback(async () => {
    try {
      const { data } = await historyAPI.getProfiles();
      setSaved({ status: 'ready', list: data || [] });
    } catch (err) {
      setSaved((was) => ({ status: 'failed', list: was.list, problem: explain(err) }));
    }
  }, []);

  const desk = useMemo(() => ({
    resumes, loadResumes, sheet, job, setJob, noJob: () => setJobState(NO_JOB),
    runs, runOf: (tool) => runs[tool] ?? IDLE, start, stop, note, saved, loadSaved,
  }), [resumes, loadResumes, sheet, job, setJob, runs, start, stop, note, saved, loadSaved]);

  return <DeskContext.Provider value={desk}>{children}</DeskContext.Provider>;
}
