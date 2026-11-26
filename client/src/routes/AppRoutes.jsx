import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '../components/layout/AppLayout';
import Landing from '../pages/Landing';
import Login from '../pages/Login';
import Register from '../pages/Register';
import VerifyEmail from '../pages/VerifyEmail';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import Dashboard from '../pages/Dashboard';
import Dashboards from '../pages/Dashboards';
import Projects from '../pages/Projects';
import ProjectLayout from '../pages/ProjectLayout';
import ProjectSummary from '../pages/ProjectSummary';
import ProjectIssues from '../pages/ProjectIssues';
import ProjectBacklog from '../pages/ProjectBacklog';
import ProjectBoard from '../pages/ProjectBoard';
import ProjectReports from '../pages/ProjectReports';
import ProjectSettings from '../pages/ProjectSettings';
import ProjectPicker from '../pages/ProjectPicker';
import MyIssues from '../pages/MyIssues';
import IssueDetail from '../pages/IssueDetail';
import Filters from '../pages/Filters';
import Teams from '../pages/Teams';
import Profile from '../pages/Profile';
import NotFound from '../pages/NotFound';


// Redirects already logged-in users away from the public auth pages.
function GuestOnly({ children }) {
  const user = useSelector((s) => s.auth.user);
  return user ? <Navigate to="/" replace /> : children;
}

// Defines every page route of the app.
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/welcome" element={<Landing />} />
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
            <Route path="backlog" element={<ProjectBacklog />} />
            <Route path="board" element={<ProjectBoard />} />
            <Route path="reports" element={<ProjectReports />} />
            <Route path="settings" element={<ProjectSettings />} />
          </Route>

          <Route path="/board" element={<ProjectPicker title="Boards" suffix="board" />} />
          <Route path="/backlog" element={<ProjectPicker title="Backlog" suffix="backlog" />} />
          <Route path="/reports" element={<ProjectPicker title="Reports" suffix="reports" />} />
          <Route path="/issues" element={<MyIssues />} />
          <Route path="/issues/:issueId" element={<IssueDetail />} />
          <Route path="/filters" element={<Filters />} />
          <Route path="/dashboards" element={<Dashboards />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      {/* <Route path="*" element={<Navigate to="/" replace />} /> */}
            <Route path="*" element={<NotFound />} />
    </Routes>
  );
}