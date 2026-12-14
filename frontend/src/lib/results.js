// The AI's answers vary a little from run to run, and results saved by older versions look different again.
// These turn whatever came back into one shape, so the pages that show results don't have to care.

const str = (v) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim());
export const list = (v) => (Array.isArray(v) ? v : typeof v === 'string' && v.trim() ? [v] : []).filter((x) => (typeof x === 'string' ? x.trim() : x));
export const words = (v) => list(v).map((x) => (typeof x === 'string' ? x.trim() : str(x.keyword ?? x.skill ?? x.name ?? x.label ?? x.text))).filter(Boolean);

// "Dates overlap — two jobs share June → Fix: correct them" becomes { name, problem, fix }
export function issue(item) {
  if (item && typeof item === 'object') return { name: str(item.label ?? item.issue), problem: str(item.problem ?? item.description), fix: str(item.fix) };
  const [said, ...rest] = str(item).split(/\s*(?:→|->|=>)\s*|\s+(?=Fix:)/);
  const fix = rest.join('. ').replace(/^\s*(?:Recommended\s+)?Fix:\s*/i, '').trim();
  const cut = said.match(/^(.{4,64}?)\s+[—–]\s+(.+)$/s);
  // A dash inside brackets or quotes, or between two dates, doesn't divide the sentence
  const inside = cut && (/[("'“‘][^)"'”’]*$/.test(cut[1]) || (/\d$/.test(cut[1]) && /^(\d|present|now|[a-z]{3,9}\.? \d{4})/i.test(cut[2])));
  return cut && !inside ? { name: cut[1], problem: cut[2], fix } : { name: '', problem: said, fix };
}

// "signal → what it implies → how to answer it" becomes ["signal", "what it implies", "how to answer it"]
export const steps = (item) => str(typeof item === 'object' ? item?.text ?? item?.problem : item).split(/\s*(?:→|->|=>)\s*/).filter(Boolean);

const VERDICTS = [
  [/strong submit/i, 'Send it'],
  [/with tailoring/i, 'Submit with tailoring'],
  [/reach/i, 'A reach. Apply with a cover letter'],
  [/not apply/i, 'Don’t apply with this one yet'],
];
export function match(data) {
  const said = str(data.recommendation ?? data.verdict);
  return {
    score: data.matchScore, fit: data.fitScore,
    verdict: VERDICTS.find(([pattern]) => pattern.test(said))?.[1] ?? (said || 'Checked'),
    take: str(data.honestTake), summary: str(data.summary),
    mustFix: list(data.mustFix).map(issue), shouldFix: [...list(data.shouldFix), ...list(data.quickWins)].map(issue),
    missing: words(data.missingSkills ?? data.gapReport), keywords: words(data.keywordSuggestions ?? data.matchedKeywords),
    misread: list(data.atsFlags).map(issue), good: words(data.strongAssets), letter: words(data.coverLetterPriority),
    questions: words(data.interviewQuestions), outreach: data.outreach,
  };
}

const SIGNALS = { strong: 'Strong', moderate: 'Moderate', weak: 'Weak' };
export function diagnosis(data) {
  const signal = str(data.hirabilitySignal);
  const has = (status) => list(data.keywordGaps).filter((k) => str(k?.status).toLowerCase() === status).map((k) => str(k.keyword)).filter(Boolean);
  return {
    software: data.atsScore, recruiter: data.recruiterScore,
    signal: SIGNALS[signal.toLowerCase()] ?? (/critical/i.test(signal) ? 'Serious problems' : signal),
    critical: list(data.criticalIssues).map(issue), moderate: list(data.moderateIssues).map(issue), minor: list(data.minorImprovements).map(issue),
    present: has('present'), weak: has('weak'), missing: has('missing'),
    rewrites: list(data.topRewrites).map((r) => ({ was: str(r.original ?? r.before), now: str(r.rewritten ?? r.after), why: str(r.whyItWorks) })).filter((r) => r.now),
    good: words(data.whatIsWorking), todo: words(data.nextStepsChecklist).map((s) => s.replace(/^step\s*\d+\s*[:.)-]?\s*/i, '')),
  };
}

export const GRADES = {
  S: 'Strong already', A: 'Nearly there', B: 'Has a result, no method', C: 'Says what you did, not what changed', D: 'A list of duties',
};
export const GRADE_SCORE = { S: 95, A: 85, B: 75, C: 60, D: 40 };
export const grade = (v) => { const g = str(v).toUpperCase()[0]; return g in GRADES ? g : 'C'; };
const none = (v) => (/^(null|none|n\/a)$/i.test(str(v)) ? '' : str(v));
export function polish(data) {
  const bullets = (Array.isArray(data) ? data : list(data.triageResults ?? data.bullets)).map((b, id) => ({
    id, was: str(b.original ?? b.bullet ?? b.before), now: str(b.rewritten ?? b.rewrite ?? b.after), grade: grade(b.grade),
    problem: str(b.problem ?? b.issue ?? b.rationale), ask: none(b.metricsNeeded).replace(/^to strengthen this bullet:\s*/i, ''),
    parts: [['What changed', none(b.achievementX)], ['How you know', none(b.metricY)], ['How you did it', none(b.methodZ)]].filter(([, v]) => v),
  }));
  const tally = bullets.reduce((sum, b) => ({ ...sum, [b.grade]: (sum[b.grade] ?? 0) + 1 }), {});
  return {
    bullets, tally, overall: data.overallBulletGrade ? grade(data.overallBulletGrade) : '',
    summary: str(data.criticalSummary), first: words(data.topPriorityActions),
    verbs: list(data.verbUpgradeBank).map((v) => ({ weak: str(v.weak), better: words(v.alternatives) })).filter((v) => v.weak && v.better.length),
  };
}

export function interview(data) {
  const risk = str(data.riskClassification);
  return {
    score: data.confidenceToHireScore, risk: /not advance/i.test(risk) ? 'They’d likely stop here' : risk && `${risk} risk`,
    concern: str(data.primaryConcern), strengths: words(data.fortressStrengths),
    questions: list(data.interrogationBrief).map((q) => ({ kind: str(q.category), ask: str(q.question), why: str(q.whyAsked), weak: str(q.weakAnswer), strong: str(q.strongAnswer) })).filter((q) => q.ask),
    defences: list(data.coachingDefense).map((d) => ({ threat: str(d.threat), say: [['Start with', str(d.leadWith)], ['Back it up with', str(d.supportWith)], ['Admit', str(d.defuseWith)], ['Finish on', str(d.closeWith)]].filter(([, v]) => v) })).filter((d) => d.threat),
    doubts: list(data.credibilityThreats).map((t) => ({ claim: str(t.claim), why: str(t.whyItsThreat), say: str(t.whatToSay) })).filter((t) => t.claim),
    soft: list(data.softSpots).map(steps), culture: list(data.cultureFitConcerns).map(steps),
  };
}

// The one thing worth showing in a list: "72", "7 and 4", "C". `score` is what was stored next to older results.
export function headline(tool, data, score) {
  const d = data && typeof data === 'object' ? data : {};
  if (tool === 'DIAGNOSER' && d.atsScore != null && d.recruiterScore != null) return { value: `${d.atsScore} and ${d.recruiterScore}`, of: 'out of 10' };
  if (tool === 'POLISH_BULLETS' && d.overallBulletGrade) return { value: grade(d.overallBulletGrade), of: 'from D to S' };
  if (tool === 'INTERVIEW_PREP' && d.confidenceToHireScore != null) return { value: d.confidenceToHireScore, of: 'out of 10' };
  const value = tool === 'RECRUITER_MATCH' ? d.matchScore ?? score : score;
  return value == null ? null : { value, of: 'out of 100' };
}

// When the server can't read the AI's answer it doesn't say so. It sends this note, and everything the AI said as the email.
const FILLER_NOTE = /^LinkedIn DM generation completed/;
export const unreadable = ({ linkedinDm, coldEmailBody, coverLetterBlurb }) => (
  /"(linkedinDm|coldEmailBody)"\s*:/.test(coldEmailBody) || (FILLER_NOTE.test(linkedinDm) && !coverLetterBlurb) || !(linkedinDm || coldEmailBody || coverLetterBlurb)
);
export function outreach(data) {
  const note = str(data.linkedinDm);
  return {
    note: FILLER_NOTE.test(note) ? '' : note, subject: str(data.coldEmailSubject),
    email: str(data.coldEmailBody ?? data.coldEmail), letter: str(data.coverLetterBlurb),
  };
}
