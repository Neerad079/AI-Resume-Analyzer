import { match } from '../../lib/results';
import { Mark } from '../Pen';
import OutreachResult from './OutreachResult';
import { Issues, Part, Ticks, Words } from './parts';

export default function MatchResult({ data }) {
  const r = match(data);
  return (
    <>
      <div className="verdict">
        {r.score != null && <div className="verdict__marks"><Mark value={r.score} of="out of 100" /></div>}
        <div className="verdict__say">
          <h2>{r.verdict}</h2>
          {r.take && <p>{r.take}</p>}
          {r.summary && r.summary !== r.take && <p>{r.summary}</p>}
          {r.fit != null && <p className="small">How well you fit the job overall: {r.fit} out of 10.</p>}
        </div>
      </div>
      <Part title="Fix before you apply" note="do these first" show={r.mustFix.length > 0}><Issues items={r.mustFix} /></Part>
      <Part title="Words from the job post" about="Software searches for these. Add the ones that are true of you." show={r.missing.length + r.keywords.length > 0}>
        {r.missing.length > 0 && <><h3>Skills it asks for that your page doesn’t mention</h3><Words items={r.missing} missing /></>}
        {r.keywords.length > 0 && <><h3>Terms worth using</h3><Words items={r.keywords} /></>}
      </Part>
      <Part title="What software may flag" show={r.misread.length > 0}><Issues items={r.misread} /></Part>
      <Part title="Worth improving" show={r.shouldFix.length > 0}><Issues items={r.shouldFix} /></Part>
      <Part title="What already works" show={r.good.length > 0}><Ticks items={r.good} /></Part>
      <Part title="Say this in the cover letter" show={r.letter.length > 0}><Issues items={r.letter.map((problem) => ({ problem }))} /></Part>
      <Part title="Questions to expect" show={r.questions.length > 0}><Issues items={r.questions.map((problem) => ({ problem }))} /></Part>
      {r.outreach && <OutreachResult data={r.outreach} />}
    </>
  );
}
