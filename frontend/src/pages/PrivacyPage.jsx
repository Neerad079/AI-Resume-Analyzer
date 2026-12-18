import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useTitle } from '../hooks/useTitle';
import './PrivacyPage.css';

const ISSUES = 'https://github.com/Neerad079/AI-Resume-Analyzer/issues';

// What HireIQ keeps, who else sees it, and how to get rid of it. Keep it true to the code.
export default function PrivacyPage() {
  const { user } = useAuth();
  useTitle('Privacy');
  return (
    <div className="privacy">
      <header className="privacy__top"><Link className="logo" to="/"><Logo /></Link></header>
      <main id="main" className="privacy__main">
        <h1>Privacy</h1>
        <p className="privacy__lead">HireIQ is a student project run by one person. This page says what it keeps about you, who else sees it, and how to delete it.</p>

        <h2>What HireIQ keeps</h2>
        <ul>
          <li><b>Your account:</b> your name, your email, and your password, stored only as a one-way hash. If you sign in with Google, HireIQ gets your name and email from Google, and nothing else.</li>
          <li><b>Resumes you add</b> on the Resumes page.</li>
          <li><b>Results you save.</b> Running a tool stores nothing. Only the results you press Save on are kept, with the resume and job details they were made from.</li>
        </ul>

        <h2>Who else sees it</h2>
        <ul>
          <li><b>The AI service.</b> When you run a tool, your resume and the job details are sent to the AI model that writes the result (NVIDIA’s hosted models). Their terms cover what they do with it.</li>
          <li><b>The hosts.</b> The site runs on Vercel, the server on Render, and the database on Neon. They store and carry the data, and don’t use it themselves.</li>
          <li><b>Nobody else.</b> No ads, no trackers, no analytics, and nothing is sold or shared.</li>
        </ul>

        <h2>In your browser</h2>
        <p>Your login is kept in your browser’s local storage, so you stay logged in for up to a day. Logging out removes it. HireIQ sets no cookies of its own.</p>

        <h2>Deleting it</h2>
        <p>Delete a resume or a saved result any time. To delete everything, go to Resumes and press <b>Delete my account</b>: your account, resumes and saved results go straight away, and can’t be brought back.</p>

        <h2>Questions</h2>
        <p>Open an issue on <a className="link" href={ISSUES}>HireIQ’s GitHub page</a>. Don’t put anything private in it, because issues are public.</p>

        <p className="acts"><Link className="btn" to={user ? '/dashboard' : '/'}><span>{user ? 'Back to your desk' : 'Back to the start'}</span></Link></p>
      </main>
    </div>
  );
}
