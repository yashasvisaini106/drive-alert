import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

function extractMessage(error, fallback) {
  const details = error?.response?.data?.details;
  if (Array.isArray(details) && details.length > 0) {
    return details.join(' | ');
  }
  return error?.response?.data?.message || fallback;
}

export default function AdminRegister() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    course: 'Admin',
    cgpa: '10',
    year: '2026',
    skills: 'placement-management',
    adminAccessKey: '',
  });
  const [error, setError] = useState('');
  const auth = useAuth();
  const navigate = useNavigate();

  const handleChange = (field) => (event) => {
    setForm({ ...form, [field]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    const year = parseInt(form.year, 10);
    const cgpa = parseFloat(form.cgpa);

    if (Number.isNaN(year) || year < 2020 || year > 2030) {
      setError('Admin year must be between 2020 and 2030.');
      return;
    }

    if (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
      setError('CGPA must be between 0 and 10.');
      return;
    }

    try {
      await auth.registerAdmin({
        ...form,
        year,
        cgpa,
      });
      navigate('/admin/drives');
    } catch (requestError) {
      setError(extractMessage(requestError, 'Admin registration failed.'));
    }
  };

  return (
    <div className="card auth-card">
      <h2>Admin Registration</h2>
      <p className="auth-subtitle">
        Create a separate admin account for placement management. Use the admin access key to unlock dashboard access.
      </p>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="admin-register-name">Name</label>
            <input id="admin-register-name" value={form.name} onChange={handleChange('name')} required />
          </div>

          <div className="field">
            <label htmlFor="admin-register-email">Email</label>
            <input id="admin-register-email" type="email" value={form.email} onChange={handleChange('email')} required />
          </div>

          <div className="field">
            <label htmlFor="admin-register-password">Password</label>
            <input id="admin-register-password" type="password" value={form.password} onChange={handleChange('password')} required />
          </div>

          <div className="field">
            <label htmlFor="admin-register-year">Year</label>
            <input id="admin-register-year" type="number" min="2020" max="2030" value={form.year} onChange={handleChange('year')} required />
          </div>

          <div className="field">
            <label htmlFor="admin-register-cgpa">CGPA</label>
            <input id="admin-register-cgpa" type="number" min="0" max="10" step="0.01" value={form.cgpa} onChange={handleChange('cgpa')} required />
          </div>

          <div className="field field-full">
            <label htmlFor="admin-access-key">Admin Access Key</label>
            <input
              id="admin-access-key"
              type="password"
              value={form.adminAccessKey}
              onChange={handleChange('adminAccessKey')}
              required
              placeholder="Enter the admin registration key"
            />
            <p className="field-hint">Default local key: <code>DriveAlertAdmin2026</code></p>
          </div>
        </div>

        {error && <div className="error">{error}</div>}
        <button type="submit">Register Admin</button>
      </form>
    </div>
  );
}
