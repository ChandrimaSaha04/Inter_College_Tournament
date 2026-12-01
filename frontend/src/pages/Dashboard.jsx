import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardStats } from '../services/api';
import { collegeList } from '../services/api';
import { playerList } from '../services/api';
import { matchList } from '../services/api';
import { teamList } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';

const roleActions = {
  participant: [
    { title: 'View Tournaments', desc: 'Browse upcoming tournaments', icon: 'fa-trophy', to: '/tournaments' },
    { title: 'View Teams', desc: 'Check participating teams', icon: 'fa-users', to: '/teams' },
    { title: 'Results & Standings', desc: 'Match results and points table', icon: 'fa-list-ol', to: '/results' },
    { title: 'My Profile', desc: 'Manage your account settings', icon: 'fa-user', to: '/profile' },
  ],
  college_coordinator: [
    { title: 'Register College', desc: 'Register your college for verification', icon: 'fa-university', to: '/college-register' },
    { title: 'Manage Teams', desc: 'Create and manage college teams', icon: 'fa-users', to: '/teams' },
    { title: 'Manage Players', desc: 'Add and manage team players', icon: 'fa-user-graduate', to: '/players' },
    { title: 'Register for Tournament', desc: 'Register teams for tournaments', icon: 'fa-trophy', to: '/tournaments' },
  ],
  team_manager: [
    { title: 'Manage Teams', desc: 'Create and manage teams', icon: 'fa-users', to: '/teams' },
    { title: 'Manage Players', desc: 'Add and manage team players', icon: 'fa-user-graduate', to: '/players' },
    { title: 'Register for Tournament', desc: 'Register teams for tournaments', icon: 'fa-trophy', to: '/tournaments' },
    { title: 'My Profile', desc: 'Manage your account settings', icon: 'fa-user', to: '/profile' },
  ],
  tournament_administrator: [
    { title: 'Create Tournament', desc: 'Set up new tournaments', icon: 'fa-plus-circle', to: '/tournaments/create' },
    { title: 'Verify Colleges', desc: 'Approve or reject college registrations', icon: 'fa-university', to: '/colleges' },
    { title: 'Create Matches', desc: 'Set up matches and assign teams', icon: 'fa-futbol', to: '/matches' },
    { title: 'Verify Registrations', desc: 'Approve team registrations', icon: 'fa-check-circle', to: '/tournaments' },
    { title: 'Verify Players', desc: 'Approve or reject player verification', icon: 'fa-user-check', to: '/players' },
    { title: 'Generate Reports', desc: 'Create match and tournament reports', icon: 'fa-file-pdf', to: '/reports' },
  ],
  referee: [
    { title: 'Manage Matches', desc: 'Update match status and enter scores', icon: 'fa-futbol', to: '/matches' },
    { title: 'My Profile', desc: 'Manage your account settings', icon: 'fa-user', to: '/profile' },
  ],
};

const statConfig = [
  { key: 'totalColleges', label: 'Colleges', icon: 'fa-university' },
  { key: 'totalTeams', label: 'Teams', icon: 'fa-users' },
  { key: 'totalTournaments', label: 'Tournaments', icon: 'fa-trophy' },
  { key: 'totalMatches', label: 'Matches', icon: 'fa-futbol' },
  { key: 'totalUsers', label: 'Players', icon: 'fa-user-graduate' },
];

