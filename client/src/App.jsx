import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { fetchMe } from './features/authSlice';
import AppRoutes from './routes/AppRoutes';

// Root component: restores the logged-in user on load and renders all routes.
export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  return (
    <>
      <Toaster position="top-right" toastOptions={{ style: { background: 'var(--surface)', color: 'var(--fg)', border: '1px solid var(--line)' } }} />
      <AppRoutes />
    </>
  );
}

