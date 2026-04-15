import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient.get('/users/me')
      .then((response) => setProfile(response.data))
      .catch(() => setError('Unable to load profile'));
  }, []);

  return (
    <div className="card">
      <h2>Your Profile</h2>
      {error && <div className="error">{error}</div>}
      {profile ? (
        <div className="profile-grid">
          <div><strong>Name:</strong> {profile.name}</div>
          <div><strong>Email:</strong> {profile.email}</div>
          <div><strong>Role:</strong> {profile.role}</div>
          <div><strong>Course:</strong> {profile.course || 'N/A'}</div>
          <div><strong>CGPA:</strong> {profile.cgpa || 'N/A'}</div>
          <div><strong>Year:</strong> {profile.year || 'N/A'}</div>
          <div><strong>Skills:</strong> {profile.skills || 'N/A'}</div>
        </div>
      ) : (
        <div>Loading profile...</div>
      )}
    </div>
  );
}