function configLabel(role) {
  const labels = { participant: 'Participant', college_coordinator: 'College Coordinator', team_manager: 'Team Manager', tournament_administrator: 'Tournament Administrator', referee: 'Referee' };
  return labels[role] || 'Participant';
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    Promise.all([
      dashboardStats().then(res => { if (mounted) setStats(res.data.stats); }).catch(() => {}),
      collegeList().then(res => { if (mounted) setColleges(res.data.colleges || []); }).catch(() => {}),
      playerList('all').then(res => { if (mounted) setPlayers(res.data.players || []); }).catch(() => {}),
      matchList().then(res => { if (mounted) setMatches(res.data.matches || []); }).catch(() => {}),
      teamList().then(res => { if (mounted) setTeams(res.data.teams || []); }).catch(() => {}),
    ]).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div>
        <PageHeader title="Dashboard" subtitle="Welcome back to your tournament hub" breadcrumb="Home / Dashboard" />
        <div className="stat-grid">
          {statConfig.map(s => (
            <div key={s.key} className="stat-card">
              <div className="stat-info">
                <div className="stat-value"><Skeleton /></div>
                <div className="stat-label"><Skeleton className="w-24" /></div>
              </div>
              <div className="stat-icon"><Skeleton className="w-10 h-10" /></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader title="Dashboard" subtitle="Welcome back to your tournament hub" breadcrumb="Home / Dashboard" />
        <div className="card">
          <div className="card-body">
            <EmptyState icon="fa-triangle-exclamation" title="Unable to load dashboard" subtitle={error} />
          </div>
        </div>
      </div>
    );
  }

  const pendingColleges = colleges.filter(c => c.status === 'Pending Verification');
  const pendingPlayers = players.filter(p => p.status === 'Pending Verification');
  const canApproveColleges = user?.role === 'tournament_administrator' || user?.role === 'college_coordinator';
  const canApprovePlayers = user?.role === 'tournament_administrator';
  const showApprovals = canApproveColleges || canApprovePlayers;

  const recentMatches = [...matches].sort((a, b) => {
    const da = new Date(a.created_at || 0).getTime();
    const db = new Date(b.created_at || 0).getTime();
    return db - da;
  }).slice(0, 5);

  const role = user?.role;
  const actions = roleActions[role] || roleActions.participant;

  const myCollegeTeams = role === 'college_coordinator'
    ? teams.filter(t => t.college_name === user?.college_name)
    : [];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle={`Welcome back, ${user?.name}`} breadcrumb="Home / Dashboard" />
      <span className="role-badge" style={{ marginLeft: 'auto' }}>{configLabel(role)}</span>

      <div className="stat-grid">
        {statConfig.map(s => {
          const value = stats ? stats[s.key] : 0;
          return (
            <div key={s.key} className="stat-card">
              <div className="stat-info">
                <div className="stat-value">{value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
              <div className="stat-icon"><i className={`fa-solid ${s.icon}`}></i></div>
            </div>
          );
        })}
      </div>

      {showApprovals && (
        <div className="card">
          <div className="card-body">
            <div className="card-head">
              <span className="card-title"><i className="fa-solid fa-circle-info"></i> Pending Approvals</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {canApproveColleges && (
                <div className="card" style={{ border: 'none', boxShadow: 'none', marginBottom: 0 }}>
                  <div className="card-body" style={{ padding: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#64748b', marginBottom: '12px' }}>Colleges</div>
                    {pendingColleges.length === 0 ? (
                      <div style={{ color: '#64748b', fontSize: '13px' }}>No pending colleges</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {pendingColleges.slice(0, 5).map(c => (
                          <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                            <span style={{ fontSize: '13px', color: '#0f172a' }}>{c.name}</span>
                            <a href="/colleges" className="btn btn-ghost btn-sm" style={{ fontSize: '12px', height: 'auto', padding: '4px 10px' }}><i className="fa-solid fa-arrow-right"></i> Review</a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {canApprovePlayers && (
                <div className="card" style={{ border: 'none', boxShadow: 'none', marginBottom: 0 }}>
                  <div className="card-body" style={{ padding: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', color: '#64748b', marginBottom: '12px' }}>Players</div>
                    {pendingPlayers.length === 0 ? (
                      <div style={{ color: '#64748b', fontSize: '13px' }}>No pending players</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {pendingPlayers.slice(0, 5).map(p => (
                          <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                            <span style={{ fontSize: '13px', color: '#0f172a' }}>{p.name}</span>
                            <a href="/players" className="btn btn-ghost btn-sm" style={{ fontSize: '12px', height: 'auto', padding: '4px 10px' }}><i className="fa-solid fa-arrow-right"></i> Review</a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {role === 'college_coordinator' && (
        <div className="card">
          <div className="card-body">
            <div className="card-head">
              <span className="card-title"><i className="fa-solid fa-university"></i> My College</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: '#64748b', fontSize: '13px' }}>College Name</span>
                <span style={{ color: '#0f172a', fontSize: '13px', fontWeight: 600 }}>{user?.college_name || '-'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0' }}>
                <span style={{ color: '#64748b', fontSize: '13px' }}>Your Teams</span>
                <span style={{ color: '#0f172a', fontSize: '13px', fontWeight: 600 }}>{myCollegeTeams.length}</span>
              </div>
              <a href="/teams" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}><i className="fa-solid fa-users"></i> Manage Teams</a>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body">
          <div className="card-head">
            <span className="card-title"><i className="fa-solid fa-clock"></i> Recent Matches</span>
          </div>
          {recentMatches.length === 0 ? (
            <EmptyState title="No matches yet" subtitle="No match data available." />
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Match</th>
                    <th>Team A</th>
                    <th>Team B</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentMatches.map(m => (
                    <tr key={m.id}>
                      <td>#{m.match_number}</td>
                      <td>{m.team_a_name || '-'}</td>
                      <td>{m.team_b_name || '-'}</td>
                      <td><StatusBadge status={m.status} /></td>
                      <td>{m.match_date || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="card-head">
            <span className="card-title"><i className="fa-solid fa-bolt"></i> Quick Actions</span>
          </div>
          <div className="action-grid">
            {actions.map((a, i) => (
              <div key={i} className="action-card" onClick={() => { window.location.href = a.to; }}>
                <div className="action-icon"><i className={`fa-solid ${a.icon}`}></i></div>
                <div className="action-title">{a.title}</div>
                <div className="action-desc">{a.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
