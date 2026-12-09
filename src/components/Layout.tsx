import { useEffect, useRef } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth';
import Icon from './Icon';

export default function Layout() {
  const { user, logout } = useAuth();
  const accountMenuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function dismissOutside(event: Event) {
      const menu = accountMenuRef.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false;
      }
    }

    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
    };
  }, []);

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <img className="brand-wordmark" src={`${import.meta.env.BASE_URL}kidoedu-wordmark.png`} width="973" height="256" alt="Kido Edu" />
          <span className="brand-label">Sale</span>
        </div>
        <nav className="nav" aria-label="Điều hướng chính">
          <NavLink to="/dashboard">
            <span className="nav-icon"><Icon name="dashboard" /></span>
            Tổng quan
          </NavLink>
          <NavLink to="/customers">
            <span className="nav-icon"><Icon name="customers" /></span>
            Khách hàng
          </NavLink>
          <NavLink to="/orders">
            <span className="nav-icon"><Icon name="orders" /></span>
            Đơn hàng
          </NavLink>
        </nav>
        <details
          ref={accountMenuRef}
          className="account-menu"
          onKeyDown={(event) => {
            if (event.key === 'Escape' && event.currentTarget.open) {
              event.currentTarget.open = false;
              event.currentTarget.querySelector('summary')?.focus();
            }
          }}
        >
          <summary className="account-avatar" aria-label="Tài khoản">
            {Array.from(user?.email?.trim() ?? '')[0]?.toLocaleUpperCase('vi') || '—'}
          </summary>
          <div className="card account-panel">
            <div className="muted small">{user?.email}</div>
            <button type="button" className="btn btn-ghost" onClick={logout}><Icon name="logout" /> Đăng xuất</button>
          </div>
        </details>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
