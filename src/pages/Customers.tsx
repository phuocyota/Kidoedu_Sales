import { useState, type FormEvent } from 'react';
import { api, STOREFRONT_URL, type SalesCustomer, type SalesPage, type SalesReferral } from '../api';
import Pagination from '../components/Pagination';
import { formatDate, formatNumber, formatVnd } from '../format';
import { useSalesQuery } from '../useSalesQuery';

export default function Customers() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  const params = new URLSearchParams({ keyword, page: String(page), limit: '20' });
  const { data, error, loading, reload } = useSalesQuery<SalesPage<SalesCustomer>>(`/sales/me/customers?${params}`);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setKeyword(String(new FormData(event.currentTarget).get('keyword') ?? '').trim());
    setPage(1);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const form = new FormData(event.currentTarget);
    const fullName = String(form.get('fullName') ?? '').trim();
    const phone = String(form.get('phone') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    if (!fullName || !phone) {
      setFormError('Vui lòng nhập họ tên và số điện thoại.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const customer = await api<SalesReferral>('/sales/me/customers', {
        method: 'POST',
        body: JSON.stringify({ fullName, phone, ...(email ? { email } : {}) }),
      });
      setAdding(false);
      setNotice(`Đã thêm khách ${customer.fullName}.`);
      reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Không thêm được khách hàng.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <div className="page-head">
        <h1>Khách hàng</h1>
        <button
          type="button"
          className="btn btn-primary"
          aria-expanded={adding}
          disabled={adding}
          onClick={() => {
            setFormError('');
            setNotice('');
            setAdding(true);
          }}
        >
          + Thêm khách
        </button>
      </div>

      {adding && (
        <form className="card customer-form" onSubmit={save}>
          <h2>Thêm khách</h2>
          <p className="muted small">
            Sau khi thêm khách, bạn có thể gửi khách đường dẫn <a href={STOREFRONT_URL}>Kido Edu</a> để đặt hàng.
          </p>
          {formError && <div className="alert alert-error" role="alert">{formError}</div>}
          <label className="field">
            <span>Họ tên</span>
            <input name="fullName" autoComplete="name" autoFocus required disabled={saving} />
          </label>
          <div className="row">
            <label className="field">
              <span>Số điện thoại</span>
              <input type="tel" name="phone" autoComplete="tel" required disabled={saving} />
            </label>
            <label className="field">
              <span>Email (không bắt buộc)</span>
              <input type="email" name="email" autoComplete="email" disabled={saving} />
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="btn" disabled={saving} onClick={() => setAdding(false)}>Huỷ</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Đang lưu…' : 'Lưu'}
            </button>
          </div>
        </form>
      )}

      <form className="toolbar" onSubmit={search}>
        <input type="search" name="keyword" aria-label="Tìm khách hàng" placeholder="Tìm theo họ tên, SĐT, email…" />
        <button type="submit" className="btn">Tìm</button>
      </form>

      {notice && <div className="alert alert-success" role="status">{notice}</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {loading && <div className="card empty" role="status">Đang tải…</div>}
      {data && (
        <>
          <div className="card table-card">
            {data.data.length === 0 ? (
              <div className="empty">{keyword ? 'Không tìm thấy khách hàng phù hợp.' : 'Chưa có khách hàng nào.'}</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Họ tên</th>
                    <th>SĐT</th>
                    <th>Email</th>
                    <th>Ngày giới thiệu</th>
                    <th className="num">Số đơn</th>
                    <th className="num">Doanh thu</th>
                    <th>Đơn gần nhất</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((customer) => (
                    <tr key={customer.customerId}>
                      <td className="strong">{customer.fullName}</td>
                      <td>{customer.phone}</td>
                      <td>{customer.email || '—'}</td>
                      <td className="date-cell">{formatDate(customer.referredAt)}</td>
                      <td className="num">{formatNumber(customer.orderCount)}</td>
                      <td className="num">{formatVnd(customer.revenue)}</td>
                      <td className="date-cell">{customer.lastOrderAt ? formatDate(customer.lastOrderAt) : '—'}</td>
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
