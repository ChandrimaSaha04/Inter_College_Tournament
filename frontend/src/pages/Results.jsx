import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { tournamentResults, tournamentPointsTable } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';
import Toast from '../components/ui/Toast';

export default function Results() {
  const { id } = useParams();
  const [results, setResults] = useState([]);
  const [pointsTable, setPointsTable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('results');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      tournamentResults(id).then(r => { if (mounted) setResults(r.data.results || []); }).catch(() => {}),
      tournamentPointsTable(id).then(r => { if (mounted) setPointsTable(r.data.points_table || []); }).catch(() => {}),
    ]).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [id]);

  const showToast = (msg, type) => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const medal = (i) => {
    if (i === 0) return <span className="badge medal-gold">1</span>;
    if (i === 1) return <span className="badge medal-silver">2</span>;
    if (i === 2) return <span className="badge medal-bronze">3</span>;
    return <span style={{ color: '#64748b', fontSize: '12px' }}>{i + 1}</span>;
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="Results & Standings" subtitle="Match results and tournament standings" breadcrumb="Home / Tournaments" />
        <div className="card">
          <div className="card-body">
            <div className="loading" style={{ height: '300px' }}>
              <div className="spinner"></div>
              <p>Loading results...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Results & Standings" subtitle="Match results and tournament standings" breadcrumb="Home / Tournaments" />
      <div className="tabs">
        <button className={`tab-btn ${activeTab === 'results' ? 'active' : ''}`} onClick={() => setActiveTab('results')}>Match Results</button>
        <button className={`tab-btn ${activeTab === 'points' ? 'active' : ''}`} onClick={() => setActiveTab('points')}>Points Table</button>
      </div>

      {activeTab === 'results' && (
        <div style={{ marginTop: '1rem' }}>
          <div className="table-wrapper table-sticky">
            <table className="table">
              <thead>
                <tr>
                  <th>Match</th>
                  <th>Team A</th>
                  <th>Team B</th>
                  <th>Score</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {results.length === 0 ? (
                  <tr><td colSpan={5} className="text-center" style={{ padding: '2rem', color: '#64748b' }}>No results yet</td></tr>
                ) : (
                  results.map(m => (
                    <tr key={m.id}>
                      <td>#{m.match_number}</td>
                      <td>{m.team_a_name}</td>
                      <td>{m.team_b_name}</td>
                      <td>{m.score_team_a !== null ? `${m.score_team_a} - ${m.score_team_b}` : '-'}</td>
                      <td>{m.result || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'points' && (
        <div style={{ marginTop: '1rem' }}>
          <div className="table-wrapper table-sticky">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Team</th>
                  <th>College</th>
                  <th>P</th>
                  <th>W</th>
                  <th>D</th>
                  <th>L</th>
                  <th>Pts</th>
                </tr>
              </thead>
              <tbody>
                {pointsTable.length === 0 ? (
                  <tr><td colSpan={8} className="text-center" style={{ padding: '2rem', color: '#64748b' }}>No standings yet</td></tr>
                ) : (
                  pointsTable.map((p, i) => (
                    <tr key={p.id}>
                      <td>{medal(i)}</td>
                      <td style={{ fontWeight: 600, color: '#0f172a' }}>{p.name}</td>
                      <td>{p.college_name}</td>
                      <td>{p.matches_played || 0}</td>
                      <td>{p.wins || 0}</td>
                      <td>{p.draws || 0}</td>
                      <td>{p.losses || 0}</td>
                      <td style={{ fontWeight: 700, color: '#2563eb' }}>{p.points || 0}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
