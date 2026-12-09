import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, STOREFRONT_URL, type SalesCustomer, type SalesPage, type SalesReferral } from '../api';
import CustomerAvatar from '../components/CustomerAvatar';
import Money from '../components/Money';
import Toast from '../components/Toast';
import Icon from '../components/Icon';
import { EmptyList, ListSkeleton } from '../components/ListState';
import Pagination from '../components/Pagination';
import { formatDate, formatNumber, formatShortDate, phoneHref } from '../format';
import { useSalesQuery } from '../useSalesQuery';

export default function Customers() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const openOnArrival = Boolean((location.state as { addCustomer?: boolean } | null)?.addCustomer);
  const [adding, setAdding] = useState(openOnArrival);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const clearNotice = useCallback(() => setNotice(''), []);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const params = new URLSearchParams({ keyword, page: String(page), limit: '20' });
  const { data, error, loading, reload } = useSalesQuery<SalesPage<SalesCustomer>>(`/sales/me/customers?${params}`);

  useEffect(() => {
    if (openOnArrival) navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, navigate, openOnArrival]);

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
    fitSheet();
    dialog.showModal();
    desktop.addEventListener('change', fitSheet);
    viewport?.addEventListener('resize', fitSheet);
    viewport?.addEventListener('scroll', fitSheet);
    return () => {
      desktop.removeEventListener('change', fitSheet);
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

  const empty = data?.data.length === 0;
  const addButton = (
    <button
      ref={addButtonRef}
      type="button"
      className="btn btn-primary customer-add"
      aria-haspopup="dialog"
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
      <Icon name="plus" /> <span>Thêm khách</span>
    </button>
  );

  return (
    <section>
      <div className="page-head">
        <div className="title-with-count">
          <h1>Khách hàng</h1>
          {data && <span className="summary-chip">{formatNumber(data.meta.totalItems)} khách</span>}
        </div>
        {addButton}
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
              <button type="button" className="icon-button" aria-label="Đóng" disabled={saving} onClick={closeForm}><Icon name="close" /></button>
            </header>
            <div className="customer-form-fields">
              <p className="muted small">
                Sau khi thêm khách, bạn có thể gửi khách đường dẫn <a href={STOREFRONT_URL}>Kido Edu</a> để đặt hàng.
              </p>
              {formError && <div className="alert alert-error" role="alert">{formError}</div>}
              <label className="field">
                <span>Họ tên</span>
                <span className="input-icon">
                  <Icon name="account" />
                  <input name="fullName" autoComplete="name" autoFocus required disabled={saving} />
                </span>
              </label>
              <div className="row">
                <label className="field">
                  <span>Số điện thoại</span>
                  <span className="input-icon">
                    <Icon name="phone" />
                    <input type="tel" name="phone" inputMode="tel" autoComplete="tel" required disabled={saving} />
                  </span>
                </label>
                <label className="field">
                  <span>Email (không bắt buộc)</span>
                  <span className="input-icon">
                    <Icon name="mail" />
                    <input type="email" name="email" autoComplete="email" disabled={saving} />
                  </span>
                </label>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Đang lưu…' : 'Lưu'}
              </button>
            </div>
          </form>
        </dialog>
      )}

      <form className="toolbar customer-search" onSubmit={search}>
        <div className="search-field">
          <Icon name="search" />
          <input type="search" name="keyword" aria-label="Tìm khách hàng" placeholder="Họ tên, SĐT hoặc email" />
        </div>
        <button type="submit" className="btn">Tìm</button>
      </form>

      <Toast message={notice} onDismiss={clearNotice} />
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {loading && <ListSkeleton label="Đang tải khách hàng…" />}
      {data && (
        <>
          {empty ? (
            <EmptyList icon={keyword ? 'search' : 'customers'} message={keyword ? 'Không tìm thấy khách hàng phù hợp.' : 'Chưa có khách hàng nào.'} />
          ) : (
            <>
              <ul className="compact-list mobile-list" aria-label="Danh sách khách hàng">
                {data.data.map((customer) => (
                  <li className="card customer-item" key={customer.customerId}>
                    <CustomerAvatar name={customer.fullName} />
                    <div className="customer-item-main">
                      <strong className="truncate" title={customer.fullName}>{customer.fullName}</strong>
                      <span className="customer-phone">{customer.phone || '—'}</span>
                      {customer.email && <span className="customer-email truncate" title={customer.email}>{customer.email}</span>}
                    </div>
                    {customer.phone && (
                      <a className="icon-button call-button" aria-label={`Gọi ${customer.fullName}`} href={phoneHref(customer.phone)}>
                        <Icon name="phone" />
                      </a>
                    )}
                    <div className="customer-meta">
                      <span className="meta-chip">{formatNumber(customer.orderCount)} đơn</span>
                      <span className="meta-chip"><Money amount={customer.revenue} /></span>
                      <span className="meta-chip">Giới thiệu {formatShortDate(customer.referredAt)}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="card table-card">
                <table className="table customer-table" aria-label="Danh sách khách hàng">
                  <thead>
                    <tr>
                      <th scope="col">Họ tên</th>
                      <th scope="col">SĐT</th>
                      <th scope="col">Email</th>
                      <th scope="col">Ngày giới thiệu</th>
                      <th scope="col" className="num">Số đơn</th>
                      <th scope="col" className="num">Doanh thu</th>
                      <th scope="col">Đơn gần nhất</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map((customer) => (
                      <tr key={customer.customerId}>
                        <td className="record-title">
                          <div className="customer-identity">
                            <CustomerAvatar name={customer.fullName} />
                            <span>{customer.fullName}</span>
                          </div>
                        </td>
                        <td>
                          {customer.phone ? <a className="phone-link" href={phoneHref(customer.phone)}>{customer.phone}</a> : '—'}
                        </td>
                        <td>
                          {customer.email || '—'}
                        </td>
                        <td>
                          {formatDate(customer.referredAt)}
                        </td>
                        <td className="num">
                          {formatNumber(customer.orderCount)}
                        </td>
                        <td className="num">
                          <Money amount={customer.revenue} />
                        </td>
                        <td>
                          {customer.lastOrderAt ? formatDate(customer.lastOrderAt) : '—'}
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
