import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Login({ adminOnly = false }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const auth = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const user = await auth.login(email, password);
      if (adminOnly && user.role !== 'ROLE_ADMIN') {
        auth.logout();
        setError('This login is only for admins.');
        return;
      }
      navigate(adminOnly ? '/admin/drives' : '/dashboard');
    } catch (e) {
      setError('Invalid login credentials');
    }
  };

  return (
    <div className="card auth-card">
      <h2>{adminOnly ? 'Admin Login' : 'Login'}</h2>
      <p className="auth-subtitle">
        {adminOnly
          ? 'Sign in with an admin account to manage placement drives, uploads, and publishing controls.'
          : 'Sign in to explore drives, track applications, and manage your placement profile.'}
      </p>
      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <div className="error">{error}</div>}
        <button type="submit">{adminOnly ? 'Login as Admin' : 'Login'}</button>
      </form>

      {!adminOnly && (
        <div className="admin-cta">
          <div>
            <p className="eyebrow">Admin Access</p>
            <strong>Need to upload placement drives?</strong>
            <p className="field-hint">Use the separate admin sign-in page to open the drive management dashboard.</p>
          </div>
          <Link className="admin-cta-link" to="/admin/login">
            Open Admin Sign In
          </Link>
        </div>
      )}
    </div>
  );
}
