import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { authLogin } from '../services/api';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authLogin({ email: form.email, password: form.password });
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-title">
            <i className="fa-solid fa-trophy"></i> ICTMS
          </div>
          <div className="auth-subtitle">Sign in to manage your tournament activities</div>
        </div>
        {error && <div className="alert alert-error"><i className="fa-solid fa-circle-exclamation"></i> {error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="field-label">Email Address</label>
            <div className="password-input">
              <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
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
          <button className="btn btn-primary w-100" type="submit" disabled={loading}>
            {loading ? (<><i className="fa-solid fa-circle-notch fa-spin"></i> Signing in...</>) : (<><i className="fa-solid fa-sign-in-alt"></i> Login</>)}
          </button>
        </form>
        <div className="auth-divider">Or</div>
        <div className="text-center mt-2">
          Don't have an account? <a href="/register" className="link-primary">Create an account</a>
        </div>
      </div>
    </div>
  );
}
