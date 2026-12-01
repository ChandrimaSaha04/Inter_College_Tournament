import { useState } from 'react';
import { collegeRegister } from '../services/api';

export default function CollegeRegister() {
  const [form, setForm] = useState({ name: '', code: '', address: '', official_email: '', contact_number: '' });
  const [doc, setDoc] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.code) { setError('College name and code are required'); return; }
    setLoading(true);
    try {
      await collegeRegister(form, doc);
      setMessage('College registered as Pending Verification');
      setForm({ name: '', code: '', address: '', official_email: '', contact_number: '' });
      setDoc(null);
    } catch (err) { setError(err.response?.data?.error || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><i className="fa-solid fa-university"></i> Register College</h1>
          <p className="page-sub">Register your college for verification</p>
        </div>
      </div>
      {message && <div className="alert alert-success"><i className="fa-solid fa-check-circle"></i> {message}</div>}
      {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group"><label className="field-label">College Name</label><input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="form-group"><label className="field-label">College Code</label><input className="form-control" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required /></div>
            </div>
            <div className="form-group"><label className="field-label">Address</label><input className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            <div className="form-row">
              <div className="form-group"><label className="field-label">Official Email</label><input type="email" className="form-control" value={form.official_email} onChange={(e) => setForm({ ...form, official_email: e.target.value })} /></div>
              <div className="form-group"><label className="field-label">Contact Number</label><input className="form-control" value={form.contact_number} onChange={(e) => setForm({ ...form, contact_number: e.target.value })} /></div>
            </div>
            <div className="form-group"><label className="field-label">Authorization Document</label><input type="file" onChange={(e) => setDoc(e.target.files?.[0])} /></div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>{loading ? (<><i className="fa-solid fa-circle-notch fa-spin"></i> Submitting...</>) : (<><i className="fa-solid fa-university"></i> Register College</>)}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
