import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import axiosClient from '../api/axiosClient';

const emptyForm = {
  companyName: '',
  role: '',
  packageAmount: '',
  eligibilityCgpa: '',
  branchEligibility: '',
  yearEligibility: '',
  applyLink: '',
  deadline: '',
  additionalNotes: '',
  tags: '',
  urgent: false,
  newDrive: true,
  notificationReady: true,
  pdfFile: null,
};

function getErrorMessage(error, fallback) {
  const details = error?.response?.data?.details;
  if (Array.isArray(details) && details.length > 0) {
    return details.join(' | ');
  }
  return error?.response?.data?.message || fallback;
}

function formatCountdown(deadline) {
  if (!deadline) {
    return 'No deadline';
  }

  const now = new Date();
  const end = new Date(`${deadline}T23:59:59`);
  const diffMs = end - now;
  if (diffMs < 0) {
    return 'Closed';
  }

  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  return `${days}d ${hours}h left`;
}

function toFormData(form) {
  const formData = new FormData();
  Object.entries(form).forEach(([key, value]) => {
    if (key === 'pdfFile') {
      if (value) {
        formData.append('pdfFile', value);
      }
      return;
    }

    if (typeof value === 'boolean') {
      formData.append(key, String(value));
      return;
    }

    if (value !== '' && value !== null && value !== undefined) {
      formData.append(key, value);
    }
  });
  return formData;
}

