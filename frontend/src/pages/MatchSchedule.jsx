import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { matchSchedule, matchVenue, matchGet } from '../services/api';

export default function MatchSchedule() {
  const { id } = useParams();
  const [match, setMatch] = useState(null);
  const [form, setForm] = useState({ match_date: '', match_time: '', venue: '', reason: '' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    matchGet(id).then(res => { setMatch(res.data.match); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.match_date || !form.match_time || !form.reason) { setError('Date, time and reason are required'); return; }
    try {
      await matchSchedule(id, form);
      setMessage('Schedule updated successfully');
      if (form.venue) await matchVenue(id, { venue: form.venue });
      window.location.reload();
    } catch (err) { setError(err.response?.data?.error || 'Update failed'); }
  };

  if (loading) {
    return (
      <div>
        <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-calendar"></i> Schedule Match</h1></div>
        <div className="card">
          <div className="card-body">
            <div className="loading" style={{ height: '300px' }}>
              <div className="spinner"></div>
              <p>Loading match...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!match) {
    return (
      <div>
        <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-calendar"></i> Schedule Match</h1></div>
        <div className="card">
          <div className="card-body">
            <div className="empty-state"><i className="fa-solid fa-exclamation-circle"></i><h3>Match not found</h3></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title"><i className="fa-solid fa-calendar"></i> Schedule Match</h1><p className="page-sub">Match #{match.match_number}</p></div>
        <a href="/matches" className="btn btn-info btn-sm"><i className="fa-solid fa-arrow-left"></i> Back</a>
      </div>
      {message && <div className="alert alert-success"><i className="fa-solid fa-check-circle"></i> {message}</div>}
      {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
      <div className="card">
        <div className="card-body">
          <div style={{ marginBottom: '16px' }}>
            <span className="card-title"><i className="fa-solid fa-users"></i> Teams</span>
          </div>
          <div className="form-row" style={{ marginBottom: '1.5rem' }}>
            <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Team A</label><p style={{ color: '#0f172a', fontWeight: 600 }}>{match.team_a_name || '-'}</p></div>
            <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Team B</label><p style={{ color: '#0f172a', fontWeight: 600 }}>{match.team_b_name || '-'}</p></div>
          </div>
          <div style={{ marginTop: '24px', marginBottom: '16px' }}>
            <span className="card-title"><i className="fa-solid fa-calendar-days"></i> Schedule</span>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Match Date</label><input type="date" className="form-control" value={form.match_date} onChange={(e) => setForm({ ...form, match_date: e.target.value })} required /></div>
              <div className="form-group"><label className="field-label">Match Time</label><input type="time" className="form-control" value={form.match_time} onChange={(e) => setForm({ ...form, match_time: e.target.value })} required /></div>
            </div>
            <div className="form-group"><label className="field-label">Venue</label><input className="form-control" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} /></div>
            <div className="form-group"><label className="field-label">Reason</label><input className="form-control" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required /></div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: '8px' }}>{loading ? (<><i className="fa-solid fa-circle-notch fa-spin"></i> Updating...</>) : (<><i className="fa-solid fa-calendar-check"></i> Update Schedule</>)}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
