import { lazy, Suspense, useLayoutEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LandingPage from './pages/LandingPage';

// The landing page is what most people see first, so only the rest is split off
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const SignedIn = lazy(() => import('./pages/SignedIn'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));

// A new page starts at the top. Going back leaves the scrolling to the browser.
function StartAtTop() {
  const { pathname, search } = useLocation();
  const how = useNavigationType();
  useLayoutEffect(() => { if (how !== 'POP') window.scrollTo(0, 0); }, [pathname, search, how]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <StartAtTop />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="*" element={<SignedIn />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
