import { useEffect, useState } from 'react';
import { teamList } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge from '../components/ui/StatusBadge';
import SearchInput from '../components/ui/SearchInput';
import FilterTabs from '../components/ui/FilterTabs';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';

export default function TeamList() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCollege, setFilterCollege] = useState('All');
  const [filterSport, setFilterSport] = useState('All');

  useEffect(() => {
    teamList().then(res => { setTeams(res.data.teams || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const colleges = [...new Set(teams.map(t => t.college_name).filter(Boolean))];
  const sports = [...new Set(teams.map(t => t.sport).filter(Boolean))];

  if (loading) {
    return (
      <div>
        <PageHeader title="Teams" subtitle="Manage college teams" breadcrumb="Home / Teams" />
        <div className="card">
          <div className="card-body">
            <div className="loading" style={{ height: '300px' }}>
              <div className="spinner"></div>
              <p>Loading teams...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filtered = teams.filter(t => {
    const matchSearch = !search ||
      (t.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (t.college_name || '').toLowerCase().includes(search.toLowerCase());
    const matchCollege = filterCollege === 'All' || t.college_name === filterCollege;
    const matchSport = filterSport === 'All' || t.sport === filterSport;
    return matchSearch && matchCollege && matchSport;
  });

  if (filtered.length === 0) {
    return (
      <div>
        <PageHeader title="Teams" subtitle="Manage college teams" breadcrumb="Home / Teams" />
        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <SearchInput placeholder="Search by team or college" value={search} onChange={(e) => setSearch(e.target.value)} />
              <FilterTabs tabs={[{ value: 'All', label: 'All' }, ...colleges.map(c => ({ value: c, label: c }))]} active={filterCollege} onChange={setFilterCollege} />
              <FilterTabs tabs={[{ value: 'All', label: 'All' }, ...sports.map(s => ({ value: s, label: s }))]} active={filterSport} onChange={setFilterSport} />
            </div>
            <EmptyState title="No teams found" subtitle="No teams match your search or filters." />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Teams" subtitle="Manage college teams" breadcrumb="Home / Teams" />
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', alignItems: 'flex-start' }}>
        <a href="/teams/create" className="btn btn-primary"><i className="fa-solid fa-plus"></i> Create Team</a>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'flex-start' }}>
        <SearchInput placeholder="Search by team or college" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <FilterTabs tabs={[{ value: 'All', label: 'All' }, ...colleges.map(c => ({ value: c, label: c }))]} active={filterCollege} onChange={setFilterCollege} />
          <FilterTabs tabs={[{ value: 'All', label: 'All' }, ...sports.map(s => ({ value: s, label: s }))]} active={filterSport} onChange={setFilterSport} />
        </div>
      </div>
      <div className="card">
        <div className="card-body">
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>College</th>
                  <th>Sport</th>
                  <th>Status</th>
                  <th style={{ width: '150px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id}>
                    <td style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.name}</td>
                    <td style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.college_name}</td>
                    <td>{t.sport || '-'}</td>
                    <td><StatusBadge status={t.status === 'Pending' ? 'Pending Verification' : t.status} /></td>
                    <td>
                      <a href={`/players/${t.id}`} className="btn btn-info btn-sm" aria-label="Manage players"><i className="fa-solid fa-user-graduate"></i> Players</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
