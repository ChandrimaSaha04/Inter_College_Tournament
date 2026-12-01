import { useEffect, useState } from 'react';
import { tournamentList } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function TournamentList() {
  const { user } = useAuth();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tournamentList().then(res => { setTournaments(res.data.tournaments || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const isAdmin = user?.role === 'tournament_administrator';

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading tournaments...</p></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><i className="fa-solid fa-trophy"></i> Tournaments</h1>
          <p className="page-sub">Browse and manage inter-college tournaments</p>
        </div>
        {isAdmin && <a href="/tournaments/create" className="btn btn-primary"><i className="fa-solid fa-plus"></i> Create Tournament</a>}
      </div>
      <div className="card">
        <div className="card-body">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Tournament</th><th>Sport</th><th>Dates</th><th>Venue</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {tournaments.map(t => (
                  <tr key={t.id}>
                    <td><div style={{ fontWeight: 600 }}>{t.name}</div><div style={{ fontSize: '0.85rem', color: '#64748b' }}>{t.format || 'League'}</div></td>
                    <td>{t.sport}</td><td>{t.start_date} to {t.end_date}</td><td>{t.venue || '-'}</td>
                    <td><span className={`badge ${t.status === 'Completed' ? 'badge-completed' : t.status === 'Draft' ? 'badge-draft' : t.status === 'In Progress' ? 'badge-inprogress' : 'badge-scheduled'}`}>{t.status}</span></td>
                    <td><a href={`/tournaments/${t.id}`} className="btn btn-info btn-sm"><i className="fa-solid fa-eye"></i></a>{isAdmin && <a href={`/tournaments/${t.id}/rules`} className="btn btn-warning btn-sm" style={{ marginLeft: '0.25rem' }}><i className="fa-solid fa-gear"></i></a>}{!isAdmin && <button className="btn btn-success btn-sm" style={{ marginLeft: '0.25rem' }} onClick={() => { window.location.href = `/tournaments/${t.id}/register`; }}><i className="fa-solid fa-plus"></i></button>}</td>
                  </tr>
                ))}
                {tournaments.length === 0 && <tr><td colSpan={6} className="text-center" style={{ padding: '2rem', color: '#64748b' }}><i className="fa-solid fa-trophy" style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'block', color: '#cbd5e1' }}></i>No tournaments found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
