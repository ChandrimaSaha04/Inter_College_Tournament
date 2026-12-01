import { useState } from 'react';
import { playerAdd } from '../services/api';

export default function PlayerAdd() {
  const [form, setForm] = useState({ team_id: '', name: '', college_id: '', date_of_birth: '', course: '', jersey_number: '', id_proof: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.team_id || !form.name) { setError('Team ID and player name are required'); return; }
    setLoading(true);
    try {
      await playerAdd(form);
      window.location.href = '/players';
    } catch (err) { setError(err.response?.data?.error || 'Add failed'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-plus"></i> Add Player</h1></div>
      {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <span className="card-title"><i className="fa-solid fa-user"></i> Player Information</span>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Team ID</label><input className="form-control" value={form.team_id} onChange={(e) => setForm({ ...form, team_id: e.target.value })} required /></div>
              <div className="form-group"><label className="field-label">Player Name</label><input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            </div>
            <div style={{ marginTop: '24px', marginBottom: '16px' }}>
              <span className="card-title"><i className="fa-solid fa-id-card"></i> Additional Details</span>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">College ID</label><input className="form-control" value={form.college_id} onChange={(e) => setForm({ ...form, college_id: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Date of Birth</label><input type="date" className="form-control" value={form.date_of_birth} onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Course</label><input className="form-control" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Jersey Number</label><input type="number" className="form-control" value={form.jersey_number} onChange={(e) => setForm({ ...form, jersey_number: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">ID Proof</label><input className="form-control" value={form.id_proof} onChange={(e) => setForm({ ...form, id_proof: e.target.value })} /></div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: '8px' }}>{loading ? (<><i className="fa-solid fa-circle-notch fa-spin"></i> Adding...</>) : (<><i className="fa-solid fa-plus"></i> Add Player</>)}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
