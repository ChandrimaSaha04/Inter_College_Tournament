import { useEffect, useState } from 'react';
import { matchList } from '../services/api';
import { tournamentList } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge from '../components/ui/StatusBadge';
import SearchInput from '../components/ui/SearchInput';
import FilterTabs from '../components/ui/FilterTabs';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';

export default function MatchList() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterTournament, setFilterTournament] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const isAdmin = user?.role === 'tournament_administrator';
  const isReferee = user?.role === 'referee';

  const statusMap = {
    Scheduled: 'Scheduled',
    'In Progress': 'In Progress',
    Completed: 'Completed',
    Postponed: 'Postponed',
    Cancelled: 'Cancelled',
  };

  useEffect(() => {
    let mounted = true;
    Promise.all([
      matchList().then(res => { if (mounted) setMatches(res.data.matches || []); setLoading(false); }).catch(() => setLoading(false)),
      tournamentList().then(res => { if (mounted) setTournaments(res.data.tournaments || []); }).catch(() => {}),
    ]);
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div>
        <PageHeader title="Matches" subtitle="Manage and track tournament matches" breadcrumb="Home / Matches" />
        <div className="card">
          <div className="card-body">
            <div className="loading" style={{ height: '300px' }}>
              <div className="spinner"></div>
              <p>Loading matches...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filtered = matches.filter(m => {
    const matchSearch = !search ||
      (m.team_a_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (m.team_b_name || '').toLowerCase().includes(search.toLowerCase());
    const matchTournament = filterTournament === 'All' || String(m.tournament_id) === filterTournament;
    const matchStatus = filterStatus === 'All' || m.status === filterStatus;
    return matchSearch && matchTournament && matchStatus;
  });

  const groupByDate = (arr) => {
    const groups = {};
    arr.forEach(m => {
      const key = m.match_date || 'No Date';
      if (!groups[key]) groups[key] = [];
      groups[key].push(m);
    });
    return Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0]));
  };

  const grouped = groupByDate(filtered);

  if (filtered.length === 0) {
    return (
      <div>
        <PageHeader title="Matches" subtitle="Manage and track tournament matches" breadcrumb="Home / Matches" />
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
          <SearchInput placeholder="Search by team name" value={search} onChange={(e) => setSearch(e.target.value)} />
          <FilterTabs tabs={[{ value: 'All', label: 'All' }, ...tournaments.map(t => ({ value: String(t.id), label: t.name }))]} active={filterTournament} onChange={setFilterTournament} />
          <FilterTabs tabs={[{ value: 'All', label: 'All' }, { value: 'Scheduled', label: 'Scheduled' }, { value: 'In Progress', label: 'In Progress' }, { value: 'Completed', label: 'Completed' }, { value: 'Postponed', label: 'Postponed' }, { value: 'Cancelled', label: 'Cancelled' }]} active={filterStatus} onChange={setFilterStatus} />
        </div>
        <EmptyState title="No matches scheduled yet" subtitle="No matches match your search or filters." />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Matches" subtitle="Manage and track tournament matches" breadcrumb="Home / Matches" />
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', alignItems: 'flex-start' }}>
        {isAdmin && <a href="/matches/create" className="btn btn-primary"><i className="fa-solid fa-plus"></i> Create Match</a>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'flex-start' }}>
        <SearchInput placeholder="Search by team name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <FilterTabs tabs={[{ value: 'All', label: 'All' }, ...tournaments.map(t => ({ value: String(t.id), label: t.name }))]} active={filterTournament} onChange={setFilterTournament} />
          <FilterTabs tabs={[{ value: 'All', label: 'All' }, { value: 'Scheduled', label: 'Scheduled' }, { value: 'In Progress', label: 'In Progress' }, { value: 'Completed', label: 'Completed' }, { value: 'Postponed', label: 'Postponed' }, { value: 'Cancelled', label: 'Cancelled' }]} active={filterStatus} onChange={setFilterStatus} />
        </div>
      </div>
      <div className="card">
        <div className="card-body">
          {grouped.map(([date, dateMatches]) => (
            <div key={date} style={{ marginBottom: '24px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>{date}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {dateMatches.map(m => {
                  const badgeClass = m.status === 'Completed' ? 'badge-completed' : m.status === 'In Progress' ? 'badge-inprogress' : m.status === 'Postponed' ? 'badge-postponed' : m.status === 'Cancelled' ? 'badge-cancelled' : 'badge-scheduled';
                  const liveTag = m.status === 'In Progress' ? <span style={{ fontSize: '10px', fontWeight: 700, color: '#f97316', textTransform: 'uppercase', marginLeft: '6px' }}>LIVE</span> : null;
                  return (
                    <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#fff' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '220px' }}>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{m.team_a_name || 'TBD'} vs {m.team_b_name || 'TBD'}</div>
                        <div style={{ color: '#475569', fontSize: '13px' }}>{m.match_time || '--:--'} • {m.venue || 'TBD'}</div>
                        {m.round_stage && <div style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{m.round_stage}</div>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span className={`badge ${badgeClass}`}>{m.status}{liveTag}</span>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <a href={`/matches/${m.id}`} className="btn btn-info btn-sm" aria-label="View match"><i className="fa-solid fa-eye"></i></a>
                          {isAdmin && <a href={`/matches/${m.id}/schedule`} className="btn btn-warning btn-sm" aria-label="Schedule match"><i className="fa-solid fa-calendar"></i></a>}
                          {isReferee && <a href={`/matches/${m.id}/score`} className="btn btn-success btn-sm" aria-label="Enter score"><i className="fa-solid fa-calculator"></i></a>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
