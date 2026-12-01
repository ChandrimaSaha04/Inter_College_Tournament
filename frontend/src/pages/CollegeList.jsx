import { useEffect, useState } from 'react';
import { collegeList, collegeVerify } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge from '../components/ui/StatusBadge';
import SearchInput from '../components/ui/SearchInput';
import FilterTabs from '../components/ui/FilterTabs';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Toast from '../components/ui/Toast';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';

export default function CollegeList() {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmType, setConfirmType] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [toast, setToast] = useState(null);

  const pendingCount = colleges.filter(c => c.status === 'Pending Verification').length;

  useEffect(() => {
    collegeList().then(res => { setColleges(res.data.colleges || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filteredColleges = colleges.filter(c => {
    const matchSearch = !search ||
      (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.code || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.official_email || '').toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || c.status === filter;
    return matchSearch && matchFilter;
  });

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleVerify = async (id, status, reason) => {
    try {
      await collegeVerify(id, status, reason);
      setColleges(colleges.map(c => c.id === id ? { ...c, status } : c));
      showToast(status === 'Verified' ? 'College approved successfully' : 'College rejected successfully', 'success');
    } catch (err) {
      showToast(err.response?.data?.error || 'Verification failed', 'error');
    }
    setConfirmOpen(false);
    setRejectReason('');
  };

  const openConfirm = (type, id) => {
    setConfirmType(type);
    setConfirmId(id);
    setRejectReason('');
    setConfirmOpen(true);
  };

  const handleConfirm = () => {
    if (confirmType === 'reject' && !rejectReason.trim()) {
      showToast('Reason for rejection is required', 'error');
      return;
    }
    handleVerify(confirmId, confirmType === 'approve' ? 'Verified' : 'Rejected', confirmType === 'reject' ? rejectReason : '');
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="College Verification" subtitle="Review and approve college registrations" breadcrumb="Home / Colleges" />
        <div className="card">
          <div className="card-body">
            <div className="loading" style={{ height: '300px' }}>
              <div className="spinner"></div>
              <p>Loading colleges...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (filteredColleges.length === 0) {
    return (
      <div>
        <PageHeader title="College Verification" subtitle="Review and approve college registrations" breadcrumb="Home / Colleges" />
        <div className="card">
          <div className="card-body">
            <EmptyState title="No colleges found" subtitle="No colleges match your search or filter." />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="College Verification" subtitle="Review and approve college registrations" breadcrumb="Home / Colleges" />
      <div className="card">
        <div className="card-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'flex-start' }}>
            <SearchInput placeholder="Search by name, code, email" value={search} onChange={(e) => setSearch(e.target.value)} />
            <FilterTabs
              tabs={[
                { value: 'All', label: 'All' },
                { value: 'Pending Verification', label: `Pending Verification (${pendingCount})` },
                { value: 'Verified', label: 'Verified' },
                { value: 'Rejected', label: 'Rejected' },
              ]}
              active={filter}
              onChange={setFilter}
            />
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>College</th>
                  <th>Code</th>
                  <th>Email</th>
                  <th>Coordinator</th>
                  <th>Status</th>
                  <th style={{ width: '150px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredColleges.map(c => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td><span style={{ fontWeight: 600, color: '#64748b' }}>{c.code}</span></td>
                    <td>{c.official_email || '-'}</td>
                    <td>{c.coordinator_name || '-'}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      {c.status === 'Pending Verification' && (
                        <div className="btn-group">
                          <button className="btn btn-ghost btn-sm" onClick={() => openConfirm('approve', c.id)}><i className="fa-solid fa-check"></i> Approve</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => openConfirm('reject', c.id)}><i className="fa-solid fa-times"></i> Reject</button>
                        </div>
                      )}
                      {c.status !== 'Pending Verification' && <span style={{ color: '#64748b', fontSize: '12px' }}>{c.status}</span>}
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
        title={confirmType === 'approve' ? 'Approve College?' : 'Reject College?'}
        message={confirmType === 'approve' ? 'Are you sure you want to approve this college?' : 'Please provide a reason for rejection:'}
        onConfirm={handleConfirm}
        onCancel={() => { setConfirmOpen(false); setRejectReason(''); }}
      >
        {confirmType === 'reject' && (
          <div style={{ marginTop: '16px' }}>
            <div className="field-label">Reason for rejection</div>
            <textarea
              className="form-control"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter reason..."
            />
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
