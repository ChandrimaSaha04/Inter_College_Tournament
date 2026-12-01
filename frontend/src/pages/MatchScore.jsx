import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { matchGet, matchScore, matchScoreUpdate, matchPublish } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Toast from '../components/ui/Toast';

export default function MatchScore() {
  const { id } = useParams();
  const { user } = useAuth();
  const [match, setMatch] = useState(null);
  const [form, setForm] = useState({ score_team_a: '', score_team_b: '', scorer_details: '', completion_time: '', reason: '' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    matchGet(id).then(res => { setMatch(res.data.match); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const isReferee = user?.role === 'referee';
  const isAdmin = user?.role === 'tournament_administrator';

  const showToast = (msg, type) => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const canEnter = (match.status === 'Scheduled' || match.status === 'In Progress') && (isReferee || isAdmin);

  const handleSave = async () => {
    if (form.score_team_a == null || form.score_team_b == null) { setError('Scores are required'); return; }
    try {
      if (match.score_team_a == null) {
        await matchScore(id, { score_team_a: form.score_team_a, score_team_b: form.score_team_b, scorer_details: form.scorer_details, completion_time: form.completion_time });
      } else {
        await matchScoreUpdate(id, { score_team_a: form.score_team_a, score_team_b: form.score_team_b, reason: form.reason });
      }
      showToast('Score saved successfully', 'success');
      setTimeout(() => window.location.reload(), 800);
    } catch (err) { setError(err.response?.data?.error || 'Save failed'); }
  };

  const handlePublish = async () => {
    try {
      await matchPublish(id);
      showToast('Result published successfully', 'success');
      setTimeout(() => window.location.reload(), 800);
    } catch (err) { setError(err.response?.data?.error || 'Publish failed'); }
  };

  if (loading) {
    return (
      <div>
        <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-calculator"></i> Match Score</h1></div>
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
        <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-calculator"></i> Match Score</h1></div>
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
        <div><h1 className="page-title"><i className="fa-solid fa-calculator"></i> Match Score</h1><p className="page-sub">Match #{match.match_number}</p></div>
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
            <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Team A</label><p style={{ color: '#0f172a', fontWeight: 600, fontSize: '1.1rem' }}>{match.team_a_name}</p></div>
            <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Team B</label><p style={{ color: '#0f172a', fontWeight: 600, fontSize: '1.1rem' }}>{match.team_b_name}</p></div>
            <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Status</label><span className={`badge ${match.status === 'Completed' ? 'badge-completed' : 'badge-scheduled'}`}>{match.status}</span></div>
          </div>
          {match.score_team_a != null && (
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
              <p style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}><strong>Current Score:</strong> {match.team_a_name}: {match.score_team_a} &nbsp;|&nbsp; {match.team_b_name}: {match.score_team_b}</p>
              {match.result && <p style={{ margin: '4px 0 0', color: '#475569' }}><strong>Result:</strong> {match.result}</p>}
            </div>
          )}
          {canEnter && (
            <div>
              <div style={{ marginTop: '24px', marginBottom: '16px' }}>
                <span className="card-title"><i className="fa-solid fa-calculator"></i> Enter Score</span>
              </div>
              <div className="form-row">
                <div className="form-group"><label className="field-label">Team A Score</label><input type="number" className="form-control" value={form.score_team_a} onChange={(e) => setForm({ ...form, score_team_a: e.target.value })} required /></div>
                <div className="form-group"><label className="field-label">Team B Score</label><input type="number" className="form-control" value={form.score_team_b} onChange={(e) => setForm({ ...form, score_team_b: e.target.value })} required /></div>
              </div>
              {match.score_team_a != null && (
                <div className="form-group"><label className="field-label">Correction Reason</label><input className="form-control" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
              )}
              {!match.score_team_a && (
                <div className="form-row">
                  <div className="form-group"><label className="field-label">Scorer Details</label><input className="form-control" value={form.scorer_details} onChange={(e) => setForm({ ...form, scorer_details: e.target.value })} /></div>
                  <div className="form-group"><label className="field-label">Completion Time</label><input type="datetime-local" className="form-control" value={form.completion_time} onChange={(e) => setForm({ ...form, completion_time: e.target.value })} /></div>
                </div>
              )}
              <button className="btn btn-primary" type="button" disabled={loading} style={{ width: '100%', marginBottom: '10px' }} onClick={() => { setConfirmAction('save'); setConfirmOpen(true); }}>{loading ? (<><i className="fa-solid fa-circle-notch fa-spin"></i> Saving...</>) : (match.score_team_a ? (<><i className="fa-solid fa-pen"></i> Update Score</>) : (<><i className="fa-solid fa-calculator"></i> Enter Score</>))}</button>
              {match.status === 'Completed' && match.score_team_a != null && !match.published && (isAdmin || isReferee) && (
                <button className="btn btn-success" type="button" style={{ width: '100%' }} onClick={() => { setConfirmAction('publish'); setConfirmOpen(true); }}><i className="fa-solid fa-bullhorn"></i> Publish Result</button>
              )}
            </div>
          )}
          {!canEnter && <div className="alert alert-info"><i className="fa-solid fa-info-circle"></i> You cannot enter scores for this match at this stage.</div>}
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <ConfirmDialog
        isOpen={confirmOpen}
        title={confirmAction === 'save' ? 'Confirm Score Save' : 'Confirm Publish Result'}
        message={confirmAction === 'save' ? `Save score ${form.score_team_a} - ${form.score_team_b} for Match #${match.match_number}?` : `Publish the result for Match #${match.match_number}? This cannot be undone.`}
        onConfirm={() => {
          if (confirmAction === 'save') handleSave();
          else handlePublish();
        }}
        onCancel={() => { setConfirmOpen(false); setConfirmAction(null); }}
      />
    </div>
  );
}
