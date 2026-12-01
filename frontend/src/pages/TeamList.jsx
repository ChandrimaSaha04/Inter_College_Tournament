import { useEffect, useState } from 'react';
import { teamList } from '../services/api';

export default function TeamList() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    teamList().then(res => { setTeams(res.data.teams || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading teams...</p></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title"><i className="fa-solid fa-users"></i> Teams</h1><p className="page-sub">Manage college teams</p></div>
        <a href="/teams/create" className="btn btn-primary"><i className="fa-solid fa-plus"></i> Create Team</a>
      </div>
      <div className="card">
        <div className="card-body">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Team</th><th>College</th><th>Sport</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {teams.map(t => (
                  <tr key={t.id}>
                    <td>{t.name}</td><td>{t.college_name}</td><td>{t.sport || '-'}</td>
                    <td><span className={`badge ${t.status === 'Approved' ? 'badge-approved' : 'badge-pending'}`}>{t.status}</span></td>
                    <td><a href={`/players/${t.id}`} className="btn btn-info btn-sm"><i className="fa-solid fa-user-graduate"></i> Players</a></td>
                  </tr>
                ))}
                {teams.length === 0 && <tr><td colSpan={5} className="text-center" style={{ padding: '2rem', color: '#64748b' }}>No teams found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
