// Turns a failed request into a sentence that says what to do next. The server's own words are kept as details.
const AI = [
  [/api key is not configured/i, 'The server has no AI key yet, so it can’t read resumes. Set AI_API_KEY where the server runs.'],
  [/returned 4(02|29)/i, 'The AI service is busy or over its limit. Wait a minute, then try again.'],
  [/returned 40[13]/i, 'The AI service turned down the server’s key. Check AI_API_KEY where the server runs.'],
  [/response was empty|token limit/i, 'The AI sent back an empty answer. That can happen with very long text, so try trimming the resume or the job post.'],
  [/no bullet triage results/i, 'HireIQ didn’t find any bullets to grade. Put what you did in each job and project on its own line, then try again.'],
  [/failed to parse .*ai response|unexpected response structure/i, 'The AI’s answer came back garbled. Trying again usually fixes it.'],
  [/took too long/i, 'The AI took too long to answer, so HireIQ stopped waiting. Try again.'],
  [/ai service returned|ai api call failed/i, 'The AI service didn’t answer properly. Try again in a minute.'],
];

export function explain(err, fallback = 'Something went wrong on the server. Try again in a minute.') {
  const data = err?.response?.data;
  if (!err?.response) {
    return { text: 'The server didn’t answer. Check your connection, then try again. If nobody has used HireIQ for a while, the server needs about a minute to wake up.' };
  }
  if (data?.fields) return { text: `${Object.values(data.fields).join('. ')}.` };
  const said = typeof data?.error === 'string' ? data.error : '';
  const known = AI.find(([pattern]) => pattern.test(said));
  if (known) return { text: known[1], details: said };
  if (!said || err.response.status >= 500) return { text: fallback, details: said && said !== 'An unexpected error occurred' ? said : undefined };
  return { text: /[.!?]$/.test(said) ? said : `${said}.` };
}
