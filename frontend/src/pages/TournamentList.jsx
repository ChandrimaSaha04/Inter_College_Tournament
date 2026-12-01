import { useEffect, useState } from 'react';
import { tournamentList } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge from '../components/ui/StatusBadge';
import SearchInput from '../components/ui/SearchInput';
import FilterTabs from '../components/ui/FilterTabs';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';

export default function TournamentList() {
  const { user } = useAuth();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSport, setFilterSport] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const isAdmin = user?.role === 'tournament_administrator';

  useEffect(() => {
    tournamentList().then(res => { setTournaments(res.data.tournaments || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const sports = [...new Set(tournaments.map(t => t.sport).filter(Boolean))];

  if (loading) {
    return (
      <div>
        <PageHeader title="Tournaments" subtitle="Browse and manage inter-college tournaments" breadcrumb="Home / Tournaments" />
        <div className="card">
          <div className="card-body">
            <div className="loading" style={{ height: '300px' }}>
              <div className="spinner"></div>
              <p>Loading tournaments...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const statusLabel = (t) => {
    const now = new Date();
    const start = t.start_date ? new Date(t.start_date) : null;
    const end = t.end_date ? new Date(t.end_date) : null;
    if (t.status === 'Scheduled' && start && now < start) return 'Upcoming';
    if (t.status === 'In Progress' || (start && end && now >= start && now <= end)) return 'Live';
    if (t.status === 'Completed' || (end && now > end)) return 'Completed';
    return t.status;
  };

  const filtered = tournaments.filter(t => {
    const matchSearch = !search ||
      (t.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (t.sport || '').toLowerCase().includes(search.toLowerCase());
    const matchSport = filterSport === 'All' || t.sport === filterSport;
    const label = statusLabel(t);
    const matchStatus = filterStatus === 'All' || label === filterStatus;
    return matchSearch && matchSport && matchStatus;
  });

  if (filtered.length === 0) {
    return (
      <div>
        <PageHeader title="Tournaments" subtitle="Browse and manage inter-college tournaments" breadcrumb="Home / Tournaments" />
        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <SearchInput placeholder="Search by name or sport" value={search} onChange={(e) => setSearch(e.target.value)} />
              <FilterTabs tabs={[{ value: 'All', label: 'All' }, ...sports.map(s => ({ value: s, label: s }))]} active={filterSport} onChange={setFilterSport} />
              <FilterTabs tabs={[{ value: 'All', label: 'All' }, { value: 'Upcoming', label: 'Upcoming' }, { value: 'Live', label: 'Live' }, { value: 'Completed', label: 'Completed' }]} active={filterStatus} onChange={setFilterStatus} />
            </div>
            <EmptyState title="No tournaments found" subtitle="No tournaments match your search or filters." />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Tournaments" subtitle="Browse and manage inter-college tournaments" breadcrumb="Home / Tournaments" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'flex-start', marginBottom: '16px' }}>
        <SearchInput placeholder="Search by name or sport" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <FilterTabs tabs={[{ value: 'All', label: 'All' }, ...sports.map(s => ({ value: s, label: s }))]} active={filterSport} onChange={setFilterSport} />
          <FilterTabs tabs={[{ value: 'All', label: 'All' }, { value: 'Upcoming', label: 'Upcoming' }, { value: 'Live', label: 'Live' }, { value: 'Completed', label: 'Completed' }]} active={filterStatus} onChange={setFilterStatus} />
        </div>
      </div>
      <div className="card">
        <div className="card-body">
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Tournament</th>
                  <th>Sport</th>
                  <th>Dates</th>
                  <th>Venue</th>
                  <th>Status</th>
                  <th style={{ width: '150px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => {
                  const label = statusLabel(t);
                  return (
                    <tr key={t.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>{t.name}</div>
                        <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{t.format || 'League'}</div>
                      </td>
                      <td>{t.sport || '-'}</td>
                      <td>{t.start_date} to {t.end_date}</td>
                      <td>{t.venue || '-'}</td>
                      <td><StatusBadge status={label} /></td>
                      <td>
                        <a href={`/tournaments/${t.id}`} className="btn btn-info btn-sm" aria-label="View tournament"><i className="fa-solid fa-eye"></i></a>
                        {isAdmin && <a href={`/tournaments/${t.id}/rules`} className="btn btn-warning btn-sm" style={{ marginLeft: '0.25rem' }} aria-label="Edit rules"><i className="fa-solid fa-gear"></i></a>}
                        {!isAdmin && <button className="btn btn-success btn-sm" style={{ marginLeft: '0.25rem' }} onClick={() => { window.location.href = `/tournaments/${t.id}/register`; }} aria-label="Register team"><i className="fa-solid fa-plus"></i></button>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
