import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

function extractMessage(error, fallback) {
  const details = error?.response?.data?.details;
  if (Array.isArray(details) && details.length > 0) {
    return details.join(' | ');
  }
  return error?.response?.data?.message || fallback;
}

export default function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    course: 'B.Tech',
    cgpa: '',
    year: '2024',
    skills: '',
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

    if (Number.isNaN(year) || year < 2020 || year > 2030) {
      setError('Passing year must be between 2020 and 2030.');
      return;
    }

    try {
      await auth.register({
        ...form,
        cgpa: parseFloat(form.cgpa),
        year,
      });
      navigate('/dashboard');
    } catch (e) {
      const isNetworkError = !e.response;
      const message = isNetworkError
        ? 'Unable to connect to the backend server. Please start the Spring Boot backend on http://localhost:8080.'
        : extractMessage(e, 'Registration failed. Check your data.');
      setError(message);
    }
  };

  return (
    <div className="card auth-card">
      <h2>Create your DriveAlert account</h2>
      <p className="auth-subtitle">
        Build your profile once and start applying to campus drives with a cleaner, easier-to-read form.
      </p>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="register-name">Name</label>
            <input id="register-name" value={form.name} onChange={handleChange('name')} required placeholder="Your full name" />
          </div>

          <div className="field">
            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              required
              placeholder="name@example.com"
            />
          </div>

          <div className="field">
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              required
              placeholder="Create a strong password"
            />
          </div>

          <div className="field">
            <label htmlFor="register-course">Course</label>
            <select id="register-course" value={form.course} onChange={handleChange('course')} required>
              <option value="B.Tech">B.Tech</option>
              <option value="M.Tech">M.Tech</option>
              <option value="BCA">BCA</option>
              <option value="MCA">MCA</option>
              <option value="BSc">BSc</option>
              <option value="MSc">MSc</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="register-cgpa">CGPA</label>
            <input
              id="register-cgpa"
              type="number"
              step="0.01"
              min="0"
              max="10"
              value={form.cgpa}
              onChange={handleChange('cgpa')}
              required
              placeholder="0.00 - 10.00"
            />
          </div>

          <div className="field">
            <label htmlFor="register-year">Passing Year</label>
            <input
              id="register-year"
              type="number"
              min="2020"
              max="2030"
              value={form.year}
              onChange={handleChange('year')}
              required
              placeholder="2026"
            />
            <p className="field-hint">Use a passing year from 2020 to 2030.</p>
          </div>

          <div className="field field-full">
            <label htmlFor="register-skills">Skills</label>
            <input
              id="register-skills"
              value={form.skills}
              onChange={handleChange('skills')}
              required
              placeholder="e.g. Java, React, SQL"
            />
            <p className="field-hint">Separate skills with commas so recruiters can scan your profile quickly.</p>
          </div>
        </div>

        {error && <div className="error">{error}</div>}
        <button type="submit">Register</button>
      </form>

      <div className="admin-cta">
        <div>
          <p className="eyebrow">Admin Registration</p>
          <strong>Need a separate admin account?</strong>
          <p className="field-hint">Use the dedicated admin registration page instead of the student signup form.</p>
        </div>
        <Link className="admin-cta-link" to="/admin/register">
          Open Admin Register
        </Link>
      </div>
    </div>
  );
}
