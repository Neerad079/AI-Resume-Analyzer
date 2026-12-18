import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import desk from '../assets/pile/desk.webp';
import marked from '../assets/pile/marked.webp';
import phone from '../assets/pile/phone.webp';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useTitle } from '../hooks/useTitle';
import { TOOLS } from '../lib/tools';
import './LandingPage.css';

// One sample result per tool, all from the sample resume in the pile
const SAMPLES = {
  RECRUITER_MATCH: ['72', 'Submit with tailoring'], DIAGNOSER: ['7 and 4', 'out of 10'], POLISH_BULLETS: ['C to S', 'one bullet'],
  INTERVIEW_PREP: ['4', 'questions to expect'], OUTREACH: ['206', 'of 300 characters'],
};
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function LandingPage() {
  const { user } = useAuth();
  const [still, setStill] = useState(calm); // no motion wanted, or no WebGL: pictures instead of the 3D pile
  const [ready, setReady] = useState(false);
  const view = useRef(null), story = useRef(null), count = useRef(null), pulling = useRef(false);
  useTitle();

  useEffect(() => {
    if (still) return undefined;
    let stop, left = false;
    const counter = count.current, [number, label] = counter.children, tight = matchMedia('(max-aspect-ratio: 9/10), (max-height: 520px)');
    import('../pile/run').then(({ run }) => {
      if (left) return;
      stop = run({
        view: view.current, chapters: [...story.current.children], pull: () => pulling.current,
        onReady: () => setReady(true), onFail: () => setStill(true),
        onCount(n, s) {
          number.textContent = n;
          label.textContent = s < 1.8 ? 'in the pile' : s < 3.7 ? 'left, and yours is next' : 'left, yours on top';
          counter.classList.toggle('is-off', (s > 2.12 && s < 4.05) || s > 4.72 || (tight.matches && s < 0.2)); // your sheet needs the room
        },
      });
    }).catch(() => setStill(true));
    return () => { left = true; stop?.(); };
  }, [still]);

  const pull = (on) => () => { pulling.current = on; };
  const check = user ? '/diagnose' : '/register';

  return (
    <div className={`land ${still ? 'is-still' : 'is-moving'}`} id="top">
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <a className="logo" href="#top"><Logo /></a>
        <nav aria-label="Main">
          <a href="#how">What happens to it</a>
          <a href="#tools">Five tools</a>
          {user ? <Link to="/dashboard">My desk</Link> : <Link to="/login">Log in</Link>}
        </nav>
      </header>

      <main id="main">
        <div className="stage">
          <div className={`view ${ready ? 'is-ready' : ''}`} ref={view} aria-hidden="true">
            {still && <picture><source media="(max-aspect-ratio: 9/10)" srcSet={phone} /><img className="still" src={desk} alt="" width="1440" height="900" /></picture>}
            {!still && <p className="count" ref={count}><b /> <span /></p>}
          </div>

          <div className="story" ref={story}>
            <section className="ch hero">
              <div className="say">
                <h1>There are 240 resumes in this pile. <em>Yours is the yellow one.</em></h1>
                <p>HireIQ finds what gets a resume passed over, first by software and then by a recruiter, so you can fix yours before you apply.</p>
                <p className="acts"><Link className="btn" to={check} onPointerEnter={pull(true)} onPointerLeave={pull(false)} onFocus={pull(true)} onBlur={pull(false)}><span>Check my resume</span></Link></p>
              </div>
            </section>

            <section className="ch ch--deal" id="how">
              <div className="slip">
                <h2>Software goes through it first</h2>
                <p>It looks for the words in the job post. If they’re missing, or it can’t read the page, it goes on to the next one.</p>
              </div>
            </section>

            <section className="ch">
              <div className="slip">
                <h2>Then a person gets to yours</h2>
                <p>You never find out what they thought. You just don’t hear back.</p>
              </div>
            </section>

            <section className="ch ch--mark">
              <div className="slip">
                <h2>HireIQ gets to it before they do</h2>
                <ul>
                  <li>A score against the job post, out of 100.</li>
                  <li>Anything on the page the software misreads.</li>
                  <li>Bullets that say what you did and leave out what changed.</li>
                  <li>Skills the job asks for that your page doesn’t mention.</li>
                </ul>
                {still && <img className="still2" src={marked} width="900" height="1273" loading="lazy" alt="The yellow sample resume with pen marks on it: a score of 72, the phone icon circled, two bullets underlined, and A/B testing added under skills." />}
              </div>
            </section>

            <section className="ch ch--back">
              <div className="slip">
                <h2><span>We can’t move you up the pile.</span> <span>A better page can.</span></h2>
                <p>The new lines here are a sample. Yours get a gap where your own number goes, because only you know it.</p>
              </div>
            </section>
          </div>
        </div>

        <section className="tools" id="tools" aria-labelledby="tools-h">
          <h2 id="tools-h">Five ways to fix the page</h2>
          <ol>
            {TOOLS.map((t) => (
              <li key={t.id}>
                <Link to={t.path}><h3>{t.name}</h3><p>{t.line}</p><b>{SAMPLES[t.id][0]} <small>{SAMPLES[t.id][1]}</small></b></Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="end yours">
          <h2>Pull yours out.</h2>
          <p className="acts"><Link className="btn" to={check}><span>Check my resume</span></Link></p>
          <p>Free. Upload a PDF or DOCX, or paste the text.</p>
        </section>
      </main>

      <footer className="foot">
        <p>Sample resume and results. 240 is how many sheets are in the picture.</p>
        <nav aria-label="Footer">
          {user ? <Link to="/dashboard">My desk</Link> : <><Link to="/login">Log in</Link><Link to="/register">Create account</Link></>}
          <Link to="/privacy">Privacy</Link>
          <a href="https://github.com/Neerad079/AI-Resume-Analyzer">Source on GitHub</a>
        </nav>
      </footer>
    </div>
  );
}
