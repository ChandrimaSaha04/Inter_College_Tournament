import { useEffect, useState } from 'react';
import { playerList, playerVerify } from '../services/api';

export default function PlayerVerify() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    playerList('all').then(res => { setPlayers(res.data.players || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleVerify = async (id, status, remarks) => {
    try {
      await playerVerify(id, status, remarks);
      setPlayers(players.map(p => p.id === id ? { ...p, status } : p));
    } catch (err) { alert(err.response?.data?.error || 'Verification failed'); }
  };

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading players...</p></div>;

  const pending = players.filter(p => p.status === 'Pending Verification');

  return (
    <div>
      <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-user-check"></i> Player Verification</h1></div>
      <div className="card">
        <div className="card-body">
          {pending.length === 0 ? (
            <div className="empty-state"><i className="fa-solid fa-check-circle" style={{ fontSize: '2.5rem', color: '#10b981', marginBottom: '0.5rem', display: 'block' }}></i><h3>No pending players</h3></div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Name</th><th>Team ID</th><th>Jersey #</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {pending.map(p => (
                    <tr key={p.id}>
                      <td>{p.name}</td><td>{p.team_id}</td><td>{p.jersey_number || '-'}</td>
                      <td><span className="badge badge-pending">{p.status}</span></td>
                      <td><div className="btn-group"><button className="btn btn-success btn-sm" onClick={() => { const r = prompt('Remarks:'); handleVerify(p.id, 'Approved', r || ''); }}><i className="fa-solid fa-check"></i></button><button className="btn btn-danger btn-sm" onClick={() => { const r = prompt('Rejection reason:'); if (r) handleVerify(p.id, 'Rejected', r); }}><i className="fa-solid fa-times"></i></button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
