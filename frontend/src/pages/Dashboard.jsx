import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardStats } from '../services/api';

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

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardStats().then(res => { setStats(res.data.stats); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const actions = roleActions[user?.role] || roleActions.participant;
  const statIcons = { totalUsers: 'fa-users', totalColleges: 'fa-university', totalTournaments: 'fa-trophy', totalTeams: 'fa-users', totalMatches: 'fa-futbol' };
  const statLabels = { totalUsers: 'Total Users', totalColleges: 'Colleges', totalTournaments: 'Tournaments', totalTeams: 'Teams', totalMatches: 'Matches' };

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading dashboard...</p></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><i className="fa-solid fa-house-chimney"></i> Dashboard</h1>
          <p className="page-sub">Welcome back, {user?.name}</p>
        </div>
        <span className="role-badge">{configLabel(user?.role)}</span>
      </div>

      {stats && (
        <div className="stat-grid">
          {Object.entries(stats).map(([key, value]) => (
            <div key={key} className="stat-card">
              <div className="stat-info">
                <div className="stat-value">{value}</div>
                <div className="stat-label">{statLabels[key]}</div>
              </div>
              <div className="stat-icon"><i className={`fa-solid ${statIcons[key]}`}></i></div>
            </div>
          ))}
        </div>
      )}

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

function configLabel(role) {
  const labels = { participant: 'Participant', college_coordinator: 'College Coordinator', team_manager: 'Team Manager', tournament_administrator: 'Tournament Administrator', referee: 'Referee' };
  return labels[role] || 'Participant';
}
