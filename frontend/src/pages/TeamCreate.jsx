import { useEffect, useState } from 'react';
import { teamCreate } from '../services/api';
import { collegeList } from '../services/api';

export default function TeamCreate() {
  const [form, setForm] = useState({ name: '', college_id: '', sport: '', contact_details: '' });
  const [colleges, setColleges] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [collegesLoading, setCollegesLoading] = useState(true);

  useEffect(() => {
    collegeList().then(res => { setColleges(res.data.colleges || []); setCollegesLoading(false); }).catch(() => setCollegesLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.college_id) { setError('Team name and college are required'); return; }
    setLoading(true);
    try {
      await teamCreate(form);
      window.location.href = '/teams';
    } catch (err) { setError(err.response?.data?.error || 'Creation failed'); }
    finally { setLoading(false); }
  };

  if (collegesLoading) return <div className="loading"><div className="spinner"></div><p>Loading colleges...</p></div>;

  return (
    <div>
      <div className="page-header"><h1 className="page-title"><i className="fa-solid fa-plus"></i> Create Team</h1></div>
      {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group"><label className="field-label">Team Name</label><input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="form-group"><label className="field-label">College</label><select className="form-control" value={form.college_id} onChange={(e) => setForm({ ...form, college_id: e.target.value })} required>
              <option value="">-- Select a college --</option>
              {colleges.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code}) - {c.status}</option>)}
            </select></div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Sport</label><input className="form-control" value={form.sport} onChange={(e) => setForm({ ...form, sport: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Contact Details</label><input className="form-control" value={form.contact_details} onChange={(e) => setForm({ ...form, contact_details: e.target.value })} /></div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>{loading ? (<><i className="fa-solid fa-circle-notch fa-spin"></i> Creating...</>) : (<><i className="fa-solid fa-plus"></i> Create Team</>)}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
