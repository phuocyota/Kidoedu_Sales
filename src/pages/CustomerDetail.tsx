import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ApiError, api, type SalesCustomerDetail } from '../api';
import { addressLine } from '../components/AddressFields';
import CustomerAvatar from '../components/CustomerAvatar';
import Icon from '../components/Icon';
import { EmptyList, ListSkeleton } from '../components/ListState';
import OrderList from '../components/OrderList';
import TaxFields, { newTaxDraft, taxInput, validTax } from '../components/TaxFields';
import Toast from '../components/Toast';
import { phoneHref } from '../format';
import { useSalesQuery } from '../useSalesQuery';

export default function CustomerDetail() {
  const { customerId } = useParams();
  return <CustomerDetailPage key={customerId} customerId={customerId ?? ''} />;
}

function CustomerDetailPage({ customerId }: { customerId: string }) {
  const location = useLocation();
  const navigate = useNavigate();
  const created = Boolean((location.state as { created?: boolean } | null)?.created);
  const [newCustomer] = useState(created);
  const [notice, setNotice] = useState(created ? 'Đã thêm khách hàng.' : '');
  const clearNotice = useCallback(() => setNotice(''), []);
  const path = `/sales/me/customers/${encodeURIComponent(customerId)}`;
  const { data: customer, error, loading, reload } = useSalesQuery<SalesCustomerDetail>(path);
  const [adding, setAdding] = useState(false);
  const [tax, setTax] = useState(() => newTaxDraft());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);
  const formErrorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (created) navigate(location.pathname, { replace: true, state: null });
  }, [created, location.pathname, navigate]);

  async function saveTax(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const payload = taxInput(tax);
    if (!validTax(payload)) {
      setFormError('Vui lòng nhập đầy đủ thông tin xuất hoá đơn.');
      return;
    }
    submitting.current = true;
    setSaving(true);
    setFormError('');
    try {
      await api(`${path}/tax-information`, { method: 'POST', body: JSON.stringify(payload) });
      setAdding(false);
      setNotice('Đã thêm thông tin xuất hoá đơn.');
      reload();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Không lưu được thông tin xuất hoá đơn.');
      requestAnimationFrame(() => formErrorRef.current?.focus());
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  return (
    <section className="sales-flow">
      <Link className="section-link back-link" to="/customers"><Icon name="left" /> Khách hàng</Link>
      <Toast message={notice} onDismiss={clearNotice} />
      {loading && <ListSkeleton label="Đang tải khách hàng…" />}
      {error && <div className="alert alert-error" role="alert">{error} <button className="btn" type="button" onClick={reload}>Thử lại</button></div>}
      {customer && (
        <>
          <header className="card detail-header">
            <div className="detail-identity">
              <CustomerAvatar name={customer.fullName} />
              <div>
                <h1>{customer.fullName}</h1>
                <div className="detail-contact">
                  {customer.phone && <a className="phone-link" href={phoneHref(customer.phone)}><Icon name="phone" /> {customer.phone}</a>}
                  {customer.email && <a href={`mailto:${customer.email}`}>{customer.email}</a>}
                  {customer.customerType === 'business' && <span className="badge badge-info">Doanh nghiệp</span>}
                </div>
              </div>
            </div>
            <Link className="btn btn-primary" to={`/orders/new?customerId=${customer.customerId}`}>
              <Icon name="plus" /> {newCustomer ? 'Tạo đơn ngay' : 'Tạo đơn'}
            </Link>
          </header>

          <section className="card flow-card">
            <h2>Địa chỉ giao hàng</h2>
            {customer.addresses.length ? (
              <ul className="record-list">
                {customer.addresses.map((address) => (
                  <li key={address.id}>
                    <div className="record-heading">
                      <strong>{address.label || address.fullName}</strong>
                      {address.isDefault && <span className="badge badge-info">Mặc định</span>}
                    </div>
                    <p>{addressLine(address)}</p>
                    <p className="muted">{address.label && `${address.fullName} · `}<a className="phone-link" href={phoneHref(address.phoneNumber)}>{address.phoneNumber}</a></p>
                  </li>
                ))}
              </ul>
            ) : <p className="muted">Chưa có địa chỉ giao hàng.</p>}
          </section>

          <section className="card flow-card">
            <div className="section-head">
              <h2>Thông tin xuất hoá đơn</h2>
              {!adding && (
                <button className="btn btn-secondary" type="button" onClick={() => {
                  setTax(newTaxDraft(customer.customerType === 'business' ? 'company' : 'individual'));
                  setFormError('');
                  setAdding(true);
                }}><Icon name="plus" /> Thêm</button>
              )}
            </div>
            {customer.taxInformation.length ? (
              <ul className="record-list">
                {customer.taxInformation.map((info) => (
                  <li key={info.id}>
                    <div className="record-heading">
                      <strong>{info.name}</strong>
                      {info.isDefault && <span className="badge badge-info">Mặc định</span>}
                    </div>
                    <p>{info.address}</p>
                    <p className="muted">MST {info.taxCode}{info.buyerName && ` · ${info.buyerName}`}</p>
                    {info.email && <p className="muted">{info.email}</p>}
                  </li>
                ))}
              </ul>
            ) : !adding && <p className="muted">Chưa có thông tin xuất hoá đơn.</p>}
            {adding && (
              <form className="inline-tax-form" onSubmit={saveTax}>
                {formError && <p className="alert alert-error" ref={formErrorRef} tabIndex={-1} role="alert">{formError}</p>}
                <fieldset className="sales-fields" disabled={saving}>
                  <TaxFields value={tax} onChange={setTax} />
                  <div className="inline-actions">
                    <button className="btn" type="button" onClick={() => setAdding(false)}>Huỷ</button>
                    <button className="btn btn-primary" type="submit">{saving ? 'Đang lưu…' : 'Lưu thông tin'}</button>
                  </div>
                </fieldset>
              </form>
            )}
          </section>

          <section className="detail-orders">
            <h2>Đơn gần đây</h2>
            {customer.recentOrders.length ? <OrderList orders={customer.recentOrders} /> : (
              <EmptyList icon="orders" message="Khách hàng chưa có đơn hàng." />
            )}
          </section>
        </>
      )}
    </section>
  );
}
