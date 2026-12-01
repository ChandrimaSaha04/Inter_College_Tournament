import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { authRegister } from '../services/api';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', mobile: '', role: 'participant', college_name: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm_password) { setError('Passwords do not match'); return; }
    if (!form.name || !form.email || !form.password) { setError('All required fields must be filled'); return; }
    setLoading(true);
    try {
      await authRegister({ name: form.name, email: form.email, mobile: form.mobile, role: form.role, college_name: form.college_name, password: form.password });
      const res = await loginApi({ email: form.email, password: form.password });
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  const loginApi = async (data) => {
    const { authLogin } = await import('../services/api');
    return authLogin(data);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-title">
            <i className="fa-solid fa-user-plus"></i> ICTMS
          </div>
          <div className="auth-subtitle">Join the Inter-College Tournament Management System</div>
        </div>
        {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="field-label">Full Name</label>
            <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="field-label">Email</label>
            <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="field-label">Mobile Number</label>
            <input className="form-control" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="field-label">Role</label>
            <select className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="participant"><i className="fa-solid fa-user"></i> Participant</option>
              <option value="college_coordinator"><i className="fa-solid fa-university"></i> College Coordinator</option>
              <option value="team_manager"><i className="fa-solid fa-users"></i> Team Manager</option>
              <option value="tournament_administrator"><i className="fa-solid fa-crown"></i> Tournament Administrator</option>
              <option value="referee"><i className="fa-solid fa-whistle"></i> Referee</option>
            </select>
          </div>
          <div className="form-group">
            <label className="field-label">College Name</label>
            <input className="form-control" value={form.college_name} onChange={(e) => setForm({ ...form, college_name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="field-label">Password</label>
            <div className="password-input">
              <input type={showPassword ? 'text' : 'password'} className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                <i className={showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'}></i>
              </button>
            </div>
          </div>
          <div className="form-group">
            <label className="field-label">Confirm Password</label>
            <div className="password-input">
              <input type={showConfirmPassword ? 'text' : 'password'} className="form-control" value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} required />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>
                <i className={showConfirmPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'}></i>
              </button>
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? (<><i className="fa-solid fa-circle-notch fa-spin"></i> Creating...</>) : (<><i className="fa-solid fa-user-plus"></i> Register Account</>)}
          </button>
        </form>
        <div className="text-center mt-2">
          Already have an account? <a href="/login" className="link-primary">Login</a>
        </div>
      </div>
    </div>
  );
}
