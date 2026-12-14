import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useTitle } from '../hooks/useTitle';
import './NotFoundPage.css';

// A pile with no yellow sheet in it
export default function NotFoundPage() {
  const { user } = useAuth();
  useTitle('Page not found');
  return (
    <div className="lost">
      <header className="lost__top"><Link className="logo" to="/"><Logo /></Link></header>
      <main className="lost__main">
        <div>
          <h1>That page isn’t in this pile.</h1>
          <p>The address may have a typo, or the page was taken out.</p>
          <p className="acts"><Link className="btn" to={user ? '/dashboard' : '/'}><span>{user ? 'Back to your desk' : 'Back to the start'}</span></Link></p>
        </div>
        <div className="lost__pile" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ '--i': i, '--x': `${Math.sin(i * 2.4) * 10}px`, '--r': `${Math.sin(i * 1.7) * 1.1}deg` }} />)}</div>
      </main>
    </div>
  );
}
