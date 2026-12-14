import { outreach } from '../../lib/results';
import CopyButton from '../CopyButton';

const LIMIT = 300; // the most LinkedIn allows in a note with a connection request

export default function OutreachResult({ data }) {
  const r = outreach(data);
  if (!r.note && !r.email && !r.letter) return <p>Nothing was stored with this one.</p>;
  return (
    <div className="letters">
      {r.note && (
        <section className="letter">
          <div className="letter__top"><h2>LinkedIn note</h2><CopyButton text={r.note} what="the LinkedIn note" /></div>
          <p className="letter__text">{r.note}</p>
          <p className="letter__foot">{r.note.length > LIMIT ? <>{r.note.length} characters. Cut {r.note.length - LIMIT} to fit LinkedIn’s limit of {LIMIT}.</> : <>{r.note.length} of {LIMIT} characters</>}</p>
        </section>
      )}
      {r.email && (
        <section className="letter letter--long">
          <div className="letter__top"><h2>Email</h2><CopyButton text={r.subject ? `Subject: ${r.subject}\n\n${r.email}` : r.email} what="the email" /></div>
          {r.subject && <p className="letter__subject"><span>Subject</span> {r.subject}</p>}
          <p className="letter__text">{r.email}</p>
        </section>
      )}
      {r.letter && (
        <section className="letter">
          <div className="letter__top"><h2>For the cover letter</h2><CopyButton text={r.letter} what="the cover letter paragraph" /></div>
          <p className="letter__text">{r.letter}</p>
        </section>
      )}
    </div>
  );
}
