import { analysisAPI, outreachAPI } from '../api';
import { GRADE_SCORE, grade, unreadable } from './results';

// What each tool sends, and how its result is filed. `i` is { resumeText, title, company, post }, minus the fields a tool doesn't ask for.
const REQUESTS = {
  RECRUITER_MATCH: {
    send: (i, config) => analysisAPI.match({ resumeText: i.resumeText, jobDescription: i.post, jobTitle: i.title, companyName: i.company }, config),
    score: (r) => r.matchScore,
  },
  DIAGNOSER: {
    send: (i, config) => analysisAPI.diagnose({ resumeText: i.resumeText, targetRole: i.title || undefined }, config),
    score: (r) => (r.atsScore + r.recruiterScore) * 5,
  },
  POLISH_BULLETS: {
    send: (i, config) => analysisAPI.rewriteBullets({ resumeText: i.resumeText, jobDescription: i.post || undefined }, config),
    score: (r) => GRADE_SCORE[grade(r.overallBulletGrade)],
  },
  INTERVIEW_PREP: {
    send: (i, config) => analysisAPI.interviewPrep({ resumeText: i.resumeText, jobDescription: i.post, targetCompany: i.company || undefined }, config),
    score: (r) => r.confidenceToHireScore * 10,
  },
  OUTREACH: {
    async send(i, config) {
      const res = await outreachAPI.generate({ resumeText: i.resumeText, targetRole: i.title, companyName: i.company, jobDescription: i.post || undefined }, config);
      if (unreadable(res.data)) throw Object.assign(new Error('unreadable'), { response: { status: 502, data: { error: `Failed to parse AI response: ${res.data.coldEmailBody || 'it was blank'}` } } }); // as the server does for the other tools
      return res;
    },
    score: () => NaN, // nothing to score
  },
};

export const send = (tool, inputs, config) => REQUESTS[tool].send(inputs, config);

// The body for saving a result. Text that isn't one of your resumes yet becomes one, so it needs a name.
export function filed(tool, result, i) {
  const score = Math.round(REQUESTS[tool].score(result));
  return {
    resumeId: i.resumeId, resumeText: i.resumeText,
    resumeTitle: (i.resumeTitle || (i.title ? `Resume for ${i.title}` : 'Pasted resume')).slice(0, 150),
    toolType: tool, jobTitle: i.title ?? '', companyName: i.company ?? '', jobDescription: i.post ?? '',
    score: Number.isFinite(score) ? score : null, resultData: result,
  };
}
