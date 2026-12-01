import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tournamentGet, tournamentRegistrations, tournamentRegister, tournamentRulesGet, tournamentResults, tournamentPointsTable } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function TournamentDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [tournament, setTournament] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [rules, setRules] = useState(null);
  const [results, setResults] = useState([]);
  const [pointsTable, setPointsTable] = useState([]);
  const [activeTab, setActiveTab] = useState('details');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      tournamentGet(id).then(r => setTournament(r.data.tournament)),
      tournamentRegistrations(id).then(r => setRegistrations(r.data.registrations || [])).catch(() => {}),
      tournamentRulesGet(id).then(r => setRules(r.data.rules)).catch(() => {}),
      tournamentResults(id).then(r => setResults(r.data.results || [])).catch(() => {}),
      tournamentPointsTable(id).then(r => setPointsTable(r.data.points_table || [])).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [id]);

  const isAdmin = user?.role === 'tournament_administrator';
  const isCoord = user?.role === 'college_coordinator' || user?.role === 'team_manager';

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading tournament...</p></div>;
  if (!tournament) return <div className="empty-state"><i className="fa-solid fa-exclamation-circle"></i><h3>Tournament not found</h3></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{tournament.name}</h1>
          <p className="page-sub">{tournament.sport} &bull; {tournament.format}</p>
        </div>
        <div className="btn-group">
          <a href="/tournaments" className="btn btn-info btn-sm"><i className="fa-solid fa-arrow-left"></i> Back</a>
          {isAdmin && <a href={`/tournaments/${id}/matches`} className="btn btn-primary btn-sm"><i className="fa-solid fa-futbol"></i> Manage Matches</a>}
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="tabs">
            <button className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`} onClick={() => setActiveTab('details')}>Details</button>
            <button className={`tab-btn ${activeTab === 'registrations' ? 'active' : ''}`} onClick={() => setActiveTab('registrations')}>Registrations</button>
            <button className={`tab-btn ${activeTab === 'rules' ? 'active' : ''}`} onClick={() => setActiveTab('rules')}>Rules</button>
            <button className={`tab-btn ${activeTab === 'results' ? 'active' : ''}`} onClick={() => setActiveTab('results')}>Results</button>
            <button className={`tab-btn ${activeTab === 'points' ? 'active' : ''}`} onClick={() => setActiveTab('points')}>Points Table</button>
          </div>

          {activeTab === 'details' && (
            <div style={{ marginTop: '1rem' }}>
              <div className="form-row">
                <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Sport</label><p style={{ color: '#64748b' }}>{tournament.sport}</p></div>
                <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Format</label><p style={{ color: '#64748b' }}>{tournament.format || '-'}</p></div>
                <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Dates</label><p style={{ color: '#64748b' }}>{tournament.start_date} to {tournament.end_date}</p></div>
                <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Venue</label><p style={{ color: '#64748b' }}>{tournament.venue || '-'}</p></div>
              </div>
              <div className="form-row" style={{ marginTop: '1rem' }}>
                <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Registration Deadline</label><p style={{ color: '#64748b' }}>{tournament.registration_deadline || '-'}</p></div>
                <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Max Teams</label><p style={{ color: '#64748b' }}>{tournament.max_teams || '-'}</p></div>
                <div className="form-group" style={{ marginBottom: '0' }}><label className="field-label">Status</label><span className={`badge ${tournament.status === 'Completed' ? 'badge-completed' : 'badge-scheduled'}`}>{tournament.status}</span></div>
              </div>
              {isCoord && <button className="btn btn-success mt-2" style={{ width: '100%' }} onClick={() => { window.location.href = `/tournaments/${id}/register`; }}><i className="fa-solid fa-plus"></i> Register Team for this Tournament</button>}
            </div>
          )}

          {activeTab === 'registrations' && (
            <div style={{ marginTop: '1rem' }}>
              <div className="table-wrapper">
                <table className="table">
                  <thead><tr><th>Team</th><th>College</th><th>Status</th><th>Reg Number</th><th>Action</th></tr></thead>
                  <tbody>
                    {registrations.map(r => (
                      <tr key={r.id}>
                        <td>{r.team_name}</td><td>{r.college_name}</td>
                        <td><span className={`badge ${r.status === 'Approved' ? 'badge-approved' : r.status === 'Rejected' ? 'badge-rejected' : 'badge-pending'}`}>{r.status}</span></td>
                        <td>{r.registration_number}</td>
                        <td>{isAdmin && r.status === 'Pending' && (
                          <div className="btn-group">
                            <button className="btn btn-success btn-sm" onClick={() => { const r2 = prompt('Remarks:'); tournamentRegister(r.id, 'Approved', r2).then(() => window.location.reload()); }}><i className="fa-solid fa-check"></i></button>
                            <button className="btn btn-danger btn-sm" onClick={() => { const r2 = prompt('Rejection reason:'); if (r2) tournamentRegister(r.id, 'Rejected', r2).then(() => window.location.reload()); }}><i className="fa-solid fa-times"></i></button>
                          </div>
                        )}</td>
                      </tr>
                    ))}
                    {registrations.length === 0 && <tr><td colSpan={5} className="text-center" style={{ padding: '2rem', color: '#64748b' }}>No registrations</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'rules' && (
            <div style={{ marginTop: '1rem' }}>
              {rules ? (
                <div className="form-row">
                  <div className="form-group"><label className="field-label">Min Team Size</label><p style={{ color: '#64748b' }}>{rules.min_team_size}</p></div>
                  <div className="form-group"><label className="field-label">Max Team Size</label><p style={{ color: '#64748b' }}>{rules.max_team_size}</p></div>
                  <div className="form-group"><label className="field-label">Match Duration (min)</label><p style={{ color: '#64748b' }}>{rules.match_duration}</p></div>
                  <div className="form-group"><label className="field-label">Points Win/Draw/Loss</label><p style={{ color: '#64748b' }}>{rules.points_win} / {rules.points_draw} / {rules.points_loss}</p></div>
                  <div className="form-group"><label className="field-label">Tie Break Rules</label><p style={{ color: '#64748b' }}>{rules.tie_break_rules || '-'}</p></div>
                  <div className="form-group"><label className="field-label">Eligibility</label><p style={{ color: '#64748b' }}>{rules.eligibility_conditions || '-'}</p></div>
                </div>
              ) : <div className="empty-state"><i className="fa-solid fa-gear"></i><h3>No rules defined yet</h3></div>}
              {isAdmin && <a href={`/tournaments/${id}/rules`} className="btn btn-primary mt-2" style={{ width: 'fit-content' }}><i className="fa-solid fa-gear"></i> Edit Rules</a>}
            </div>
          )}

          {activeTab === 'results' && (
            <div style={{ marginTop: '1rem' }}>
              <div className="table-wrapper">
                <table className="table">
                  <thead><tr><th>Match</th><th>Team A</th><th>Team B</th><th>Score</th><th>Result</th></tr></thead>
                  <tbody>
                    {results.map(m => (
                      <tr key={m.id}>
                        <td>#{m.match_number}</td><td>{m.team_a_name || '-'}</td><td>{m.team_b_name || '-'}</td>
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
