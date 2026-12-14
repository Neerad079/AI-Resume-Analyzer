import { Navigate, Route, Routes } from 'react-router-dom';
import AppFrame from '../components/AppFrame';
import ProtectedRoute from '../components/ProtectedRoute';
import ToolPage from '../components/ToolPage';
import { DeskProvider } from '../context/DeskProvider';
import { TOOLS } from '../lib/tools';
import DashboardPage from './DashboardPage';
import HistoryPage from './HistoryPage';
import NotFoundPage from './NotFoundPage';
import ResumesPage from './ResumesPage';

// Fetch the pen's handwriting now, so it's here before the first mark is
document.fonts?.load('40px Reenie').catch(() => {});

// Everything behind the sign-in: one frame, and one set of shared state behind it. It's loaded in one go, so tabs open at once.
export default function SignedIn() {
  return (
    <Routes>
      <Route element={<ProtectedRoute><DeskProvider><AppFrame /></DeskProvider></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        {TOOLS.map((tool) => <Route key={tool.id} path={tool.path} element={<ToolPage tool={tool} />} />)}
        <Route path="/resumes" element={<ResumesPage />} />
        <Route path="/history" element={<HistoryPage />} />
      </Route>
      <Route path="/rewrite" element={<Navigate to="/analyze" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
