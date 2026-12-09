import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { SalesKpi, SalesOrderPage } from '../api';
import { useAuth } from '../auth';
import Icon from '../components/Icon';
import { EmptyList, ListSkeleton } from '../components/ListState';
import Money from '../components/Money';
import MonthSwitcher from '../components/MonthSwitcher';
import OrderList from '../components/OrderList';
import { currentMonth, formatNumber } from '../format';
import { useSalesQuery } from '../useSalesQuery';

const stats = [
  { label: 'Khách mới', key: 'newCustomers', icon: 'customerPlus' },
  { label: 'Tổng khách', key: 'totalCustomers', icon: 'customers' },
  { label: 'Đơn hàng', key: 'orders', icon: 'orders' },
  { label: 'Chờ hoàn thành', key: 'pendingRevenue', icon: 'wallet' },
] as const;

export default function Dashboard() {
  const { user } = useAuth();
  const [month, setMonth] = useState(currentMonth);
  const { data, error, loading } = useSalesQuery<SalesKpi>(`/sales/me/kpi?${new URLSearchParams({ month })}`);
  const recent = useSalesQuery<SalesOrderPage>(`/sales/me/orders?${new URLSearchParams({ month, page: '1', limit: '5' })}`);

  return (
    <section>
      <div className="page-head dashboard-head">
        <div className="greeting">
          <h1>Xin chào <span aria-hidden="true">👋</span></h1>
          <p className="muted truncate" title={user?.email}>{user?.email}</p>
        </div>
        <MonthSwitcher value={month} onChange={setMonth} />
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-overview">
          {loading && <span className="sr-only" role="status">Đang tải tổng quan…</span>}
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          {(data || loading) && (
            <div className="dashboard-metrics" aria-hidden={loading || undefined}>
              <article className="revenue-card">
                <div className="revenue-heading">
                  <span className="icon-tile"><Icon name="wallet" /></span>
                  <h2>Doanh thu tháng</h2>
                </div>
                {data
                  ? <div className="stat-value revenue-value"><Money amount={data.revenue} /></div>
                  : <span className="skeleton skeleton-revenue" />}
                <div className="revenue-details">
                  <div className="revenue-detail">
                    <span>Đơn hoàn thành</span>
                    {data ? (
                      <>
                        <strong>{formatNumber(data.completedOrders)}/{formatNumber(data.orders)}</strong>
                        <progress aria-label="Tỷ lệ đơn hoàn thành" value={data.completedOrders} max={data.orders || 1} />
                      </>
                    ) : <span className="skeleton skeleton-count" />}
                  </div>
                  <div className="revenue-detail">
                    <span>Giá trị TB/đơn</span>
                    {data
                      ? <strong><Money amount={data.completedOrders ? data.revenue / data.completedOrders : 0} /></strong>
                      : <span className="skeleton skeleton-count" />}
                  </div>
                </div>
              </article>

              <div className="stats-grid">
                {stats.map(({ label, key, icon }) => (
                  <article className={`card stat-card stat-${key}`} key={key}>
                    <span className="icon-tile"><Icon name={icon} /></span>
                    <h2>{label}</h2>
                    {data
                      ? <div className="stat-value">
                          {key === 'pendingRevenue' ? <Money amount={data[key]} /> : formatNumber(data[key])}
                        </div>
                      : <span className="skeleton skeleton-count" />}
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="quick-actions">
            <Link className="btn btn-primary" to="/customers" state={{ addCustomer: true }}>
              <Icon name="plus" /> Thêm khách
            </Link>
            <Link className="btn btn-secondary" to="/orders">
              <Icon name="orders" /> Xem đơn hàng
            </Link>
          </div>
        </div>

        <section aria-labelledby="recent-orders-title" className="recent-orders">
          <div className="section-head">
            <h2 id="recent-orders-title">Đơn gần đây</h2>
            <Link className="section-link" to="/orders">Xem tất cả <Icon name="right" /></Link>
          </div>
          {recent.error && <div className="alert alert-error" role="alert">{recent.error}</div>}
          {recent.loading && <ListSkeleton label="Đang tải đơn gần đây…" kind="orders" />}
          {recent.data && (recent.data.data.length
            ? <OrderList orders={recent.data.data} />
            : <EmptyList icon="orders" message="Chưa có đơn hàng trong tháng này." />)}
        </section>
      </div>
    </section>
  );
}
