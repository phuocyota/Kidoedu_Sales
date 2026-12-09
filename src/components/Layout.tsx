import { useEffect, useRef } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth';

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
          <span className="brand-mark">K</span>
          <span>Kido Edu · Sale</span>
        </div>
        <nav className="nav" aria-label="Điều hướng chính">
          <NavLink to="/dashboard">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            Tổng quan
          </NavLink>
          <NavLink to="/customers">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <circle cx="9" cy="7" r="3" />
              <path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M16 4a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v2" />
            </svg>
            Khách hàng
          </NavLink>
          <NavLink to="/orders">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="3" width="14" height="18" rx="2" />
              <path d="M9 8h6m-6 4h6m-6 4h4" />
            </svg>
            Đơn hàng
          </NavLink>
        </nav>
        <div className="account">
          <span className="muted">{user?.email}</span>
          <button className="btn btn-ghost" onClick={logout}>
            Đăng xuất
          </button>
        </div>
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
          <summary className="btn">Tài khoản</summary>
          <div className="card account-panel">
            <div className="muted small">{user?.email}</div>
            <button type="button" className="btn btn-block" onClick={logout}>Đăng xuất</button>
          </div>
        </details>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
