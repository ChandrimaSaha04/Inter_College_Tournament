import { useState } from 'react';
import { matchCreate } from '../services/api';

export default function MatchCreate() {
  const [form, setForm] = useState({ tournament_id: '', match_number: '', round_stage: '', match_type: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.tournament_id || !form.match_number) { setError('Tournament and match number are required'); return; }
    setLoading(true);
    try {
      await matchCreate(form);
      window.location.href = '/matches';
    } catch (err) { setError(err.response?.data?.error || 'Creation failed'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-plus"></i> Create Match</h1></div>
      {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <span className="card-title"><i className="fa-solid fa-info-circle"></i> Match Details</span>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Tournament ID</label><input className="form-control" value={form.tournament_id} onChange={(e) => setForm({ ...form, tournament_id: e.target.value })} required /></div>
              <div className="form-group"><label className="field-label">Match Number</label><input type="number" className="form-control" value={form.match_number} onChange={(e) => setForm({ ...form, match_number: e.target.value })} required /></div>
            </div>
            <div style={{ marginTop: '24px', marginBottom: '16px' }}>
              <span className="card-title"><i className="fa-solid fa-layer-group"></i> Stage & Type</span>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Round / Stage</label><input className="form-control" value={form.round_stage} onChange={(e) => setForm({ ...form, round_stage: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Match Type</label><input className="form-control" value={form.match_type} onChange={(e) => setForm({ ...form, match_type: e.target.value })} /></div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: '8px' }}>{loading ? (<><i className="fa-solid fa-circle-notch fa-spin"></i> Creating...</>) : (<><i className="fa-solid fa-plus"></i> Create Match</>)}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
