import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { SalesOrderPage } from '../api';
import MonthSwitcher from '../components/MonthSwitcher';
import Money from '../components/Money';
import OrderList, { ORDER_STATUS, PAYMENT_STATUS, StatusPill } from '../components/OrderList';
import Icon from '../components/Icon';
import { EmptyList, ListSkeleton } from '../components/ListState';
import Pagination from '../components/Pagination';
import { currentMonth, formatDateTime, formatNumber, phoneHref } from '../format';
import { useSalesQuery } from '../useSalesQuery';

export default function Orders() {
  const [params] = useSearchParams();
  const month = params.get('month');
  const keyword = params.get('keyword') ?? '';
  const initialMonth = month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : currentMonth();
  return <OrdersPage key={params.toString()} initialMonth={initialMonth} initialKeyword={keyword} />;
}

function OrdersPage({ initialMonth, initialKeyword }: { initialMonth: string; initialKeyword: string }) {
  const [month, setMonth] = useState(initialMonth);
  const [keyword, setKeyword] = useState(initialKeyword);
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
        <Link className="btn btn-primary" to="/orders/new"><Icon name="plus" /> Tạo đơn</Link>
      </div>

      <form className="toolbar order-filters" onSubmit={search}>
        <MonthSwitcher value={month} onChange={(value) => {
          setMonth(value);
          setPage(1);
        }} />
        <div className="search-field">
          <Icon name="search" />
          <input type="search" name="keyword" defaultValue={initialKeyword} aria-label="Tìm đơn hàng" placeholder="Mã đơn, tên khách hoặc SĐT" />
        </div>
        <button type="submit" className="btn">Tìm</button>
      </form>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {loading && <ListSkeleton label="Đang tải đơn hàng…" kind="orders" />}
      {data && (
        <>
          <div className="order-summary">
            <span className="summary-chip"><Icon name="orders" /> {formatNumber(data.meta.totalItems)} đơn hàng</span>
            {keyword && <span className="meta-chip truncate" title={keyword}>{keyword}</span>}
          </div>
          {data.data.length === 0 ? (
            <EmptyList icon={keyword ? 'search' : 'orders'} message={keyword ? 'Không tìm thấy đơn hàng phù hợp.' : 'Chưa có đơn hàng trong tháng này.'} />
          ) : (
            <>
              <div className="mobile-list"><OrderList orders={data.data} /></div>
              <div className="card table-card">
                <table className="table order-table" aria-label="Danh sách đơn hàng">
                  <thead>
                    <tr>
                      <th scope="col">Mã đơn</th>
                      <th scope="col">Ngày đặt</th>
                      <th scope="col">Khách</th>
                      <th scope="col">SĐT</th>
                      <th scope="col" className="num">Tổng tiền</th>
                      <th scope="col">Trạng thái</th>
                      <th scope="col">Thanh toán</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map((order) => (
                      <tr key={order.id} className={order.status === 'Cancelled' ? 'order-cancelled' : undefined}>
                        <td className="record-title">{order.code}</td>
                        <td>
                          {formatDateTime(order.orderDate)}
                        </td>
                        <td>
                          {order.customerName}
                        </td>
                        <td>
                          {order.customerPhone ? <a className="phone-link" href={phoneHref(order.customerPhone)}>{order.customerPhone}</a> : '—'}
                        </td>
                        <td className="num">
                          <Money amount={order.totalAmount} />
                        </td>
                        <td>
                          <StatusPill statuses={ORDER_STATUS} value={order.status} />
                        </td>
                        <td>
                          <StatusPill statuses={PAYMENT_STATUS} value={order.paymentStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <Pagination meta={data.meta} onPageChange={setPage} />
        </>
      )}
    </section>
  );
}
