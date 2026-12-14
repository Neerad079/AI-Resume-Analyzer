import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Signed out? Sign in first, then come back to the page you were after. But if you've just logged out,
// the next person to sign in may be someone else, so they start at their own desk.
export default function ProtectedRoute({ children }) {
  const { user, ended } = useAuth();
  const [before] = useState(user); // who was signed in when this page opened
  const { pathname, search } = useLocation();
  if (user) return children;
  const state = before && ended === 'left' ? null : { from: pathname + search, ranOut: !!before && ended === 'ran out' };
  return <Navigate to="/login" replace state={state} />;
}
