import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { tournamentRegister, teamList } from '../services/api';

export default function TournamentRegister() {
  const { id } = useParams();
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    teamList().then(res => { setTeams(res.data.teams || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTeam) { setError('Please select a team'); return; }
    try {
      await tournamentRegister(id, { team_id: selectedTeam });
      setMessage('Registration submitted as Pending');
      setSelectedTeam('');
    } catch (err) { setError(err.response?.data?.error || 'Registration failed'); }
  };

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading teams...</p></div>;

  return (
    <div>
      <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-plus"></i> Register Team</h1></div>
      {message && <div className="alert alert-success"><i className="fa-solid fa-check-circle"></i> {message}</div>}
      {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label className="field-label">Select Team</label><select className="form-control" value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)} required><option value="">-- Select Team --</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name} ({t.college_name})</option>)}</select></div>
            <button className="btn btn-primary" type="submit" style={{ width: '100%' }}><i className="fa-solid fa-paper-plane"></i> Register Team</button>
          </form>
        </div>
      </div>
    </div>
  );
}
