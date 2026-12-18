import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { getBackendBaseUrl } from '../api';
import { GOOGLE_PENDING } from '../lib/google';
import { useAuth } from '../context/AuthContext';
import { useSlow, WAKING } from '../hooks/useSlow';
import { explain } from '../lib/errors';
import { TOOLS } from '../lib/tools';
import Field from './Field';
import Logo from './Logo';
import Notice from './Notice';
import './AuthPage.css';

// Signing in and signing up: your sheet, pulled out of a pile of others.
//   fields  [{ name, id, label, wrong: (value) => what's wrong with it, or '' , ...input props }]
//   send    (values) => the request. The server answers with who you are and a token.
//   news    said instead of the usual words, when there's something you should know first
export default function AuthPage({ title, say, toolSay, news, swap, fields, submit, send }) {
  const { user, login } = useAuth();
  const { state } = useLocation();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, ''])));
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(false);
  const slow = useSlow(busy);

  const from = state?.from ?? '/dashboard';
  if (user) return <Navigate to={from} replace />;
  const tool = TOOLS.find((t) => from.startsWith(t.path));

  async function go(e) {
    e.preventDefault();
    if (busy) return;
    const wrong = Object.fromEntries(fields.map((f) => [f.id, f.wrong(values[f.name])]).filter(([, message]) => message));
    setErrors(wrong); setProblem(null);
    const [first] = Object.keys(wrong);
    if (first) { document.getElementById(first).focus(); return; }
    setBusy(true);
    try {
      const { data } = await send(values);
      login({ fullName: data.fullName, email: data.email, userId: data.userId }, data.token);
    } catch (err) {
      setProblem(err.response?.status === 401 ? 'That email and password don’t match an account. Check both, then try again.' : explain(err));
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <a className="skip" href="#main">Skip to the form</a>
      <header className="auth__top"><Link className="logo" to="/"><Logo /></Link></header>
      <main id="main" className="auth__main">
        <div className="auth__say">
          <h1>{title}</h1>
          <p>{news || (tool ? `${toolSay} ${tool.name}. You’ll go straight there.` : say)}</p>
          <p>{swap.ask} <Link className="link" to={swap.to} state={state}>{swap.label}</Link></p>
        </div>

        <div className="auth__pile">
          <i /><i /><i /><i /><i />
          <form className="yours auth__sheet" onSubmit={go} noValidate>
            <Notice title="That didn’t work" problem={problem} />
            {fields.map(({ name, wrong, type, ...rest }) => (
              <Field
                key={name} {...rest} name={name} error={errors[rest.id]} value={values[name]}
                type={type === 'password' && shown ? 'text' : type}
                extra={type === 'password' && <button type="button" className="link" aria-pressed={shown} onClick={() => setShown(!shown)}>{shown ? 'Hide' : 'Show'}<span className="sr"> password</span></button>}
                onChange={(e) => {
                  setValues({ ...values, [name]: e.target.value });
                  if (errors[rest.id] && !wrong(e.target.value)) setErrors({ ...errors, [rest.id]: undefined });
                }}
              />
            ))}
            <button type="submit" className="btn" id={submit.id} aria-disabled={busy || undefined}><span>{busy ? submit.busy : submit.label}</span></button>
            {slow && <p role="status">{WAKING}</p>}
            <p className="auth__or">or</p>
            <a className="btn btn--plain" id="btn-google-login-spring" href={`${getBackendBaseUrl()}/oauth2/authorization/google`} onClick={() => sessionStorage.setItem(GOOGLE_PENDING, '1')}>
              <span><GoogleMark />Continue with Google</span>
            </a>
          </form>
        </div>
      </main>
    </div>
  );
}

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z" />
    <path fill="#4285F4" d="M46.980 24.550c0-1.570-.150-3.090-.380-4.550H24v9.020h12.940c-.580 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z" />
    <path fill="#FBBC05" d="M10.530 28.590c-.480-1.450-.760-2.990-.760-4.590s.270-3.140.760-4.590l-7.980-6.190C.920 16.460 0 20.120 0 24c0 3.880.920 7.540 2.560 10.780l7.970-6.190z" />
    <path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z" />
  </svg>
);
