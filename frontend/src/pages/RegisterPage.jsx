import { authAPI } from '../api';
import AuthPage from '../components/AuthPage';
import { useTitle } from '../hooks/useTitle';
import { emailWrong } from '../lib/email';

const FIELDS = [
  { name: 'fullName', id: 'register-name', label: 'Your name', type: 'text', autoComplete: 'name', maxLength: 100, wrong: (v) => (v.trim() ? '' : 'Add your name.') },
  { name: 'email', id: 'register-email', label: 'Email', type: 'email', autoComplete: 'email', wrong: emailWrong },
  { name: 'password', id: 'register-password', label: 'Password', hint: 'At least 6 characters', type: 'password', autoComplete: 'new-password', maxLength: 100, wrong: (v) => (v.length >= 6 ? '' : 'Use at least 6 characters.') },
];

export default function RegisterPage() {
  useTitle('Create your account');
  return (
    <AuthPage
      title="Create your account"
      say="It’s free. Your resumes and results stay in your account until you delete them."
      toolSay="It’s free, and you need one to use"
      swap={{ ask: 'Already have one?', to: '/login', label: 'Log in' }}
      fields={FIELDS}
      submit={{ id: 'register-submit', label: 'Create my account', busy: 'Creating it' }}
      send={(values) => authAPI.register({ ...values, fullName: values.fullName.trim(), email: values.email.trim() })}
    />
  );
}
