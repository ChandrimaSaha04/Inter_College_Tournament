import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { playerList, playerRemove } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge from '../components/ui/StatusBadge';
import SearchInput from '../components/ui/SearchInput';
import FilterTabs from '../components/ui/FilterTabs';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Toast from '../components/ui/Toast';

export default function PlayerList() {
  const { teamId } = useParams();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [removeId, setRemoveId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    playerList(teamId).then(res => { setPlayers(res.data.players || []); setLoading(false); }).catch(() => setLoading(false));
  }, [teamId]);

  const filtered = players.filter(p => {
    const matchSearch = !search || (p.name || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleRemove = async (id) => {
    setRemoveId(id);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    try {
      await playerRemove(removeId);
      setPlayers(players.filter(p => p.id !== removeId));
      showToast('Player removed successfully', 'success');
    } catch (err) { showToast(err.response?.data?.error || 'Remove failed', 'error'); }
    setConfirmOpen(false);
    setRemoveId(null);
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="Team Players" subtitle="Manage team roster" breadcrumb="Home / Teams" />
        <div className="card">
          <div className="card-body">
            <div className="loading" style={{ height: '300px' }}>
              <div className="spinner"></div>
              <p>Loading players...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div>
        <PageHeader title="Team Players" subtitle="Manage team roster" breadcrumb="Home / Teams" />
        <div className="card">
          <div className="card-body">
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <SearchInput placeholder="Search by player name" value={search} onChange={(e) => setSearch(e.target.value)} />
              <FilterTabs tabs={[{ value: 'All', label: 'All' }, { value: 'Pending Verification', label: 'Pending Verification' }, { value: 'Approved', label: 'Approved' }, { value: 'Rejected', label: 'Rejected' }]} active={filterStatus} onChange={setFilterStatus} />
            </div>
            <EmptyState title="No players found" subtitle="No players match your search or filters." />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Team Players" subtitle="Manage team roster" breadcrumb="Home / Teams" />
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', alignItems: 'flex-start' }}>
        <a href="/players/add" className="btn btn-primary"><i className="fa-solid fa-plus"></i> Add Player</a>
        <a href="/teams" className="btn btn-info" style={{ marginLeft: '0.5rem' }}><i className="fa-solid fa-arrow-left"></i> Back</a>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'flex-start' }}>
        <SearchInput placeholder="Search by player name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <FilterTabs tabs={[{ value: 'All', label: 'All' }, { value: 'Pending Verification', label: 'Pending Verification' }, { value: 'Approved', label: 'Approved' }, { value: 'Rejected', label: 'Rejected' }]} active={filterStatus} onChange={setFilterStatus} />
      </div>
      <div className="card">
        <div className="card-body">
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Jersey #</th>
                  <th>Course</th>
                  <th>Status</th>
                  <th style={{ width: '120px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</td>
                    <td>{p.jersey_number || '-'}</td>
                    <td style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.course || '-'}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleRemove(p.id)} aria-label="Remove player"><i className="fa-solid fa-trash"></i></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <ConfirmDialog
        isOpen={confirmOpen}
        title="Remove Player"
        message="Are you sure you want to remove this player from the team?"
        onConfirm={handleConfirm}
        onCancel={() => { setConfirmOpen(false); setRemoveId(null); }}
      />
    </div>
  );
}
