import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { tournamentRegister, teamList, tournamentGet } from '../services/api';
import ConfirmDialog from '../components/ui/ConfirmDialog';

export default function TournamentRegister() {
  const { id } = useParams();
  const [tournament, setTournament] = useState(null);
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      tournamentGet(id).then(r => { if (mounted) setTournament(r.data.tournament); }).catch(() => {}),
      teamList().then(res => { if (mounted) setTeams(res.data.teams || []); setLoading(false); }).catch(() => setLoading(false)),
    ]);
    return () => { mounted = false; };
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTeam) { setError('Please select a team'); return; }
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    try {
      await tournamentRegister(id, { team_id: selectedTeam });
      setMessage('Registration submitted as Pending');
      setSelectedTeam('');
      setError('');
    } catch (err) { setError(err.response?.data?.error || 'Registration failed'); setMessage(''); }
    setConfirmOpen(false);
  };

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading teams...</p></div>;

  return (
    <div>
      <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-plus"></i> Register Team</h1></div>
      {message && <div className="alert alert-success"><i className="fa-solid fa-check-circle"></i> {message}</div>}
      {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
      <div className="card">
        <div className="card-body">
          {tournament && (
            <div style={{ marginBottom: '20px', padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#64748b', marginBottom: '8px' }}>Tournament Summary</div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>{tournament.name}</div>
              <div style={{ color: '#475569', fontSize: '13px', marginTop: '4px' }}>{tournament.sport} • {tournament.format} • {tournament.start_date} to {tournament.end_date}</div>
              {tournament.venue && <div style={{ color: '#64748b', fontSize: '12px', marginTop: '2px' }}>Venue: {tournament.venue}</div>}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label className="field-label">Select Team</label><select className="form-control" value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)} required><option value="">-- Select Team --</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name} ({t.college_name})</option>)}</select></div>
            <button className="btn btn-primary" type="submit" style={{ width: '100%', marginTop: '8px' }}><i className="fa-solid fa-paper-plane"></i> Register Team</button>
          </form>
        </div>
      </div>
      <ConfirmDialog
        isOpen={confirmOpen}
        title="Confirm Registration"
        message={`Register team "${selectedTeam ? teams.find(t => t.id === selectedTeam)?.name : ''}" for "${tournament?.name}"?`}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
