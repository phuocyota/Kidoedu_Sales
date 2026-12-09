import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ApiError, api, STOREFRONT_URL, type CreateCustomerInput, type CustomerType,
  type SalesCustomer, type SalesPage, type SalesReferral, type ShippingAddress,
} from '../api';
import CustomerAvatar from '../components/CustomerAvatar';
import Money from '../components/Money';
import AddressFields, { ADDRESS_FIELDS, newAddress } from '../components/AddressFields';
import TaxFields, { newTaxDraft, taxInput, validTax } from '../components/TaxFields';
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
  const submitting = useRef(false);
  const [customerType, setCustomerType] = useState<CustomerType>('individual');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [includeAddress, setIncludeAddress] = useState(false);
  const [address, setAddress] = useState<Partial<ShippingAddress>>({});
  const [addressLabel, setAddressLabel] = useState('');
  const [tax, setTax] = useState(() => newTaxDraft());
  const shipping = { ...newAddress(fullName, phone), ...address };
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formErrorRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const params = new URLSearchParams({ keyword, page: String(page), limit: '20' });
  const { data, error, loading } = useSalesQuery<SalesPage<SalesCustomer>>(`/sales/me/customers?${params}`);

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
    if (submitting.current) return;

    const form = new FormData(event.currentTarget);
    const fullName = String(form.get('fullName') ?? '').trim();
    const phone = String(form.get('phone') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    if (!fullName || !phone) {
      setFormError('Vui lòng nhập họ tên và số điện thoại.');
      return;
    }

    const payload: CreateCustomerInput = { fullName, phone, customerType, ...(email ? { email } : {}) };
    if (includeAddress) {
      const { fullName, phoneNumber, street, ward, district, city } = shipping;
      const label = addressLabel.trim();
      if (!ADDRESS_FIELDS.every(({ key }) => shipping[key].trim())) {
        setFormError('Vui lòng nhập đầy đủ địa chỉ giao hàng.');
        return;
      }
      payload.address = {
        fullName: fullName.trim(), phoneNumber: phoneNumber.trim(), street: street.trim(),
        ward: ward.trim(), district: district.trim(), city: city.trim(),
        ...(label ? { label } : {}),
      };
    }
    if (customerType === 'business') {
      payload.taxInformation = taxInput(tax);
      if (!validTax(payload.taxInformation)) {
        setFormError('Vui lòng nhập đầy đủ thông tin xuất hoá đơn.');
        return;
      }
    }

    submitting.current = true;
    setSaving(true);
    setFormError('');
    try {
      const customer = await api<SalesReferral>('/sales/me/customers', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      closeForm();
      navigate(`/customers/${customer.customerId}`, { state: { created: true } });
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Không thêm được khách hàng.');
      requestAnimationFrame(() => formErrorRef.current?.focus());
    } finally {
      submitting.current = false;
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
        setCustomerType('individual');
        setFullName('');
        setPhone('');
        setIncludeAddress(false);
        setAddress({});
        setAddressLabel('');
        setTax(newTaxDraft());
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
              <p className="muted small customer-storefront">Bạn có thể gửi khách đường dẫn <a href={STOREFRONT_URL} target="_blank" rel="noreferrer">{STOREFRONT_URL.replace(/^https?:\/\//, '')}</a> để đặt hàng.</p>
              {formError && <div className="alert alert-error" ref={formErrorRef} tabIndex={-1} role="alert">{formError}</div>}
              <fieldset className="sales-fields" disabled={saving}>
                <fieldset className="segmented sales-fields">
                  <legend>Loại khách hàng</legend>
                  <label><input type="radio" name="customerType" checked={customerType === 'individual'} onChange={() => setCustomerType('individual')} /> Cá nhân</label>
                  <label><input type="radio" name="customerType" checked={customerType === 'business'} onChange={() => setCustomerType('business')} /> Doanh nghiệp</label>
                </fieldset>
                <label className="field">
                  <span>Họ tên</span>
                  <span className="input-icon">
                    <Icon name="account" />
                    <input name="fullName" autoComplete="name" autoFocus required value={fullName} onChange={(event) => setFullName(event.target.value)} />
                  </span>
                </label>
                <div className="row">
                  <label className="field">
                    <span>Số điện thoại</span>
                    <span className="input-icon">
                      <Icon name="phone" />
                      <input type="tel" name="phone" inputMode="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} />
                    </span>
                  </label>
                  <label className="field">
                    <span>Email (không bắt buộc)</span>
                    <span className="input-icon">
                      <Icon name="mail" />
                      <input type="email" name="email" autoComplete="email" />
                    </span>
                  </label>
                </div>
                <label className="choice optional-address">
                  <input type="checkbox" checked={includeAddress} onChange={(event) => setIncludeAddress(event.target.checked)} />
                  <span>Địa chỉ giao hàng <small className="muted">(không bắt buộc)</small></span>
                </label>
                {includeAddress && (
                  <div className="optional-address-fields">
                    <AddressFields value={shipping} onChange={(key, value) => setAddress((current) => ({ ...current, [key]: value }))} />
                    <label className="field">
                      <span>Nhãn địa chỉ (không bắt buộc)</span>
                      <input value={addressLabel} onChange={(event) => setAddressLabel(event.target.value)} placeholder="Nhà riêng, văn phòng…" />
                    </label>
                  </div>
                )}
                {customerType === 'business' && (
                  <div className="customer-tax-fields">
                    <h3>Thông tin xuất hoá đơn</h3>
                    <TaxFields value={tax} onChange={setTax} companyOnly />
                  </div>
                )}
              </fieldset>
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
                  <li className="card customer-item customer-link-row" key={customer.customerId}>
                    <CustomerAvatar name={customer.fullName} />
                    <div className="customer-item-main">
                      <Link className="record-link truncate" to={`/customers/${customer.customerId}`} title={customer.fullName}>{customer.fullName}</Link>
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
                      <tr key={customer.customerId} className="customer-link-row">
                        <td className="record-title">
                          <div className="customer-identity">
                            <CustomerAvatar name={customer.fullName} />
                            <Link className="record-link" to={`/customers/${customer.customerId}`}>{customer.fullName}</Link>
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
