import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { authAPI } from '../api';
import AuthPage from '../components/AuthPage';
import { useAuth } from '../context/AuthContext';
import { useTitle } from '../hooks/useTitle';
import { emailWrong } from '../lib/email';
import { GOOGLE_PENDING } from '../lib/google';

const FIELDS = [
  { name: 'email', id: 'login-email', label: 'Email', type: 'email', autoComplete: 'email', wrong: emailWrong },
  { name: 'password', id: 'login-password', label: 'Password', type: 'password', autoComplete: 'current-password', wrong: (v) => (v ? '' : 'Add your password.') },
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const [params] = useSearchParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const code = params.get('code');
  const [googleFailed, setGoogleFailed] = useState(params.get('google') === 'failed');
  const traded = useRef(false);
  useTitle('Log in');

  // Signing in with Google comes back here with a one-time code, which the server trades for a login.
  // Only in the tab that pressed "Continue with Google", and never over a login you already have.
  useEffect(() => {
    if (!code || traded.current) return;
    traded.current = true;
    const pending = sessionStorage.getItem(GOOGLE_PENDING);
    sessionStorage.removeItem(GOOGLE_PENDING);
    navigate('/login', { replace: true, state });
    if (!pending || user) return;
    authAPI.exchange(code)
      .then(({ data }) => login({ fullName: data.fullName, email: data.email, userId: data.userId }, data.token))
      .catch(() => setGoogleFailed(true));
  }, [code, user, login, navigate, state]);

  return (
    <AuthPage
      title="Log in"
      say="Your resumes and saved results are where you left them."
      toolSay="Log in to use"
      news={(googleFailed && 'Signing in with Google didn’t work. Try again, or use your email and password.') || (state?.ranOut && 'Your login ran out, so you’ll need to log in again. Then you’ll be back where you were.')}
      swap={{ ask: 'New here?', to: '/register', label: 'Create an account' }}
      fields={FIELDS}
      submit={{ id: 'login-submit', label: 'Log in', busy: 'Logging in' }}
      send={(values) => authAPI.login({ ...values, email: values.email.trim() })}
    />
  );
}
