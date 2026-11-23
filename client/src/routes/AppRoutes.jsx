import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '../components/layout/AppLayout';
import Login from '../pages/Login';
import Register from '../pages/Register';
import VerifyEmail from '../pages/VerifyEmail';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import Dashboard from '../pages/Dashboard';
import Projects from '../pages/Projects';
import ProjectLayout from '../pages/ProjectLayout';
import ProjectSummary from '../pages/ProjectSummary';
import ProjectIssues from '../pages/ProjectIssues';
import ProjectSettings from '../pages/ProjectSettings';
import MyIssues from '../pages/MyIssues';
import IssueDetail from '../pages/IssueDetail';
import ComingSoon from '../pages/ComingSoon';

// Pages that will be built in later phases: [path, title, phase].
const upcoming = [
  ['teams', 'Teams', 7],
  ['board', 'Boards', 4], ['backlog', 'Backlog', 5],
  ['filters', 'Filters', 6], ['dashboards', 'Dashboards', 6], ['reports', 'Reports', 6],
];

// Redirects already logged-in users away from the public auth pages.
function GuestOnly({ children }) {
  const user = useSelector((s) => s.auth.user);
  return user ? <Navigate to="/" replace /> : children;
}

// Defines every page route of the app.
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
      <Route path="/verify-email" element={<GuestOnly><VerifyEmail /></GuestOnly>} />
      <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
      <Route path="/reset-password/:token" element={<GuestOnly><ResetPassword /></GuestOnly>} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/projects" element={<Projects />} />

          <Route path="/projects/:projectId" element={<ProjectLayout />}>
            <Route index element={<ProjectSummary />} />
            <Route path="issues" element={<ProjectIssues />} />
            <Route path="backlog" element={<ComingSoon title="Backlog" phase={5} />} />
            <Route path="board" element={<ComingSoon title="Board" phase={4} />} />
            <Route path="settings" element={<ProjectSettings />} />
          </Route>

          <Route path="/issues" element={<MyIssues />} />
          <Route path="/issues/:issueId" element={<IssueDetail />} />

          {upcoming.map(([path, title, phase]) => (
            <Route key={path} path={`/${path}`} element={<ComingSoon title={title} phase={phase} />} />
          ))}
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

