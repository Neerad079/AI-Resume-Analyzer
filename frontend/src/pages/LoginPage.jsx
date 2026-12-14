import { useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { authAPI } from '../api';
import AuthPage from '../components/AuthPage';
import { useAuth } from '../context/AuthContext';
import { useTitle } from '../hooks/useTitle';
import { emailWrong } from '../lib/email';

const FIELDS = [
  { name: 'email', id: 'login-email', label: 'Email', type: 'email', autoComplete: 'email', wrong: emailWrong },
  { name: 'password', id: 'login-password', label: 'Password', type: 'password', autoComplete: 'current-password', wrong: (v) => (v ? '' : 'Add your password.') },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [params] = useSearchParams();
  const { state } = useLocation();
  const token = params.get('token'), email = params.get('email');
  useTitle('Log in');

  // Signing in with Google comes back here, with who you are in the address
  useEffect(() => {
    if (token && email) login({ fullName: params.get('name') || email.split('@')[0], email, userId: Number(params.get('userId')) || null }, token);
  }, [token, email, params, login]);

  return (
    <AuthPage
      title="Log in"
      say="Your resumes and saved results are where you left them."
      toolSay="Log in to use"
      news={state?.ranOut && 'Your login ran out, so you’ll need to log in again. Then you’ll be back where you were.'}
      swap={{ ask: 'New here?', to: '/register', label: 'Create an account' }}
      fields={FIELDS}
      submit={{ id: 'login-submit', label: 'Log in', busy: 'Logging in' }}
      send={(values) => authAPI.login({ ...values, email: values.email.trim() })}
    />
  );
}
