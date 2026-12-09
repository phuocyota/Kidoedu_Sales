import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import Icon from '../components/Icon';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [login_, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || '/dashboard';
  if (user) return <Navigate to={from} replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      await login(login_.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-wrap">
        <form className="card login-card" onSubmit={submit} aria-labelledby="login-title">
          <img className="login-logo" src={`${import.meta.env.BASE_URL}favicon.png`} width="500" height="500" alt="Kido Edu" />
          <h1 id="login-title">Đăng nhập</h1>
          <p className="login-subtitle">Kênh dành cho nhân viên kinh doanh Kido Edu</p>

          <label className="field">
            <span>Email hoặc tên đăng nhập</span>
            <span className="input-icon">
              <Icon name="account" />
              <input
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={login_}
                onChange={(e) => setLogin(e.target.value)}
              />
            </span>
          </label>
          <div className="field">
            <label htmlFor="login-password">Mật khẩu</label>
            <div className="input-icon password-field">
              <Icon name="lock" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="icon-button password-toggle"
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                aria-controls="login-password"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                <Icon name={showPassword ? 'eyeOff' : 'eye'} />
              </button>
            </div>
          </div>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy && <span className="spinner" aria-hidden="true" />}
            {busy ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>
        </form>
        <footer className="login-footer">© Kido Edu</footer>
      </div>
    </main>
  );
}
