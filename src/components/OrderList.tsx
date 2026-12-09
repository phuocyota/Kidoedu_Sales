import type { SalesOrder } from '../api';
import { formatShortDate, phoneHref } from '../format';
import Money from './Money';

export const ORDER_STATUS = {
  Pending: { label: 'Chờ xác nhận', tone: 'warning' },
  Confirmed: { label: 'Đã xác nhận', tone: 'info' },
  Shipping: { label: 'Đang giao', tone: 'info' },
  Completed: { label: 'Hoàn thành', tone: 'success' },
  Cancelled: { label: 'Đã huỷ', tone: 'danger' },
};

export const PAYMENT_STATUS = {
  Pending: { label: 'Chưa thanh toán', tone: 'warning' },
  Paid: { label: 'Đã thanh toán', tone: 'success' },
  Failed: { label: 'Thất bại', tone: 'danger' },
  Cancelled: { label: 'Đã huỷ', tone: 'danger' },
  Expired: { label: 'Hết hạn', tone: 'neutral' },
};

export function StatusPill({ statuses, value }: {
  statuses: Record<string, { label: string; tone: string }>;
  value: string;
}) {
  const status = Object.hasOwn(statuses, value) ? statuses[value] : undefined;
  return <span className={`badge badge-${status?.tone ?? 'neutral'}`}>{status?.label ?? 'Không xác định'}</span>;
}

type OrderListItem = Pick<SalesOrder, 'id' | 'code' | 'orderDate' | 'status' | 'paymentStatus' | 'totalAmount'>
  & Partial<Pick<SalesOrder, 'customerName' | 'customerPhone'>>;

export default function OrderList({ orders }: { orders: OrderListItem[] }) {
  return (
    <ul className="compact-list" aria-label="Danh sách đơn hàng">
      {orders.map((order) => (
        <li className={`card order-item${order.status === 'Cancelled' ? ' order-cancelled' : ''}`} key={order.id}>
          <div className="order-item-top">
            <strong className="truncate" title={order.code}>{order.code}</strong>
            <Money amount={order.totalAmount} />
          </div>
          {(order.customerName || order.customerPhone) && <div className="order-customer">
            <span className="truncate" title={order.customerName}>{order.customerName}</span>
            {order.customerPhone && <>
              <span aria-hidden="true">·</span>
              <a className="phone-link" href={phoneHref(order.customerPhone)}>{order.customerPhone}</a>
            </>}
          </div>}
          <div className="order-meta">
            <time dateTime={order.orderDate}>{formatShortDate(order.orderDate)}</time>
            <StatusPill statuses={ORDER_STATUS} value={order.status} />
            <StatusPill statuses={PAYMENT_STATUS} value={order.paymentStatus} />
          </div>
        </li>
      ))}
    </ul>
  );
}
