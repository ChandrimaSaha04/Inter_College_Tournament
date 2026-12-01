import { useEffect, useState } from 'react';
import { playerList, playerVerify } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Toast from '../components/ui/Toast';

export default function PlayerVerify() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmType, setConfirmType] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [remarks, setRemarksState] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    playerList('all').then(res => { setPlayers(res.data.players || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const pending = players.filter(p => p.status === 'Pending Verification');

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleVerify = async (id, status, remarks) => {
    try {
      await playerVerify(id, status, remarks);
      setPlayers(players.map(p => p.id === id ? { ...p, status } : p));
      showToast(`Player ${status.toLowerCase()} successfully`, 'success');
    } catch (err) { showToast(err.response?.data?.error || 'Verification failed', 'error'); }
    setConfirmOpen(false);
    setRemarksState('');
  };

  const openConfirm = (type, id) => {
    setConfirmType(type);
    setConfirmId(id);
    setRemarksState('');
    setConfirmOpen(true);
  };

  const handleConfirm = () => {
    if (confirmType === 'reject' && !remarks.trim()) {
      showToast('Reason for rejection is required', 'error');
      return;
    }
    handleVerify(confirmId, confirmType === 'approve' ? 'Approved' : 'Rejected', confirmType === 'reject' ? remarks : '');
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="Player Verification" subtitle="Approve or reject player registrations" breadcrumb="Home / Players" />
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

  return (
    <div>
      <PageHeader title="Player Verification" subtitle="Approve or reject player registrations" breadcrumb="Home / Players" />
      <div className="card">
        <div className="card-body">
          {pending.length === 0 ? (
            <EmptyState icon="fa-check-circle" title="No pending players" subtitle="All players have been verified." />
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Team ID</th>
                    <th>Jersey #</th>
                    <th>Status</th>
                    <th style={{ width: '160px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map(p => (
                    <tr key={p.id}>
                      <td style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</td>
                      <td>{p.team_id}</td>
                      <td>{p.jersey_number || '-'}</td>
                      <td><StatusBadge status={p.status} /></td>
                      <td>
                        <div className="btn-group">
                          <button className="btn btn-success btn-sm" onClick={() => openConfirm('approve', p.id)} aria-label="Approve player"><i className="fa-solid fa-check"></i></button>
                          <button className="btn btn-danger btn-sm" onClick={() => openConfirm('reject', p.id)} aria-label="Reject player"><i className="fa-solid fa-times"></i></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <ConfirmDialog
        isOpen={confirmOpen}
        title={confirmType === 'approve' ? 'Approve Player?' : 'Reject Player?'}
        message={confirmType === 'approve' ? 'Are you sure you want to approve this player?' : 'Please provide a reason for rejection:'}
        onConfirm={handleConfirm}
        onCancel={() => { setConfirmOpen(false); setRemarksState(''); }}
      >
        {confirmType === 'reject' && (
          <div style={{ marginTop: '16px' }}>
            <div className="field-label">Reason for rejection</div>
            <textarea
              className="form-control"
              value={remarks}
              onChange={(e) => setRemarksState(e.target.value)}
              placeholder="Enter reason..."
            />
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