export default function AdminDrives() {
  const [drives, setDrives] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [selectedId, setSelectedId] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { isAdmin } = useAuth();

  useEffect(() => {
    loadDrives();
  }, []);

  const sortedDrives = useMemo(
    () =>
      [...drives].sort((a, b) => {
        const left = a.deadline || '';
        const right = b.deadline || '';
        return left.localeCompare(right);
      }),
    [drives]
  );

  const stats = useMemo(() => {
    const urgentCount = drives.filter((drive) => drive.urgent).length;
    const newCount = drives.filter((drive) => drive.newDrive).length;
    const withPdfCount = drives.filter((drive) => drive.pdfDownloadUrl).length;
    return [
      { label: 'Total Drives', value: drives.length },
      { label: 'Urgent Drives', value: urgentCount },
      { label: 'Marked New', value: newCount },
      { label: 'PDF Attached', value: withPdfCount },
    ];
  }, [drives]);

  async function loadDrives() {
    setLoading(true);
    try {
      const response = await axiosClient.get('/drives');
      setDrives(response.data);
      setError('');
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to load drives'));
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm(emptyForm);
    setSelectedId(null);
  }

  function handleFieldChange(field) {
    return (event) => {
      const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
      setForm((current) => ({ ...current, [field]: value }));
    };
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0] || null;
    setForm((current) => ({ ...current, pdfFile: file }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');

    try {
      const payload = toFormData(form);
      if (selectedId) {
        await axiosClient.put(`/drives/${selectedId}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setSuccess('Drive updated successfully.');
      } else {
        await axiosClient.post('/drives', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setSuccess('Drive created successfully.');
      }
      resetForm();
      await loadDrives();
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to save drive'));
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(drive) {
    setSelectedId(drive.id);
    setSuccess('');
    setError('');
    setForm({
      companyName: drive.companyName || '',
      role: drive.role || '',
      packageAmount: drive.packageAmount ?? '',
      eligibilityCgpa: drive.eligibilityCgpa ?? '',
      branchEligibility: drive.branchEligibility || '',
      yearEligibility: drive.yearEligibility ?? '',
      applyLink: drive.applyLink || '',
      deadline: drive.deadline || '',
      additionalNotes: drive.additionalNotes || '',
      tags: drive.tags?.join(', ') || '',
      urgent: Boolean(drive.urgent),
      newDrive: drive.newDrive !== false,
      notificationReady: drive.notificationReady !== false,
      pdfFile: null,
    });
  }

  async function handleDelete(id) {
    setSuccess('');
    setError('');
    try {
      await axiosClient.delete(`/drives/${id}`);
      if (selectedId === id) {
        resetForm();
      }
      setSuccess('Drive deleted successfully.');
      await loadDrives();
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to delete drive'));
    }
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="admin-dashboard">
      <section className="card admin-hero">
        <div>
          <p className="eyebrow">Admin Dashboard</p>
          <h2>Manage placement drives, PDFs, and publishing flags from one place.</h2>
          <p className="auth-subtitle">
            Create internship and full-time drives, mark urgent opportunities, and keep the portal fresh without
            leaving the dashboard.
          </p>
        </div>
      </section>

      <section className="stats-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className="stat-value">{stat.value}</div>
            <div>{stat.label}</div>
          </div>
        ))}
      </section>

      <section className="admin-layout">
        <div className="card admin-form-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{selectedId ? 'Edit Drive' : 'Create Drive'}</p>
              <h3>{selectedId ? 'Update published drive' : 'Publish a new placement drive'}</h3>
            </div>
            {selectedId && (
              <button type="button" className="secondary-button" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>

          {success && <div className="success">{success}</div>}
          {error && <div className="error">{error}</div>}

          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="companyName">Company Name</label>
                <input id="companyName" value={form.companyName} onChange={handleFieldChange('companyName')} required />
              </div>

              <div className="field">
                <label htmlFor="role">Role</label>
                <input id="role" value={form.role} onChange={handleFieldChange('role')} required placeholder="SDE, AIML, Data Analyst" />
              </div>

              <div className="field">
                <label htmlFor="packageAmount">Package (CTC in LPA)</label>
                <input id="packageAmount" type="number" min="0" step="0.01" value={form.packageAmount} onChange={handleFieldChange('packageAmount')} />
              </div>

              <div className="field">
                <label htmlFor="eligibilityCgpa">Eligibility CGPA</label>
                <input id="eligibilityCgpa" type="number" min="0" max="10" step="0.01" value={form.eligibilityCgpa} onChange={handleFieldChange('eligibilityCgpa')} />
              </div>

              <div className="field">
                <label htmlFor="branchEligibility">Eligible Branch</label>
                <input id="branchEligibility" value={form.branchEligibility} onChange={handleFieldChange('branchEligibility')} placeholder="CSE, IT, ECE" />
              </div>

              <div className="field">
                <label htmlFor="yearEligibility">Eligible Year</label>
                <input id="yearEligibility" type="number" min="2020" max="2030" value={form.yearEligibility} onChange={handleFieldChange('yearEligibility')} />
              </div>

              <div className="field field-full">
                <label htmlFor="applyLink">Apply Link</label>
                <input id="applyLink" type="url" value={form.applyLink} onChange={handleFieldChange('applyLink')} placeholder="https://forms.gle/... or company portal URL" />
              </div>

              <div className="field">
                <label htmlFor="deadline">Deadline</label>
                <input id="deadline" type="date" value={form.deadline} onChange={handleFieldChange('deadline')} required />
              </div>

              <div className="field">
                <label htmlFor="tags">Tags</label>
                <input id="tags" value={form.tags} onChange={handleFieldChange('tags')} placeholder="Internship, Off-campus, Full-time" />
              </div>

              <div className="field field-full">
                <label htmlFor="additionalNotes">Additional Notes</label>
                <textarea
                  id="additionalNotes"
                  className="text-area"
                  value={form.additionalNotes}
                  onChange={handleFieldChange('additionalNotes')}
                  placeholder="Add selection rounds, documents required, location, or extra instructions."
                  rows="4"
                />
              </div>

              <div className="field field-full">
                <label htmlFor="pdfFile">Drive PDF</label>
                <input id="pdfFile" type="file" accept="application/pdf" onChange={handleFileChange} />
                <p className="field-hint">Upload a job description or official notice in PDF format.</p>
              </div>
            </div>

            <div className="checkbox-grid">
              <label className="choice-card">
                <input type="checkbox" checked={form.urgent} onChange={handleFieldChange('urgent')} />
                <span>Mark as urgent</span>
              </label>
              <label className="choice-card">
                <input type="checkbox" checked={form.newDrive} onChange={handleFieldChange('newDrive')} />
                <span>Mark as new</span>
              </label>
              <label className="choice-card">
                <input type="checkbox" checked={form.notificationReady} onChange={handleFieldChange('notificationReady')} />
                <span>Notification ready</span>
              </label>
            </div>

            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : selectedId ? 'Update Drive' : 'Publish Drive'}
            </button>
          </form>
        </div>

        <div className="card admin-list-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Published Drives</p>
              <h3>Current placement pipeline</h3>
            </div>
          </div>

          {loading ? (
            <div>Loading drives...</div>
          ) : (
            <div className="admin-drive-list">
              {sortedDrives.map((drive) => (
                <article key={drive.id} className="drive-card admin-drive-card">
                  <div className="drive-card-top">
                    <div>
                      <h3>{drive.companyName}</h3>
                      <p className="drive-meta">{drive.role}</p>
                    </div>
                    <div className="badge-row">
                      {drive.urgent && <span className="badge badge-urgent">Urgent</span>}
                      {drive.newDrive && <span className="badge badge-new">New</span>}
                    </div>
                  </div>

                  <div className="drive-details-grid">
                    <div><strong>Package:</strong> {drive.packageAmount || 'N/A'} LPA</div>
                    <div><strong>CGPA:</strong> {drive.eligibilityCgpa || 'Any'}</div>
                    <div><strong>Branch:</strong> {drive.branchEligibility || 'Any'}</div>
                    <div><strong>Year:</strong> {drive.yearEligibility || 'Any'}</div>
                    <div><strong>Deadline:</strong> {drive.deadline || 'N/A'}</div>
                    <div><strong>Countdown:</strong> {formatCountdown(drive.deadline)}</div>
                  </div>

                  {drive.tags?.length > 0 && (
                    <div className="tag-row">
                      {drive.tags.map((tag) => (
                        <span key={tag} className="tag-chip">{tag}</span>
                      ))}
                    </div>
                  )}

                  {drive.additionalNotes && <p className="notes-row">{drive.additionalNotes}</p>}

                  <div className="link-row">
                    {drive.applyLink && (
                      <a href={drive.applyLink} target="_blank" rel="noreferrer">
                        Open Apply Link
                      </a>
                    )}
                    {drive.pdfDownloadUrl && (
                      <a href={`http://localhost:8080${drive.pdfDownloadUrl}`} target="_blank" rel="noreferrer">
                        View PDF
                      </a>
                    )}
                  </div>

                  <div className="card-actions">
                    <button type="button" onClick={() => handleEdit(drive)}>Edit</button>
                    <button type="button" className="danger" onClick={() => handleDelete(drive.id)}>Delete</button>
                  </div>
                </article>
              ))}
              {sortedDrives.length === 0 && <div>No drives added yet.</div>}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
