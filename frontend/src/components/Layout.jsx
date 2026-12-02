import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const roleConfig = {
  participant: {
    label: 'Participant',
    sections: {
      Overview: [
        { label: 'Dashboard', to: '/dashboard', icon: 'fa-house' },
      ],
      Management: [
        { label: 'Tournaments', to: '/tournaments', icon: 'fa-trophy' },
        { label: 'Teams', to: '/teams', icon: 'fa-users' },
      ],
      Reports: [],
    },
    pinned: [
      { label: 'Profile', to: '/profile', icon: 'fa-user' },
    ],
  },
  college_coordinator: {
    label: 'College Coordinator',
    sections: {
      Overview: [
        { label: 'Dashboard', to: '/dashboard', icon: 'fa-house' },
      ],
      Management: [
        { label: 'Register College', to: '/college-register', icon: 'fa-university' },
        { label: 'Colleges', to: '/colleges', icon: 'fa-building' },
        { label: 'Teams', to: '/teams', icon: 'fa-users' },
        { label: 'Create Team', to: '/teams/create', icon: 'fa-plus-circle' },
        { label: 'Players', to: '/players', icon: 'fa-user-graduate' },
        { label: 'Tournaments', to: '/tournaments', icon: 'fa-trophy' },
      ],
      Reports: [],
    },
    pinned: [
      { label: 'Profile', to: '/profile', icon: 'fa-user' },
    ],
  },
  team_manager: {
    label: 'Team Manager',
    sections: {
      Overview: [
        { label: 'Dashboard', to: '/dashboard', icon: 'fa-house' },
      ],
      Management: [
        { label: 'Teams', to: '/teams', icon: 'fa-users' },
        { label: 'Create Team', to: '/teams/create', icon: 'fa-plus-circle' },
        { label: 'Players', to: '/players', icon: 'fa-user-graduate' },
        { label: 'Tournaments', to: '/tournaments', icon: 'fa-trophy' },
      ],
      Reports: [],
    },
    pinned: [
      { label: 'Profile', to: '/profile', icon: 'fa-user' },
    ],
  },
  tournament_administrator: {
    label: 'Tournament Admin',
    sections: {
      Overview: [
        { label: 'Dashboard', to: '/dashboard', icon: 'fa-house' },
      ],
      Management: [
        { label: 'Tournaments', to: '/tournaments', icon: 'fa-trophy' },
        { label: 'Create Tournament', to: '/tournaments/create', icon: 'fa-plus-circle' },
        { label: 'Colleges', to: '/colleges', icon: 'fa-building' },
        { label: 'Teams', to: '/teams', icon: 'fa-users' },
        { label: 'Players', to: '/players', icon: 'fa-user-graduate' },
        { label: 'Verify Players', to: '/players/verify', icon: 'fa-user-check' },
        { label: 'Matches', to: '/matches', icon: 'fa-futbol' },
      ],
      Reports: [
        { label: 'Reports', to: '/reports', icon: 'fa-file-pdf' },
      ],
    },
    pinned: [
      { label: 'Profile', to: '/profile', icon: 'fa-user' },
    ],
  },
  referee: {
    label: 'Referee',
    sections: {
      Overview: [
        { label: 'Dashboard', to: '/dashboard', icon: 'fa-house' },
      ],
      Management: [
        { label: 'Matches', to: '/matches', icon: 'fa-futbol' },
      ],
      Reports: [],
    },
    pinned: [
      { label: 'Profile', to: '/profile', icon: 'fa-user' },
    ],
  },
};

const sectionOrder = ['Overview', 'Management', 'Reports'];

export default function Layout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) return null;
  if (!user) return null;

  const config = roleConfig[user?.role] || roleConfig.participant;

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/';
    if (to.includes(':')) {
      const base = to.split('/:')[0];
      return location.pathname === base || location.pathname.startsWith(base + '/');
    }
    return location.pathname === to;
  };

  const breadcrumb = () => {
    const paths = [
      { path: '/dashboard', label: 'Dashboard' },
      { path: '/colleges', label: 'Colleges' },
      { path: '/college-register', label: 'Register College' },
      { path: '/tournaments', label: 'Tournaments' },
      { path: '/tournaments/create', label: 'Create Tournament' },
      { path: '/teams', label: 'Teams' },
      { path: '/teams/create', label: 'Create Team' },
      { path: '/players', label: 'Players' },
      { path: '/players/add', label: 'Add Player' },
      { path: '/matches', label: 'Matches' },
      { path: '/matches/create', label: 'Create Match' },
      { path: '/reports', label: 'Reports' },
      { path: '/profile', label: 'Profile' },
    ];
    for (const p of paths) {
      if (location.pathname === p.path || (p.path.includes(':') && location.pathname.startsWith(p.path.split(':')[0] + '/'))) {
        return p.label;
      }
    }
    if (location.pathname.startsWith('/tournaments/')) return 'Tournament Details';
    if (location.pathname.startsWith('/matches/')) return 'Match Details';
    if (location.pathname.startsWith('/players/')) return 'Team Players';
    return 'Home';
  };

  return (
    <div className="app-shell">
      <nav className="topbar">
        <div className="topbar-left">
          <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle sidebar">
            <i className="fa-solid fa-bars"></i>
          </button>
          <div className="topbar-brand">
            <i className="fa-solid fa-trophy"></i> ICTMS
          </div>
          <div className="topbar-center">
            <span className="breadcrumb">{breadcrumb()}</span>
          </div>
        </div>
        <div className="topbar-right">
          <button className="bell" aria-label="Notifications">
            <i className="fa-solid fa-bell"></i>
          </button>
          <div className="profile-menu" onClick={logout} role="button" tabIndex={0} aria-label="Profile menu">
            <div className="profile-avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
            <div className="profile-info">
              <div className="profile-name">{user?.name}</div>
              <div className="profile-role">{user?.role}</div>
            </div>
          </div>
        </div>
      </nav>

      <div className="main-workspace">
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-inner">
            {sectionOrder.map((sectionName) => {
              const items = config.sections[sectionName] || [];
              if (items.length === 0) return null;
              return (
                <div key={sectionName}>
                  <div className="section-label">{sectionName}</div>
                  {items.map((item) => (
                    <a
                      key={item.to}
                      href={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={`sidebar-item ${isActive(item.to) ? 'active' : ''}`}
                    >
                      <i className={`fa-solid ${item.icon}`}></i>
                      {item.label}
                    </a>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="sidebar-footer">
            {config.pinned.map((item) => (
              <a
                key={item.to}
                href={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`sidebar-item ${isActive(item.to) ? 'active' : ''}`}
              >
                <i className={`fa-solid ${item.icon}`}></i>
                {item.label}
              </a>
            ))}
            <button className="btn-upload" onClick={logout}>
              <i className="fa-solid fa-sign-out-alt"></i> Logout
            </button>
          </div>
        </aside>

        <main className="main-content">
          <Outlet />
        </main>
      </div>

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
}
