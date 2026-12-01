import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authProfile, authUpdateProfile } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(user);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', mobile: '', college_name: '', password: '' });
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user) {
    navigate('/login');
    return null;
  }

  useEffect(() => {
    authProfile().then(res => {
      const u = res.data.user;
      setProfile(u);
      setForm({ name: u.name || '', mobile: u.mobile || '', college_name: u.college_name || '', password: '' });
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await authUpdateProfile(form, photo);
      setMessage('Profile updated successfully');
      setEditing(false);
      authProfile().then(res => setProfile(res.data.user));
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><i className="fa-solid fa-user"></i> My Profile</h1>
        </div>
      </div>
      {message && <div className="alert alert-success"><i className="fa-solid fa-check-circle"></i> {message}</div>}
      {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
      {!editing ? (
        <div className="card">
          <div className="card-body">
            <div className="card-head">
              <span className="card-title"><i className="fa-solid fa-info-circle"></i> Personal Details</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem', alignItems: 'start', marginTop: '16px' }}>
              <div>
                <div className="form-group" style={{ marginBottom: '1rem' }}><label className="field-label">Name</label><p style={{ fontSize: '1.1rem', color: '#0f172a' }}>{profile.name}</p></div>
                <div className="form-group" style={{ marginBottom: '1rem' }}><label className="field-label">Email</label><p style={{ fontSize: '1.1rem', color: '#0f172a' }}>{profile.email}</p></div>
                <div className="form-group" style={{ marginBottom: '1rem' }}><label className="field-label">Role</label><p style={{ fontSize: '1.1rem', color: '#0f172a' }}>{profile.role}</p></div>
                <div className="form-group" style={{ marginBottom: '1rem' }}><label className="field-label">Mobile</label><p style={{ fontSize: '1.1rem', color: '#0f172a' }}>{profile.mobile || '-'}</p></div>
                <div className="form-group" style={{ marginBottom: '1rem' }}><label className="field-label">College</label><p style={{ fontSize: '1.1rem', color: '#0f172a' }}>{profile.college_name || '-'}</p></div>
                <div className="form-group"><label className="field-label">Account Status</label><span className={`badge ${profile.is_verified ? 'badge-verified' : 'badge-pending'}`}>{profile.is_verified ? 'Verified' : 'Pending Verification'}</span></div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#64748b', fontSize: '2.5rem', border: '3px solid #fff', boxShadow: '0 6px 20px rgba(0,0,0,0.08)' }}><i className="fa-solid fa-user"></i></div>
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => { setForm({ name: profile.name || '', mobile: profile.mobile || '', college_name: profile.college_name || '', password: '' }); setEditing(true); }}>Edit Profile</button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-body">
            <div className="card-head">
              <span className="card-title"><i className="fa-solid fa-pen"></i> Edit Profile</span>
            </div>
            <form onSubmit={handleSubmit} style={{ marginTop: '16px' }}>
              <div style={{ marginBottom: '24px' }}>
                <span className="card-title"><i className="fa-solid fa-user"></i> Personal Details</span>
              </div>
              <div className="form-group"><label className="field-label">Full Name</label><input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Email</label><input type="email" className="form-control" value={profile.email} disabled /></div>
              <div className="form-group"><label className="field-label">Mobile Number</label><input className="form-control" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">College Name</label><input className="form-control" value={form.college_name} onChange={(e) => setForm({ ...form, college_name: e.target.value })} /></div>

              <div style={{ marginTop: '32px', marginBottom: '16px' }}>
                <span className="card-title"><i className="fa-solid fa-image"></i> Profile Photo</span>
              </div>
              <div className="form-group"><label className="field-label">Upload Photo</label><input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0])} /></div>

              <div style={{ marginTop: '32px', marginBottom: '16px' }}>
                <span className="card-title"><i className="fa-solid fa-key"></i> Change Password</span>
              </div>
              <div className="form-group"><label className="field-label">New Password</label><input type="password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>

              <div className="btn-group" style={{ marginTop: '24px' }}>
                <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginRight: '8px' }}>{loading ? (<><i className="fa-solid fa-circle-notch fa-spin"></i> Saving...</>) : (<><i className="fa-solid fa-save"></i> Save Changes</>)}</button>
                <button className="btn btn-danger" type="button" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
