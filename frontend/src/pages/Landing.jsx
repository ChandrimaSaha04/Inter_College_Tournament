import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { publicDashboard } from '../services/api';

const features = [
  {
    title: 'College verification',
    desc: 'Register your college and get verified so students can represent it in tournaments.',
    icon: 'fa-shield-halved',
  },
  {
    title: 'Teams and players',
    desc: 'Create teams, add players, and manage rosters for every tournament you join.',
    icon: 'fa-users',
  },
  {
    title: 'Match scheduling',
    desc: 'Schedule matches, record scores, and publish results with real-time points tables.',
    icon: 'fa-calendar',
  },
  {
    title: 'Reports',
    desc: 'Generate tournament reports and match reports for your college records.',
    icon: 'fa-file-alt',
  },
];

const steps = [
  { title: 'Register', desc: 'Create your college account and sign up as a coordinator.' },
  { title: 'Get verified', desc: 'Wait for your college to be verified by the tournament admin.' },
  { title: 'Compete', desc: 'Register teams, join tournaments, and start scoring wins.' },
];

export default function Landing() {
  const navigate = useNavigate();
  const [data, setData] = useState({ published_results: [], upcoming_matches: [], points_table: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicDashboard()
      .then((res) => setData(res.data || { published_results: [], upcoming_matches: [], points_table: [] }))
      .catch(() => setData({ published_results: [], upcoming_matches: [], points_table: [] }))
      .finally(() => setLoading(false));
  }, []);

  const results = data.published_results || [];
  const upcoming = data.upcoming_matches || [];
  const pointsTable = data.points_table || [];

  const liveMatch = upcoming.find((m) => m.status === 'In Progress');
  const nextUpcoming = upcoming.find((m) => m.status === 'Scheduled');
  const stripMatch = liveMatch || nextUpcoming;

  const leaderboard = pointsTable.length > 0 ? (pointsTable[0].standings || []).slice(0, 3) : [];

  const statusClass = (status) => `match-status ${String(status).toLowerCase().replace(/\s+/g, '-')}`;

  if (loading) return null;

  return (
    <div className="landing">
      {/* Navbar */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-brand" onClick={() => navigate('/')}>
            <i className="fa-solid fa-trophy"></i> ICTMS
          </div>
          <div className="landing-nav-links">
            <a href="/" className="nav-link">Home</a>
            <a href="/tournaments" className="nav-link">Tournaments</a>
            <a href="/login" className="nav-link">Login</a>
          </div>
          <button className="btn btn-warning btn-lg" onClick={() => navigate('/college-register')}>
            Register college
          </button>
          <button className="landing-nav-mobile" aria-label="Toggle menu">
            <i className="fa-solid fa-bars"></i>
          </button>
        </div>
      </nav>

      {/* Live / upcoming strip */}
      {stripMatch && (
        <div className="landing-live-strip">
          <div className="landing-container">
            <span className={`live-badge ${liveMatch ? 'live' : 'upcoming'}`}>
              {liveMatch ? 'LIVE' : 'UPCOMING'}
            </span>
            <span className="live-teams">{stripMatch.team_a_name} vs {stripMatch.team_b_name}</span>
            <span className="live-tournament">{stripMatch.tournament_name}</span>
            {!liveMatch && <span className="live-time">{stripMatch.match_date} {stripMatch.match_time}</span>}
            <span className="live-sport">{stripMatch.sport}</span>
          </div>
        </div>
      )}

      {/* Hero */}
      <header className="landing-hero">
        <div className="landing-hero-inner">
          <div className="landing-hero-content">
            <h1 className="landing-hero-title">Compete. Score. Win.</h1>
            <p className="landing-hero-sub">
              The Inter-College Tournament Management System helps colleges run tournaments,
              manage teams, and track results in one place.
            </p>
            <div className="landing-hero-actions">
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/college-register')}>
                <i className="fa-solid fa-university"></i> Register your college
              </button>
              <button className="btn btn-ghost btn-lg" onClick={() => navigate('/login')}>
                <i className="fa-solid fa-sign-in-alt"></i> Login
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Features */}
      <section className="landing-section landing-features">
        <div className="landing-container">
          <div className="landing-section-head">
            <h2 className="landing-section-title">Everything you need to run a tournament</h2>
            <p className="landing-section-desc">From college verification to match reports, ICTMS covers the full lifecycle.</p>
          </div>
          <div className="landing-feature-grid">
            {features.map((f) => (
              <div key={f.title} className="landing-feature-card">
                <div className="landing-feature-icon">
                  <i className={`fa-solid ${f.icon}`}></i>
                </div>
                <h3 className="landing-feature-title">{f.title}</h3>
                <p className="landing-feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="landing-section landing-howitworks">
        <div className="landing-container">
          <div className="landing-section-head">
            <h2 className="landing-section-title">How it works</h2>
            <p className="landing-section-desc">Get your college on the leaderboard in three simple steps.</p>
          </div>
          <div className="landing-steps">
            {steps.map((s, i) => (
              <div key={s.title} className="landing-step">
                <div className="landing-step-number">{i + 1}</div>
                <div className="landing-step-content">
                  <h3 className="landing-step-title">{s.title}</h3>
                  <p className="landing-step-desc">{s.desc}</p>
                </div>
                {i < steps.length - 1 && <div className="landing-step-arrow"><i className="fa-solid fa-chevron-right"></i></div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming matches */}
      {upcoming.length > 0 && (
        <section className="landing-section landing-upcoming">
          <div className="landing-container">
            <div className="landing-section-head">
              <h2 className="landing-section-title">Upcoming Matches</h2>
              <p className="landing-section-desc">Stay tuned for the next games.</p>
            </div>
            <div className="landing-upcoming-grid">
              {upcoming.map((m) => (
                <div key={m.id} className="landing-match-card">
                  <div className="match-card-teams">
                    <span className="team-a">{m.team_a_name}</span>
                    <span className="match-vs">vs</span>
                    <span className="team-b">{m.team_b_name}</span>
                  </div>
                  <div className="match-card-meta">
                    <span className={statusClass(m.status)}>{m.status}</span>
                    <span className="match-date">{m.match_date}</span>
                    <span className="match-time">{m.match_time}</span>
                    <span className="match-tournament">{m.tournament_name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Leaderboard */}
      {leaderboard.length > 0 && (
        <section className="landing-section landing-leaderboard">
          <div className="landing-container">
            <div className="landing-section-head">
              <h2 className="landing-section-title">Leaderboard</h2>
              <p className="landing-section-desc">Top teams in {pointsTable[0].tournament.name}.</p>
            </div>
            <div className="landing-leaderboard-list">
              {leaderboard.map((team, i) => {
                const medal = i === 0 ? 'gold' : i === 1 ? 'silver' : 'bronze';
                return (
                  <div key={team.id} className="landing-leaderboard-row">
                    <div className={`leaderboard-medal medal-${medal}`}>{i + 1}</div>
                    <div className="leaderboard-team">
                      <span className="leaderboard-name">{team.name}</span>
                      <span className="leaderboard-college">{team.college_name}</span>
                    </div>
                    <div className="leaderboard-stats">
                      <span className="leaderboard-points">{team.points} pts</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div className="landing-footer-brand">
            <i className="fa-solid fa-trophy"></i> ICTMS
          </div>
          <p className="landing-footer-copy">
            Inter-College Tournament Management System. Built for colleges, by organizers.
          </p>
          <div className="landing-footer-links">
            <a href="/login">Login</a>
            <a href="/college-register">Register college</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
