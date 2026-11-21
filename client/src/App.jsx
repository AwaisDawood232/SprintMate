import './App.css'
import { useEffect, useState } from 'react';
import axios from 'axios';

// Root component: calls the API health check to confirm client and server are connected.
export default function App() {
  const [status, setStatus] = useState('Checking...');

  useEffect(() => {
    axios.get('/api/health')
      .then((res) => setStatus(res.data.app + ' is connected ✅'))
      .catch(() => setStatus('Server not reachable ❌'));
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white rounded-xl shadow p-6 sm:p-10 text-center w-full max-w-md">
        <h1 className="text-2xl sm:text-4xl font-bold text-blue-600">SprintMate</h1>
        <p className="mt-3 text-slate-600">{status}</p>
      </div>
    </div>
  );
}