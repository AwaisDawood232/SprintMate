import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Lets logged-in users through, otherwise redirects to the login page.
export default function ProtectedRoute() {
  const { user, loading } = useSelector((s) => s.auth);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading...</div>;
  // return user ? <Outlet /> : <Navigate to="/login" replace />;
    return user ? <Outlet /> : <Navigate to="/welcome" replace />;
}

