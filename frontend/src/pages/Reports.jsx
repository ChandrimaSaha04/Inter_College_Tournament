import { useEffect, useState } from 'react';
import { tournamentList, tournamentReportGet, matchReportGet, matchList } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';
import Toast from '../components/ui/Toast';

export default function Reports() {
  const [tournaments, setTournaments] = useState([]);
  const [selectedTournament, setSelectedTournament] = useState('');
  const [tournamentReports, setTournamentReports] = useState([]);
  const [matchReports, setMatchReports] = useState([]);
  const [selectedMatch, setSelectedMatch] = useState('');
  const [matches, setMatches] = useState([]);
  const [activeTab, setActiveTab] = useState('tournament');
  const [reportType, setReportType] = useState('participation');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState(null);

  const token = localStorage.getItem('token');

  useEffect(() => {
    let mounted = true;
    Promise.all([
      tournamentList().then(res => { if (mounted) setTournaments(res.data.tournaments || []); }).catch(() => {}),
      matchList().then(res => { if (mounted) setMatches(res.data.matches || []); }).catch(() => {}),
    ]).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const showToast = (msg, type) => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadTournamentReports = async () => {
    if (!selectedTournament) return;
    try {
      const res = await tournamentReportGet(selectedTournament);
      setTournamentReports(res.data.reports || []);
    } catch (err) { showToast('Failed to load reports', 'error'); }
  };

  const loadMatchReports = async () => {
    if (!selectedMatch) return;
    try {
      const res = await matchReportGet(selectedMatch);
      setMatchReports(res.data.report ? [res.data.report] : []);
    } catch (err) { showToast('Failed to load reports', 'error'); }
  };

  const handleGenerateTournamentReport = async (e) => {
    e.preventDefault();
    if (!selectedTournament) { showToast('Please select a tournament', 'error'); return; }
    if (!reportType) { showToast('Please select a report type', 'error'); return; }
    const content = prompt('Report content/description:');
    if (!content) return;
    try {
      await fetch(`/api/tournaments/${selectedTournament}/report`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ report_type: reportType, content })
      });
      showToast('Report generated successfully', 'success');
      loadTournamentReports();
    } catch (err) { showToast('Failed to generate report', 'error'); }
  };

  const handleGenerateMatchReport = async (e) => {
    e.preventDefault();
    if (!selectedMatch) { showToast('Please select a match', 'error'); return; }
    const summary = prompt('Match summary:');
    if (!summary) return;
    const events = prompt('Key events:');
    const disciplinary = prompt('Disciplinary remarks:');
    try {
      await fetch(`/api/matches/${selectedMatch}/report`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ summary, events, disciplinary_remarks: disciplinary })
      });
      showToast('Match report generated successfully', 'success');
      loadMatchReports();
    } catch (err) { showToast('Failed to generate report', 'error'); }
  };

  const downloadReport = (url, filename) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="Reports" subtitle="Generate and view tournament reports" breadcrumb="Home / Reports" />
        <div className="card">
          <div className="card-body">
            <div className="loading" style={{ height: '300px' }}>
              <div className="spinner"></div>
              <p>Loading reports...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const completedMatches = matches.filter(m => m.status === 'Completed');

  return (
    <div>
      <PageHeader title="Reports" subtitle="Generate and view tournament reports" breadcrumb="Home / Reports" />
      <div className="tabs">
        <button className={`tab-btn ${activeTab === 'tournament' ? 'active' : ''}`} onClick={() => setActiveTab('tournament')}>Tournament Reports</button>
        <button className={`tab-btn ${activeTab === 'match' ? 'active' : ''}`} onClick={() => setActiveTab('match')}>Match Reports</button>
      </div>

      {activeTab === 'tournament' && (
        <div style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ marginBottom: 0, minWidth: '200px' }}>
              <label className="field-label">Report Type</label>
              <select className="form-control" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option value="participation">Participation</option>
                <option value="results">Results</option>
                <option value="standings">Standings</option>
                <option value="complete">Complete</option>
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0, minWidth: '280px' }}>
              <label className="field-label">Tournament</label>
              <select className="form-control" value={selectedTournament} onChange={(e) => setSelectedTournament(e.target.value)}>
                <option value="">-- Select Tournament --</option>{tournaments.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" onClick={loadTournamentReports}><i className="fa-solid fa-search"></i> Load Reports</button>
            <button className="btn btn-success" onClick={handleGenerateTournamentReport} style={{ marginLeft: '8px' }}><i className="fa-solid fa-plus"></i> Generate New Report</button>
          </div>
          {message && <div className="alert alert-success"><i className="fa-solid fa-check-circle"></i> {message}</div>}
          <div className="table-wrapper table-sticky">
            <table className="table">
              <thead><tr><th>Type</th><th>Generated By</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {tournamentReports.length === 0 ? (
                  <tr><td colSpan={4} className="text-center" style={{ padding: '2rem', color: '#64748b' }}>No reports yet</td></tr>
                ) : (
                  tournamentReports.map(r => (
                    <tr key={r.id}>
                      <td>{r.report_type}</td>
                      <td>{r.generated_by_name || '-'}</td>
                      <td>{r.generated_at}</td>
                      <td>
                        <div className="btn-group">
                          <button className="btn btn-info btn-sm" onClick={() => window.open(`/api/tournaments/${selectedTournament}/report/${r.id}`, '_blank')} aria-label="View report"><i className="fa-solid fa-eye"></i> View</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => downloadReport(`/api/tournaments/${selectedTournament}/report/${r.id}`, `report-${r.id}.pdf`)} aria-label="Download report"><i className="fa-solid fa-download"></i> Download</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => window.print()} aria-label="Print report"><i className="fa-solid fa-print"></i> Print</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'match' && (
        <div style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ marginBottom: 0, minWidth: '280px' }}>
              <label className="field-label">Match</label>
              <select className="form-control" value={selectedMatch} onChange={(e) => setSelectedMatch(e.target.value)}>
                <option value="">-- Select Match --</option>{completedMatches.map(m => <option key={m.id} value={m.id}>#{m.match_number} - {m.team_a_name} vs {m.team_b_name}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" onClick={loadMatchReports}><i className="fa-solid fa-search"></i> Load Reports</button>
            <button className="btn btn-success" onClick={handleGenerateMatchReport} style={{ marginLeft: '8px' }}><i className="fa-solid fa-plus"></i> Generate Match Report</button>
          </div>
          {message && <div className="alert alert-success"><i className="fa-solid fa-check-circle"></i> {message}</div>}
          <div className="table-wrapper table-sticky">
            <table className="table">
              <thead><tr><th>Summary</th><th>Events</th><th>Disciplinary</th><th>Generated By</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {matchReports.length === 0 ? (
                  <tr><td colSpan={6} className="text-center" style={{ padding: '2rem', color: '#64748b' }}>No reports yet</td></tr>
                ) : (
                  matchReports.map(r => (
                    <tr key={r.id}>
                      <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.summary || '-'}</td>
                      <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.events || '-'}</td>
                      <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.disciplinary_remarks || '-'}</td>
                      <td>{r.generated_by_name || '-'}</td>
                      <td>{r.generated_at}</td>
                      <td>
                        <div className="btn-group">
                          <button className="btn btn-info btn-sm" onClick={() => window.open(`/api/matches/${selectedMatch}/report/${r.id}`, '_blank')} aria-label="View report"><i className="fa-solid fa-eye"></i> View</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => downloadReport(`/api/matches/${selectedMatch}/report/${r.id}/download`, `match-report-${r.id}.pdf`)} aria-label="Download report"><i className="fa-solid fa-download"></i> Download</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => window.print()} aria-label="Print report"><i className="fa-solid fa-print"></i> Print</button>
                        </div>
                      </td>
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
