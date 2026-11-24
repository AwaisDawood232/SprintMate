import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchProjects } from '../../features/projectSlice';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import CreateIssueModal from '../issues/CreateIssueModal';
import useRealtime from '../../hooks/useRealtime';

// Main app shell: top bar + sidebar + page content + the global Create issue popup.
export default function AppLayout() {
  
  useRealtime();
  const dispatch = useDispatch();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  // Loads the user's projects once so the sidebar and home page can show them.
  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <Navbar onMenuClick={() => setSidebarOpen(true)} onCreate={() => setShowCreate(true)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="pt-14 lg:pl-64">
        <div className="p-4 sm:p-6 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
      {showCreate && <CreateIssueModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}