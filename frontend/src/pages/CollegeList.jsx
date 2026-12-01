import { useEffect, useState } from 'react';
import { collegeList, collegeVerify } from '../services/api';

export default function CollegeList() {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    collegeList().then(res => { setColleges(res.data.colleges || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleVerify = async (id, status, reason) => {
    try {
      await collegeVerify(id, status, reason);
      setColleges(colleges.map(c => c.id === id ? { ...c, status } : c));
    } catch (err) { alert(err.response?.data?.error || 'Verification failed'); }
  };

  if (loading) return <div className="loading"><div className="spinner"></div><p>Loading colleges...</p></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><i className="fa-solid fa-university"></i> College Verification</h1>
          <p className="page-sub">Review and approve college registrations</p>
        </div>
      </div>
      <div className="card">
        <div className="card-body">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>College</th><th>Code</th><th>Email</th><th>Coordinator</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {colleges.map(c => (
                  <tr key={c.id}>
                    <td>{c.name}</td><td><span style={{ fontWeight: 600, color: '#64748b' }}>{c.code}</span></td><td>{c.official_email || '-'}</td><td>{c.coordinator_name || '-'}</td>
                    <td><span className={`badge ${c.status === 'Verified' ? 'badge-verified' : c.status === 'Rejected' ? 'badge-rejected' : 'badge-pending'}`}>{c.status}</span></td>
                    <td>
                      {c.status === 'Pending Verification' && (
                        <div className="btn-group">
                          <button className="btn btn-success btn-sm" onClick={() => handleVerify(c.id, 'Verified', '')}><i className="fa-solid fa-check"></i> Approve</button>
                          <button className="btn btn-danger btn-sm" onClick={() => { const r = prompt('Rejection reason:'); if (r) handleVerify(c.id, 'Rejected', r); }}><i className="fa-solid fa-times"></i> Reject</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {colleges.length === 0 && <tr><td colSpan={6} className="text-center" style={{ padding: '2rem', color: '#64748b' }}><i className="fa-solid fa-inbox" style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'block', color: '#cbd5e1' }}></i>No colleges found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
