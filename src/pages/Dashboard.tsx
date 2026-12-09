import { useState } from 'react';
import type { SalesKpi } from '../api';
import { currentMonth, formatNumber, formatVnd } from '../format';
import { useSalesQuery } from '../useSalesQuery';

export default function Dashboard() {
  const [month, setMonth] = useState(currentMonth);
  const { data, error, loading } = useSalesQuery<SalesKpi>(`/sales/me/kpi?${new URLSearchParams({ month })}`);
  const stats = data
    ? [
        { label: 'Khách mới', value: formatNumber(data.newCustomers) },
        { label: 'Tổng khách', value: formatNumber(data.totalCustomers) },
        { label: 'Đơn hàng', value: formatNumber(data.orders) },
        { label: 'Đơn hoàn thành', value: formatNumber(data.completedOrders) },
        { label: 'Doanh thu', value: formatVnd(data.revenue), money: true },
        { label: 'Doanh thu chờ hoàn thành', value: formatVnd(data.pendingRevenue), money: true },
      ]
    : [];

  return (
    <section>
      <div className="page-head">
        <h1>Tổng quan</h1>
      </div>

      <div className="toolbar">
        <label className="field filter-field">
          <span>Tháng</span>
          <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
        </label>
      </div>

      {loading && <div className="card empty" role="status">Đang tải…</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {data && (
        <div className="stats-grid">
          {stats.map(({ label, value, money }) => (
            <article className="card" key={label}>
              <h2 className="muted">{label}</h2>
              <div className={money ? 'stat-value stat-money' : 'stat-value'}>{value}</div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
