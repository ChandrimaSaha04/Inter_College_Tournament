import { useEffect, useState } from 'react';
import { matchList } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function MatchList() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const isAdmin = user?.role === 'tournament_administrator';

  useEffect(() => {
    matchList().then(res => { setMatches(res.data.matches || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading matches...</p></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title"><i className="fa-solid fa-futbol"></i> Matches</h1><p className="page-sub">Manage and track tournament matches</p></div>
        {isAdmin && <a href="/matches/create" className="btn btn-primary"><i className="fa-solid fa-plus"></i> Create Match</a>}
      </div>
      <div className="card">
        <div className="card-body">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>#</th><th>Tournament</th><th>Team A</th><th>Team B</th><th>Status</th><th>Date / Time</th><th>Venue</th><th>Action</th></tr></thead>
              <tbody>
                {matches.map(m => (
                  <tr key={m.id}>
                    <td>#{m.match_number}</td><td>{m.tournament_id}</td><td>{m.team_a_name || '-'}</td><td>{m.team_b_name || '-'}</td>
                    <td><span className={`badge ${m.status === 'Completed' ? 'badge-completed' : m.status === 'In Progress' ? 'badge-inprogress' : m.status === 'Scheduled' ? 'badge-scheduled' : 'badge-pending'}`}>{m.status}</span></td>
                    <td>{m.match_date || '-'} {m.match_time || ''}</td><td>{m.venue || '-'}</td>
                    <td className="table-action"><a href={`/matches/${m.id}`} className="btn btn-info btn-sm"><i className="fa-solid fa-eye"></i></a>{isAdmin && <a href={`/matches/${m.id}/schedule`} className="btn btn-warning btn-sm" style={{ marginLeft: '0.25rem' }}><i className="fa-solid fa-calendar"></i></a>}{user?.role === 'referee' && <a href={`/matches/${m.id}/score`} className="btn btn-success btn-sm" style={{ marginLeft: '0.25rem' }}><i className="fa-solid fa-calculator"></i></a>}</td>
                  </tr>
                ))}
                {matches.length === 0 && <tr><td colSpan={8} className="text-center" style={{ padding: '2rem', color: '#64748b' }}>No matches found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
