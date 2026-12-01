import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { tournamentRules } from '../services/api';

export default function TournamentRules() {
  const { id } = useParams();
  const [rules, setRules] = useState({ min_team_size: '', max_team_size: '', eligibility_conditions: '', match_duration: '', points_win: '3', points_draw: '1', points_loss: '0', tie_break_rules: '' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/tournaments/${id}/rules`).then(r => r.json()).then(d => { if (d.rules) setRules(d.rules); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await tournamentRules(id, rules);
      setMessage('Rules saved successfully');
      setError('');
    } catch (err) { setError(err.response?.data?.error || 'Save failed'); setMessage(''); }
  };

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading...</p></div>;

  return (
    <div>
      <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-gear"></i> Tournament Rules</h1></div>
      {message && <div className="alert alert-success"><i className="fa-solid fa-check-circle"></i> {message}</div>}
      {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <span className="card-title"><i className="fa-solid fa-users"></i> Team Configuration</span>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Min Team Size</label><input type="number" className="form-control" value={rules.min_team_size} onChange={(e) => setRules({ ...rules, min_team_size: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Max Team Size</label><input type="number" className="form-control" value={rules.max_team_size} onChange={(e) => setRules({ ...rules, max_team_size: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Match Duration (minutes)</label><input type="number" className="form-control" value={rules.match_duration} onChange={(e) => setRules({ ...rules, match_duration: e.target.value })} /></div>
            </div>
            <div style={{ marginTop: '24px', marginBottom: '16px' }}>
              <span className="card-title"><i className="fa-solid fa-calculator"></i> Scoring</span>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Points for Win</label><input type="number" className="form-control" value={rules.points_win} onChange={(e) => setRules({ ...rules, points_win: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Points for Draw</label><input type="number" className="form-control" value={rules.points_draw} onChange={(e) => setRules({ ...rules, points_draw: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Points for Loss</label><input type="number" className="form-control" value={rules.points_loss} onChange={(e) => setRules({ ...rules, points_loss: e.target.value })} /></div>
            </div>
            <div style={{ marginTop: '24px', marginBottom: '16px' }}>
              <span className="card-title"><i className="fa-solid fa-file-contract"></i> Conditions</span>
            </div>
            <div className="form-group"><label className="field-label">Eligibility Conditions</label><textarea className="form-control" value={rules.eligibility_conditions} onChange={(e) => setRules({ ...rules, eligibility_conditions: e.target.value })} /></div>
            <div className="form-group"><label className="field-label">Tie Break Rules</label><textarea className="form-control" value={rules.tie_break_rules} onChange={(e) => setRules({ ...rules, tie_break_rules: e.target.value })} /></div>
            <button className="btn btn-primary" type="submit" style={{ width: '100%', marginTop: '8px' }}><i className="fa-solid fa-save"></i> Save Rules</button>
          </form>
        </div>
      </div>
    </div>
  );
}
