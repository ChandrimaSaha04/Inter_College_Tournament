import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleConfig = {
  participant: {
    label: 'Participant',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: 'fa-house' },
      { label: 'Tournaments', to: '/tournaments', icon: 'fa-trophy' },
      { label: 'Teams', to: '/teams', icon: 'fa-users' },
      { label: 'Profile', to: '/profile', icon: 'fa-user' },
    ],
  },
  college_coordinator: {
    label: 'College Coordinator',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: 'fa-house' },
      { label: 'Register College', to: '/college-register', icon: 'fa-university' },
      { label: 'Colleges', to: '/colleges', icon: 'fa-building' },
      { label: 'Teams', to: '/teams', icon: 'fa-users' },
      { label: 'Players', to: '/players', icon: 'fa-user-graduate' },
      { label: 'Tournaments', to: '/tournaments', icon: 'fa-trophy' },
      { label: 'Profile', to: '/profile', icon: 'fa-user' },
    ],
  },
  team_manager: {
    label: 'Team Manager',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: 'fa-house' },
      { label: 'Teams', to: '/teams', icon: 'fa-users' },
      { label: 'Players', to: '/players', icon: 'fa-user-graduate' },
      { label: 'Tournaments', to: '/tournaments', icon: 'fa-trophy' },
      { label: 'Profile', to: '/profile', icon: 'fa-user' },
    ],
  },
  tournament_administrator: {
    label: 'Tournament Admin',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: 'fa-house' },
      { label: 'Tournaments', to: '/tournaments', icon: 'fa-trophy' },
      { label: 'Create Tournament', to: '/tournaments/create', icon: 'fa-plus-circle' },
      { label: 'Colleges', to: '/colleges', icon: 'fa-building' },
      { label: 'Teams', to: '/teams', icon: 'fa-users' },
      { label: 'Players', to: '/players', icon: 'fa-user-graduate' },
      { label: 'Matches', to: '/matches', icon: 'fa-futbol' },
      { label: 'Reports', to: '/reports', icon: 'fa-file-pdf' },
      { label: 'Profile', to: '/profile', icon: 'fa-user' },
    ],
  },
  referee: {
    label: 'Referee',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: 'fa-house' },
      { label: 'Matches', to: '/matches', icon: 'fa-futbol' },
      { label: 'Profile', to: '/profile', icon: 'fa-user' },
    ],
  },
};

export default function Layout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  if (loading) return null;
  if (!user) return null;
  const config = roleConfig[user?.role] || roleConfig.participant;

  return (
    <div className="app-shell">
      <nav className="icon-rail">
        <div className="rail-brand">
          <i className="fa-solid fa-trophy"></i>
        </div>
        <div className="rail-nav">
          {config.items.map((item) => (
            <a key={item.to} href={item.to} className="rail-btn" title={item.label}>
              <i className={`fa-solid ${item.icon}`}></i>
            </a>
          ))}
        </div>
        <div className="rail-footer">
          <div className="rail-user" title={user?.name}>
            <i className="fa-solid fa-user"></i>
          </div>
        </div>
      </nav>

      <aside className="sidebar">
        <div className="sidebar-inner">
          <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--side-text)', marginBottom: '4px' }}>
            {config.label}
          </div>
          <div className="section-label">Main</div>
          {config.items.map((item) => (
            <a key={item.to} href={item.to} className="sidebar-item">
              <i className={`fa-solid ${item.icon}`} style={{ width: 18, textAlign: 'center' }}></i>
              {item.label}
            </a>
          ))}
        </div>
        <div className="sidebar-footer">
          <button className="btn-upload" onClick={logout}>
            <i className="fa-solid fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </aside>

      <main className="main-workspace">
        <div className="main-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
