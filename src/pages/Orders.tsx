import { useState, type FormEvent } from 'react';
import type { SalesOrderPage } from '../api';
import Pagination from '../components/Pagination';
import { currentMonth, formatDateTime, formatVnd } from '../format';
import { useSalesQuery } from '../useSalesQuery';

const ORDER_STATUS: Record<string, string> = {
  Pending: 'Chờ xác nhận',
  Confirmed: 'Đã xác nhận',
  Shipping: 'Đang giao',
  Completed: 'Hoàn thành',
  Cancelled: 'Đã huỷ',
};

const PAYMENT_STATUS: Record<string, string> = {
  Pending: 'Chưa thanh toán',
  Paid: 'Đã thanh toán',
  Failed: 'Thất bại',
  Cancelled: 'Đã huỷ',
  Expired: 'Hết hạn',
};

export default function Orders() {
  const [month, setMonth] = useState(currentMonth);
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);

  const params = new URLSearchParams({ month, keyword, page: String(page), limit: '20' });
  const { data, error, loading } = useSalesQuery<SalesOrderPage>(`/sales/me/orders?${params}`);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setKeyword(String(new FormData(event.currentTarget).get('keyword') ?? '').trim());
    setPage(1);
  }

  return (
    <section>
      <div className="page-head">
        <h1>Đơn hàng</h1>
      </div>

      <form className="toolbar order-filters" onSubmit={search}>
        <label className="field filter-field">
          <span>Tháng</span>
          <input
            type="month"
            value={month}
            onChange={(event) => {
              if (!event.target.value) return;
              setMonth(event.target.value);
              setPage(1);
            }}
          />
        </label>
        <input type="search" name="keyword" aria-label="Tìm đơn hàng" placeholder="Tìm theo mã đơn, tên khách, SĐT…" />
        <button type="submit" className="btn">Tìm</button>
      </form>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {loading && <div className="card empty" role="status">Đang tải…</div>}
      {data && (
        <>
          <div className="card table-card">
            {data.data.length === 0 ? (
              <div className="empty">{keyword ? 'Không tìm thấy đơn hàng phù hợp.' : 'Chưa có đơn hàng trong tháng này.'}</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Mã đơn</th>
                    <th>Ngày đặt</th>
                    <th>Khách</th>
                    <th>SĐT</th>
                    <th className="num">Tổng tiền</th>
                    <th>Trạng thái</th>
                    <th>Thanh toán</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((order) => (
                    <tr key={order.id}>
                      <td className="strong">{order.code}</td>
                      <td className="date-cell">{formatDateTime(order.orderDate)}</td>
                      <td>{order.customerName}</td>
                      <td>{order.customerPhone}</td>
                      <td className="num">{formatVnd(order.totalAmount)}</td>
                      <td>
                        <span className={`badge ${order.status === 'Completed' ? 'badge-on' : 'badge-off'}`}>
                          {Object.hasOwn(ORDER_STATUS, order.status) ? ORDER_STATUS[order.status] : 'Không xác định'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${order.paymentStatus === 'Paid' ? 'badge-on' : 'badge-off'}`}>
                          {Object.hasOwn(PAYMENT_STATUS, order.paymentStatus) ? PAYMENT_STATUS[order.paymentStatus] : 'Không xác định'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <Pagination meta={data.meta} onPageChange={setPage} />
        </>
      )}
    </section>
  );
}
