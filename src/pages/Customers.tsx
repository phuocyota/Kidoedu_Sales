import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const params = new URLSearchParams({ keyword, page: String(page), limit: '20' });
  const { data, error, loading, reload } = useSalesQuery<SalesPage<SalesCustomer>>(`/sales/me/customers?${params}`);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!adding || !dialog) return;

    const desktop = window.matchMedia('(min-width: 768px)');
    const viewport = window.visualViewport;
    const fitSheet = () => {
      if (!viewport || desktop.matches || viewport.scale !== 1) {
        dialog.style.removeProperty('--sheet-top');
        dialog.style.removeProperty('--sheet-height');
        return;
      }
      // Some mobile browsers shrink only the visual viewport when the keyboard opens.
      dialog.style.setProperty('--sheet-top', `${viewport.offsetTop}px`);
      dialog.style.setProperty('--sheet-height', `${viewport.height}px`);
    };
    const updateDialog = () => {
      if (dialog.open) dialog.close();
      fitSheet();
      if (desktop.matches) {
        dialog.show();
        dialog.querySelector<HTMLInputElement>('input[name="fullName"]')?.focus();
      } else {
        dialog.showModal();
      }
    };

    updateDialog();
    desktop.addEventListener('change', updateDialog);
    viewport?.addEventListener('resize', fitSheet);
    viewport?.addEventListener('scroll', fitSheet);
    return () => {
      desktop.removeEventListener('change', updateDialog);
      viewport?.removeEventListener('resize', fitSheet);
      viewport?.removeEventListener('scroll', fitSheet);
      dialog.close();
    };
  }, [adding]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setKeyword(String(new FormData(event.currentTarget).get('keyword') ?? '').trim());
    setPage(1);
  }

  function closeForm() {
    dialogRef.current?.close();
    setAdding(false);
    addButtonRef.current?.focus();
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
      closeForm();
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
          ref={addButtonRef}
          type="button"
          className="btn btn-primary"
          aria-expanded={adding}
          aria-disabled={adding}
          onClick={(event) => {
            if (adding) return;
            event.currentTarget.focus();
            setFormError('');
            setNotice('');
            setAdding(true);
          }}
        >
          + Thêm khách
        </button>
      </div>

      {adding && (
        <dialog
          ref={dialogRef}
          className="card customer-dialog"
          aria-labelledby="customer-form-title"
          onCancel={(event) => {
            event.preventDefault();
            if (!saving) closeForm();
          }}
        >
          <form className="customer-form" onSubmit={save}>
            <header className="customer-form-head">
              <h2 id="customer-form-title">Thêm khách</h2>
              <button type="button" className="btn sheet-cancel" disabled={saving} onClick={closeForm}>Huỷ</button>
            </header>
            <div className="customer-form-fields">
              <p className="muted small">
                Sau khi thêm khách, bạn có thể gửi khách đường dẫn <a href={STOREFRONT_URL}>Kido Edu</a> để đặt hàng.
              </p>
              {formError && <div className="alert alert-error" role="alert">{formError}</div>}
              <label className="field">
                <span>Họ tên</span>
                <input name="fullName" autoComplete="name" required disabled={saving} />
              </label>
              <div className="row">
                <label className="field">
                  <span>Số điện thoại</span>
                  <input type="tel" name="phone" inputMode="tel" autoComplete="tel" required disabled={saving} />
                </label>
                <label className="field">
                  <span>Email (không bắt buộc)</span>
                  <input type="email" name="email" autoComplete="email" disabled={saving} />
                </label>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn inline-cancel" disabled={saving} onClick={closeForm}>Huỷ</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Đang lưu…' : 'Lưu'}
              </button>
            </div>
          </form>
        </dialog>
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
          <div className={data.data.length === 0 ? 'card' : 'card table-card'}>
            {data.data.length === 0 ? (
              <div className="empty">{keyword ? 'Không tìm thấy khách hàng phù hợp.' : 'Chưa có khách hàng nào.'}</div>
            ) : (
              <table className="table customer-table" role="table" aria-label="Danh sách khách hàng">
                <thead role="rowgroup">
                  <tr role="row">
                    <th role="columnheader" scope="col">Họ tên</th>
                    <th role="columnheader" scope="col">SĐT</th>
                    <th role="columnheader" scope="col">Email</th>
                    <th role="columnheader" scope="col">Ngày giới thiệu</th>
                    <th role="columnheader" scope="col" className="num">Số đơn</th>
                    <th role="columnheader" scope="col" className="num">Doanh thu</th>
                    <th role="columnheader" scope="col">Đơn gần nhất</th>
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  {data.data.map((customer) => (
                    <tr role="row" key={customer.customerId}>
                      <td role="cell" className="record-title">{customer.fullName}</td>
                      <td role="cell">
                        <span className="record-label" aria-hidden="true">SĐT</span>
                        {customer.phone ? <a className="phone-link" href={`tel:${customer.phone.replace(/[\s().-]/g, '')}`}>{customer.phone}</a> : '—'}
                      </td>
                      <td role="cell">
                        <span className="record-label" aria-hidden="true">Email</span>
                        {customer.email || '—'}
                      </td>
                      <td role="cell">
                        <span className="record-label" aria-hidden="true">Ngày giới thiệu</span>
                        {formatDate(customer.referredAt)}
                      </td>
                      <td role="cell" className="num">
                        <span className="record-label" aria-hidden="true">Số đơn</span>
                        {formatNumber(customer.orderCount)}
                      </td>
                      <td role="cell" className="num">
                        <span className="record-label" aria-hidden="true">Doanh thu</span>
                        {formatVnd(customer.revenue)}
                      </td>
                      <td role="cell">
                        <span className="record-label" aria-hidden="true">Đơn gần nhất</span>
                        {customer.lastOrderAt ? formatDate(customer.lastOrderAt) : '—'}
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
