import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Drives from './pages/Drives';
import AdminDrives from './pages/AdminDrives';
import AdminRegister from './pages/AdminRegister';
import Profile from './pages/Profile';

function App() {
  const { user, logout, isAdmin } = useAuth();
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('drivealert_theme', theme);
  }, [theme]);

  useEffect(() => {
    const storedTheme = localStorage.getItem('drivealert_theme');
    if (storedTheme) {
      setTheme(storedTheme);
    }
  }, []);

  const toggleTheme = () => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">DriveAlert</div>
        <div className="header-actions">
          <button className="theme-button" onClick={toggleTheme}>
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
        <nav>
          {user ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/drives">Drives</Link>
              <Link to="/profile">Profile</Link>
              <Link className="admin-entry-link" to={isAdmin ? "/admin/drives" : "/admin/login"}>
                {isAdmin ? 'Admin Dashboard' : 'Admin Sign In'}
              </Link>
              <button className="link-button" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link className="admin-entry-link" to="/admin/login">Admin Sign In</Link>
              <Link to="/admin/register">Admin Register</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>

      <main className="app-content">
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={isAdmin ? <Navigate to="/admin/drives" replace /> : <Login adminOnly />} />
          <Route path="/admin/register" element={isAdmin ? <Navigate to="/admin/drives" replace /> : <AdminRegister />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" replace />} />
          <Route path="/drives" element={user ? <Drives /> : <Navigate to="/login" replace />} />
          <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" replace />} />
          <Route path="/admin/drives" element={user ? (isAdmin ? <AdminDrives /> : <Navigate to="/dashboard" replace />) : <Navigate to="/login" replace />} />
          <Route path="*" element={<div>Page not found</div>} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
