import DiagnoseResult from './DiagnoseResult';
import InterviewResult from './InterviewResult';
import MatchResult from './MatchResult';
import OutreachResult from './OutreachResult';
import PolishResult from './PolishResult';

const VIEWS = { RECRUITER_MATCH: MatchResult, DIAGNOSER: DiagnoseResult, POLISH_BULLETS: PolishResult, INTERVIEW_PREP: InterviewResult, OUTREACH: OutreachResult };

// Any tool's result, fresh from the AI or saved months ago
export default function ToolResult({ tool, data }) {
  const View = VIEWS[tool];
  if (!data) return <p>Nothing was stored with this one.</p>;
  if (!View || typeof data !== 'object') return <pre className="raw">{typeof data === 'string' ? data : JSON.stringify(data, null, 2)}</pre>;
  return <View data={data} />;
}
