import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { tournamentResults, tournamentPointsTable } from '../services/api';

export default function Results() {
  const { id } = useParams();
  const [results, setResults] = useState([]);
  const [pointsTable, setPointsTable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('results');

  useEffect(() => {
    Promise.all([
      tournamentResults(id).then(r => setResults(r.data.results || [])).catch(() => {}),
      tournamentPointsTable(id).then(r => setPointsTable(r.data.points_table || [])).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading...</p></div>;

  return (
    <div>
      <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-list-ol"></i> Results & Standings</h1></div>
      <div className="card">
        <div className="card-body">
          <div className="tabs">
            <button className={`tab-btn ${activeTab === 'results' ? 'active' : ''}`} onClick={() => setActiveTab('results')}>Match Results</button>
            <button className={`tab-btn ${activeTab === 'points' ? 'active' : ''}`} onClick={() => setActiveTab('points')}>Points Table</button>
          </div>
          {activeTab === 'results' && (
            <div style={{ marginTop: '1rem' }}>
              <div className="table-wrapper">
                <table className="table">
                  <thead><tr><th>Match</th><th>Team A</th><th>Team B</th><th>Score</th><th>Result</th></tr></thead>
                  <tbody>
                    {results.map(m => (
                      <tr key={m.id}>
                        <td>#{m.match_number}</td><td>{m.team_a_name}</td><td>{m.team_b_name}</td>
                        <td>{m.score_team_a !== null ? `${m.score_team_a} - ${m.score_team_b}` : '-'}</td><td>{m.result || '-'}</td>
                      </tr>
                    ))}
                    {results.length === 0 && <tr><td colSpan={5} className="text-center" style={{ padding: '2rem', color: '#64748b' }}>No results yet</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {activeTab === 'points' && (
            <div style={{ marginTop: '1rem' }}>
              <div className="table-wrapper">
                <table className="table">
                  <thead><tr><th>#</th><th>Team</th><th>College</th><th>P</th><th>W</th><th>D</th><th>L</th><th>Pts</th></tr></thead>
                  <tbody>
                    {pointsTable.map((p, i) => (
                      <tr key={p.id}>
                        <td>{i + 1}</td><td style={{ fontWeight: 600 }}>{p.name}</td><td>{p.college_name}</td>
                        <td>{p.matches_played || 0}</td><td>{p.wins || 0}</td><td>{p.draws || 0}</td><td>{p.losses || 0}</td><td style={{ fontWeight: 700, color: '#2563eb' }}>{p.points || 0}</td>
                      </tr>
                    ))}
                    {pointsTable.length === 0 && <tr><td colSpan={8} className="text-center" style={{ padding: '2rem', color: '#64748b' }}>No standings yet</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
