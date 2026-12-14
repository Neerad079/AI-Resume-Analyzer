const HEADING = /^((professional |career )?(summary|profile|objective)|(work |professional |relevant )?experience|employment( history)?|(personal |academic |key )?projects?|education|(technical |key |core )?skills|certifications?|(key )?achievements?|(extracurricular )?activities|languages|interests|hobbies|publications|awards|courses?( ?work)?|declaration)\b[\s:&a-z]{0,18}$/i;

// Your resume's own words, set out like a page. It's a picture of the sheet, so screen readers skip it.
export default function Page({ text, children }) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 90);
  const named = lines[0]?.length <= 34;
  return (
    <div className="page yours" aria-hidden="true">
      <div className="page__in">
        {lines.map((line, i) => <p key={i} className={named && !i ? 'page__name' : HEADING.test(line) ? 'page__head' : undefined}>{line}</p>)}
      </div>
      {children}
    </div>
  );
}
