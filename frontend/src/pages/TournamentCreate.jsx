import { useState } from 'react';
import { tournamentCreate } from '../services/api';

export default function TournamentCreate() {
  const [form, setForm] = useState({ name: '', sport: '', format: '', start_date: '', end_date: '', registration_deadline: '', venue: '', max_teams: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.sport || !form.start_date || !form.end_date) { setError('Please fill all required fields'); return; }
    setError('');
    setLoading(true);
    try {
      await tournamentCreate(form);
      window.location.href = '/tournaments';
    } catch (err) { setError(err.response?.data?.error || 'Creation failed'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-plus-circle"></i> Create Tournament</h1></div>
      {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <span className="card-title"><i className="fa-solid fa-info-circle"></i> Basic Information</span>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Tournament Name</label><input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="form-group"><label className="field-label">Sport</label><input className="form-control" value={form.sport} onChange={(e) => setForm({ ...form, sport: e.target.value })} required /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Format</label><input className="form-control" value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Start Date</label><input type="date" className="form-control" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} required /></div>
            </div>
            <div style={{ marginTop: '24px', marginBottom: '20px' }}>
              <span className="card-title"><i className="fa-solid fa-calendar"></i> Schedule</span>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">End Date</label><input type="date" className="form-control" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} required /></div>
              <div className="form-group"><label className="field-label">Registration Deadline</label><input type="date" className="form-control" value={form.registration_deadline} onChange={(e) => setForm({ ...form, registration_deadline: e.target.value })} /></div>
            </div>
            <div style={{ marginTop: '24px', marginBottom: '20px' }}>
              <span className="card-title"><i className="fa-solid fa-map-location-dot"></i> Venue & Capacity</span>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Venue</label><input className="form-control" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Max Teams</label><input type="number" className="form-control" value={form.max_teams} onChange={(e) => setForm({ ...form, max_teams: e.target.value })} /></div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: '8px' }}>{loading ? (<><i className="fa-solid fa-circle-notch fa-spin"></i> Creating...</>) : (<><i className="fa-solid fa-plus-circle"></i> Create Tournament</>)}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
