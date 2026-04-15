import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../auth/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient.get('/applications/dashboard')
      .then((response) => setStats(response.data))
      .catch(() => setError('Unable to load dashboard'));
  }, []);

  return (
    <div className="card">
      <h2>Dashboard</h2>
      <p>Welcome back, {user?.name || 'student'}.</p>
      {error && <div className="error">{error}</div>}
      {stats ? (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.totalDrives}</div>
            <div>Total Drives</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.eligibleDrives}</div>
            <div>Eligible Drives</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.appliedDrives}</div>
            <div>Applied Drives</div>
          </div>
        </div>
      ) : (
        <div>Loading your dashboard...</div>
      )}
    </div>
  );
}
