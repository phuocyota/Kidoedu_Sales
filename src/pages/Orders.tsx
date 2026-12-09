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
          <div className={data.data.length === 0 ? 'card' : 'card table-card'}>
            {data.data.length === 0 ? (
              <div className="empty">{keyword ? 'Không tìm thấy đơn hàng phù hợp.' : 'Chưa có đơn hàng trong tháng này.'}</div>
            ) : (
              <table className="table order-table" role="table" aria-label="Danh sách đơn hàng">
                <thead role="rowgroup">
                  <tr role="row">
                    <th role="columnheader" scope="col">Mã đơn</th>
                    <th role="columnheader" scope="col">Ngày đặt</th>
                    <th role="columnheader" scope="col">Khách</th>
                    <th role="columnheader" scope="col">SĐT</th>
                    <th role="columnheader" scope="col" className="num">Tổng tiền</th>
                    <th role="columnheader" scope="col">Trạng thái</th>
                    <th role="columnheader" scope="col">Thanh toán</th>
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  {data.data.map((order) => (
                    <tr role="row" key={order.id}>
                      <td role="cell" className="record-title">{order.code}</td>
                      <td role="cell">
                        <span className="record-label" aria-hidden="true">Ngày đặt</span>
                        {formatDateTime(order.orderDate)}
                      </td>
                      <td role="cell">
                        <span className="record-label" aria-hidden="true">Khách</span>
                        {order.customerName}
                      </td>
                      <td role="cell">
                        <span className="record-label" aria-hidden="true">SĐT</span>
                        {order.customerPhone ? <a className="phone-link" href={`tel:${order.customerPhone.replace(/[\s().-]/g, '')}`}>{order.customerPhone}</a> : '—'}
                      </td>
                      <td role="cell" className="num">
                        <span className="record-label" aria-hidden="true">Tổng tiền</span>
                        {formatVnd(order.totalAmount)}
                      </td>
                      <td role="cell">
                        <span className="record-label" aria-hidden="true">Trạng thái</span>
                        <span className={`badge ${order.status === 'Completed' ? 'badge-on' : 'badge-off'}`}>
                          {Object.hasOwn(ORDER_STATUS, order.status) ? ORDER_STATUS[order.status] : 'Không xác định'}
                        </span>
                      </td>
                      <td role="cell">
                        <span className="record-label" aria-hidden="true">Thanh toán</span>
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
