import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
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
        <Link className="brand" to="/dashboard" aria-label="Kido Edu – Kênh bán hàng">
          <img className="brand-icon" src={`${import.meta.env.BASE_URL}favicon.png`} width="40" height="40" alt="" />
          <span>
            <span className="brand-name">KIDO EDU</span>
            <span className="brand-caption">Kênh bán hàng</span>
          </span>
        </Link>
        <nav className="nav" aria-label="Điều hướng chính">
          <NavLink to="/dashboard">
            <span className="nav-icon"><Icon name="dashboard" /></span>
            Tổng quan
          </NavLink>
          <NavLink to="/customers">
            <span className="nav-icon"><Icon name="customers" /></span>
            Khách hàng
          </NavLink>
          <NavLink to="/products">
            <span className="nav-icon"><Icon name="products" /></span>
            Sản phẩm
          </NavLink>
          <NavLink to="/orders">
            <span className="nav-icon"><Icon name="orders" /></span>
            Đơn hàng
          </NavLink>
          <NavLink className="nav-guide" to="/huong-dan">
            <span className="nav-icon"><Icon name="guide" /></span>
            Hướng dẫn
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
            <NavLink className="btn btn-ghost" to="/huong-dan" onClick={() => {
              const menu = accountMenuRef.current;
              if (menu) {
                menu.open = false;
                menu.querySelector('summary')?.focus();
              }
            }}>
              <Icon name="guide" /> Hướng dẫn
            </NavLink>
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
