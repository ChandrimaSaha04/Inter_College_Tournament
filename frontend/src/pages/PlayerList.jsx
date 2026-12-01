import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { playerList, playerRemove } from '../services/api';

export default function PlayerList() {
  const { teamId } = useParams();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    playerList(teamId).then(res => { setPlayers(res.data.players || []); setLoading(false); }).catch(() => setLoading(false));
  }, [teamId]);

  const handleRemove = async (id) => {
    if (!confirm('Remove this player?')) return;
    try {
      await playerRemove(id);
      setPlayers(players.filter(p => p.id !== id));
    } catch (err) { alert(err.response?.data?.error || 'Remove failed'); }
  };

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading players...</p></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title"><i className="fa-solid fa-user-graduate"></i> Team Players</h1><p className="page-sub">Manage team roster</p></div>
        <div className="btn-group"><a href="/players/add" className="btn btn-primary"><i className="fa-solid fa-plus"></i> Add Player</a><a href="/teams" className="btn btn-info" style={{ marginLeft: '0.5rem' }}><i className="fa-solid fa-arrow-left"></i> Back</a></div>
      </div>
      <div className="card">
        <div className="card-body">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Name</th><th>Jersey #</th><th>Course</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {players.map(p => (
                  <tr key={p.id}>
                    <td>{p.name}</td><td>{p.jersey_number || '-'}</td><td>{p.course || '-'}</td>
                    <td><span className={`badge ${p.status === 'Approved' ? 'badge-approved' : p.status === 'Rejected' ? 'badge-rejected' : 'badge-pending'}`}>{p.status}</span></td>
                    <td><button className="btn btn-danger btn-sm" onClick={() => handleRemove(p.id)}><i className="fa-solid fa-trash"></i></button></td>
                  </tr>
                ))}
                {players.length === 0 && <tr><td colSpan={5} className="text-center" style={{ padding: '2rem', color: '#64748b' }}>No players found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
