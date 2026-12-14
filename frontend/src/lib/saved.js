import { headline } from './results';
import { toolById } from './tools';

// Names older versions filed results under when there was no job title
const FILLER = /^(target role analysis|general resume diagnosis|(general|tailored) bullet audit|outreach campaign|untitled( analysis)?)$/i;
const parse = (v) => { try { return JSON.parse(v); } catch { return v || undefined; } };
const latestFirst = (a, b) => new Date(b.when) - new Date(a.when);

function row({ key, tool, title, company, when, data, score, resume }) {
  const role = FILLER.test(title ?? '') ? '' : (title ?? '').trim();
  return {
    key, tool, when, data, resume, mark: headline(tool, data, score),
    job: [role, (company ?? '').trim()].filter(Boolean).join(' at '),
    toolName: toolById(tool)?.name ?? 'Saved result',
  };
}

// Everything saved under your resumes, as one list
export const rowsOf = (profiles) => profiles.flatMap((p) => (p.savedResults ?? []).map((r) => row({
  key: String(r.id), tool: r.toolType, title: r.jobTitle, company: r.companyName, when: r.createdAt, data: r.resultData, score: r.score, resume: p.title,
}))).sort(latestFirst);

// Checks from before results were kept with a resume. Later versions wrote both, so anything that's already in `rows` is left out.
export function olderRows(items, rows) {
  const twin = (a) => rows.some((r) => (a.matchScore != null ? r.tool === 'RECRUITER_MATCH' : r.tool === 'OUTREACH') && Math.abs(new Date(r.when) - new Date(a.createdAt)) < 20000);
  return items.filter((a) => !twin(a)).map((a) => {
    const letters = a.linkedinDm || a.coldEmail || a.coverLetterBlurb ? { linkedinDm: a.linkedinDm, coldEmail: a.coldEmail, coverLetterBlurb: a.coverLetterBlurb } : undefined;
    const isMatch = a.matchScore != null;
    return row({
      key: `old-${a.id}`, tool: isMatch ? 'RECRUITER_MATCH' : 'OUTREACH', title: a.jobTitle, company: a.companyName, when: a.createdAt, score: a.matchScore,
      data: isMatch ? { matchScore: a.matchScore, missingSkills: parse(a.gapReport), keywordSuggestions: parse(a.keywordSuggestions), atsFlags: parse(a.atsFlags), outreach: letters } : letters,
    });
  });
}
export const merge = (a, b) => [...a, ...b].sort(latestFirst);
