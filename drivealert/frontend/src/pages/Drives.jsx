import { useEffect, useMemo, useState } from 'react';
import axiosClient from '../api/axiosClient';

function countdown(deadline) {
  if (!deadline) {
    return 'No deadline';
  }
  const diff = new Date(`${deadline}T23:59:59`) - new Date();
  if (diff < 0) {
    return 'Closed';
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  return `${days}d ${hours}h left`;
}

export default function Drives() {
  const [allDrives, setAllDrives] = useState([]);
  const [eligibleDrives, setEligibleDrives] = useState([]);
  const [applications, setApplications] = useState([]);
  const [filters, setFilters] = useState({ role: '', minPackage: '', maxPackage: '', minCgpa: '' });
  const [showEligibleOnly, setShowEligibleOnly] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    axiosClient.get('/drives').then((res) => setAllDrives(res.data));
    axiosClient.get('/drives/eligible').then((res) => setEligibleDrives(res.data));
    axiosClient.get('/applications').then((res) => setApplications(res.data));
  }, []);

  const filteredDrives = useMemo(() => {
    const source = showEligibleOnly ? eligibleDrives : allDrives;
    return source.filter((drive) => {
      const roleMatch = filters.role === '' || drive.role.toLowerCase().includes(filters.role.toLowerCase());
      const minPackageMatch = filters.minPackage === '' || (drive.packageAmount >= parseFloat(filters.minPackage));
      const maxPackageMatch = filters.maxPackage === '' || (drive.packageAmount <= parseFloat(filters.maxPackage));
      const minCgpaMatch = filters.minCgpa === '' || (drive.eligibilityCgpa <= parseFloat(filters.minCgpa));
      return roleMatch && minPackageMatch && maxPackageMatch && minCgpaMatch;
    });
  }, [allDrives, eligibleDrives, filters, showEligibleOnly]);

  const handleApply = async (driveId) => {
    try {
      await axiosClient.post(`/applications/${driveId}/apply`);
      setMessage('Drive marked as applied');
      const updatedApplications = await axiosClient.get('/applications');
      setApplications(updatedApplications.data);
    } catch (e) {
      setMessage('Unable to apply for this drive');
    }
  };

  const isApplied = (driveId) => applications.some((app) => app.driveId === driveId && app.status === 'APPLIED');

  return (
    <div className="card">
      <h2>Placement Drives</h2>
      <div className="filter-row">
        <label>
          Role
          <input value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })} />
        </label>
        <label>
          Min Package
          <input value={filters.minPackage} onChange={(e) => setFilters({ ...filters, minPackage: e.target.value })} />
        </label>
        <label>
          Min CGPA
          <input value={filters.minCgpa} onChange={(e) => setFilters({ ...filters, minCgpa: e.target.value })} />
        </label>
        <label className="toggle-row">
          <input type="checkbox" checked={showEligibleOnly} onChange={() => setShowEligibleOnly(!showEligibleOnly)} />
          Show eligible only
        </label>
      </div>
      <div className="notes-row">
        Showing {showEligibleOnly ? 'eligible drives' : 'all drives'} filtered by your selections.
      </div>
      {message && <div className="success">{message}</div>}
      <div className="grid-list">
        {filteredDrives.map((drive) => (
          <div key={drive.id} className="drive-card">
            <h3>{drive.companyName}</h3>
            <div>Role: {drive.role}</div>
            <div>Package: {drive.packageAmount || 'N/A'}</div>
            <div>CGPA eligibility: {drive.eligibilityCgpa || 'Any'}</div>
            <div>Branch: {drive.branchEligibility || 'Any'}</div>
            <div>Year: {drive.yearEligibility || 'Any'}</div>
            <div>Deadline: {drive.deadline || 'N/A'}</div>
            <div>Countdown: {countdown(drive.deadline)}</div>
            {(drive.urgent || drive.newDrive) && (
              <div className="badge-row">
                {drive.urgent && <span className="badge badge-urgent">Urgent</span>}
                {drive.newDrive && <span className="badge badge-new">New</span>}
              </div>
            )}
            {drive.tags?.length > 0 && (
              <div className="tag-row">
                {drive.tags.map((tag) => (
                  <span key={tag} className="tag-chip">{tag}</span>
                ))}
              </div>
            )}
            {drive.additionalNotes && <div className="notes-row">{drive.additionalNotes}</div>}
            <div>Status: <strong>{isApplied(drive.id) ? 'Applied' : 'Not Applied'}</strong></div>
            <div className="link-row">
              {drive.applyLink && <a href={drive.applyLink} target="_blank" rel="noreferrer">Apply Link</a>}
              {drive.pdfDownloadUrl && (
                <a href={`http://localhost:8080${drive.pdfDownloadUrl}`} target="_blank" rel="noreferrer">
                  View PDF
                </a>
              )}
            </div>
            <button disabled={isApplied(drive.id)} onClick={() => handleApply(drive.id)}>
              {isApplied(drive.id) ? 'Applied' : 'Mark as Applied'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
