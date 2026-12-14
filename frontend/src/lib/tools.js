// The five tools: what they're called, which fields they ask for, and what they say while they work.
//   id      what the server files a saved result under
//   line    what it does, on the landing page. `short` is the same for the desk, where it has to fit two lines on a phone.
//   fields  the parts of the form, with the ids they have on the page. `need` lists the job fields that must be filled in.
export const TOOLS = [
  {
    id: 'RECRUITER_MATCH', path: '/analyze', name: 'Recruiter match',
    line: 'Paste a job description and get a score, a verdict and the keywords you’re missing.',
    short: 'A score against one job post, and what to fix before you send it.',
    intro: 'See how your resume looks to the person filling this job, and what to fix before you send it.',
    fields: { resume: 'resume-text', title: 'job-title', company: 'company-name', post: 'job-description' }, need: ['post'],
    submit: { id: 'analyze-submit', label: 'Check the match' }, working: 'Reading your resume against the job post',
  },
  {
    id: 'DIAGNOSER', path: '/diagnose', name: 'Diagnose',
    line: 'One mark for how software reads it, one for how a recruiter would, and a fix next to each problem.',
    short: 'What’s wrong with the page itself, and how to fix it.',
    intro: 'Find out what’s wrong with the page itself. You don’t need a job post for this one.',
    fields: { resume: 'dx-resume-text', title: 'dx-target-role' }, need: [],
    submit: { id: 'dx-submit', label: 'Check my resume' }, working: 'Reading your resume, line by line',
  },
  {
    id: 'POLISH_BULLETS', path: '/polish', name: 'Polish bullets',
    line: 'Your bullets graded from D to S, then rewritten with a gap for your real number.',
    short: 'Grades for your bullets, and a better version of each one.',
    intro: 'Grades your bullets and rewrites them. Add a job post if you want them aimed at one job.',
    fields: { resume: 'bp-text', post: 'bp-jd' }, need: [],
    submit: { id: 'bp-submit', label: 'Grade my bullets' }, working: 'Grading your bullets',
  },
  {
    id: 'INTERVIEW_PREP', path: '/interview-prep', name: 'Interview prep',
    line: 'The questions your resume invites, why they get asked, and a weak and a strong answer.',
    short: 'The hard questions they’ll ask you, and how to answer them.',
    intro: 'Plays a doubtful interviewer who has your resume and the job post in front of them.',
    fields: { resume: 'ip-text', company: 'ip-company', post: 'ip-jd' }, need: ['post'],
    submit: { id: 'ip-submit', label: 'Find the hard questions' }, working: 'Looking for what they’ll ask about',
  },
  {
    id: 'OUTREACH', path: '/outreach', name: 'Outreach',
    line: 'A LinkedIn note, a cold email and a cover letter paragraph, written for one job.',
    short: 'Three short things to send to the people behind one job.',
    intro: 'Writes three short things to send about one job, using only what’s on your resume.',
    fields: { resume: 'out-resume', title: 'out-role', company: 'out-company', post: 'out-jd' }, need: ['title', 'company'],
    submit: { id: 'outreach-submit', label: 'Write them' }, working: 'Writing to them',
  },
];
export const toolById = (id) => TOOLS.find((t) => t.id === id);

// Where it makes sense to go after each one. Your resume and the job come with you.
export const NEXT = {
  RECRUITER_MATCH: ['OUTREACH', 'INTERVIEW_PREP'], DIAGNOSER: ['POLISH_BULLETS', 'RECRUITER_MATCH'], POLISH_BULLETS: ['RECRUITER_MATCH'],
  INTERVIEW_PREP: ['OUTREACH'], OUTREACH: ['INTERVIEW_PREP'],
};
