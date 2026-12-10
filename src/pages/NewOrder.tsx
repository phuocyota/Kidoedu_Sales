import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ApiError, api, type CreateSalesOrderInput, type CreateSalesOrderResult,
  type OrderVariant, type SalesCustomerDetail, type SalesPaymentMethod, type ShippingAddress,
} from '../api';
import AddressFields, { ADDRESS_FIELDS, addressLine, newAddress } from '../components/AddressFields';
import Icon from '../components/Icon';
import Money from '../components/Money';
import TaxFields, { newTaxDraft, taxInput, validTax } from '../components/TaxFields';
import Toast from '../components/Toast';
import { currentMonth, formatMoneyAmount } from '../format';
import { useSalesQuery } from '../useSalesQuery';
import { CustomerPicker, ProductPicker } from './OrderPickers';

type CartItem = { product: OrderVariant; quantity: number };
type OrderReceipt = {
  order: CreateSalesOrderResult['order'];
  items: CartItem[];
  address: ShippingAddress;
  paymentMethod: SalesPaymentMethod;
};

const PAYMENT_LABELS = { cod: 'COD (thanh toán khi nhận hàng)', vietqr: 'Chuyển khoản (VietQR)' } as const;

export default function NewOrder() {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const customerId = params.get('customerId');
  const [cart, setCart] = useState<CartItem[]>(() => {
    const product = (state as { variant?: OrderVariant } | null)?.variant;
    return product && Number.isSafeInteger(product.variantId) && Number.isFinite(product.price)
      ? [{ product, quantity: 1 }] : [];
  });
  const [paymentMethod, setPaymentMethod] = useState<SalesPaymentMethod>('cod');
  const [receipt, setReceipt] = useState<OrderReceipt>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  function addItem(product: OrderVariant) {
    setCart((items) => items.some((item) => item.product.variantId === product.variantId)
      ? items.map((item) => item.product.variantId === product.variantId ? { product, quantity: item.quantity + 1 } : item)
      : [...items, { product, quantity: 1 }]);
  }

  function changeQuantity(variantId: number, delta: number) {
    setCart((items) => items.map((item) => item.product.variantId === variantId
      ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
  }

  return (
    <section className="sales-flow">
      <Link className="section-link back-link" to="/orders"><Icon name="left" /> Đơn hàng</Link>
      {receipt ? <OrderSuccess receipt={receipt} onRestart={() => {
        setCart([]);
        setPaymentMethod('cod');
        setAttempt((value) => value + 1);
        setReceipt(undefined);
        window.scrollTo(0, 0);
      }} /> : (
        <>
          <div className="page-head"><h1>Tạo đơn hàng</h1></div>
          <OrderForm
            key={`${attempt}:${customerId ?? ''}`}
            customerId={customerId}
            onSelectCustomer={(id) => {
              const next = new URLSearchParams(params);
              next.set('customerId', String(id));
              setParams(next, { replace: true });
            }}
            cart={cart}
            paymentMethod={paymentMethod}
            onPaymentChange={setPaymentMethod}
            onAddItem={addItem}
            onChangeQuantity={changeQuantity}
            onRemoveItem={(id) => setCart((items) => items.filter((item) => item.product.variantId !== id))}
            onSuccess={(result) => {
              setReceipt(result);
              window.scrollTo(0, 0);
            }}
          />
        </>
      )}
    </section>
  );
}

function OrderForm({ customerId, onSelectCustomer, cart, paymentMethod, onPaymentChange, onAddItem, onChangeQuantity, onRemoveItem, onSuccess }: {
  customerId: string | null;
  onSelectCustomer: (id: number) => void;
  cart: CartItem[];
  paymentMethod: SalesPaymentMethod;
  onPaymentChange: (value: SalesPaymentMethod) => void;
  onAddItem: (product: OrderVariant) => void;
  onChangeQuantity: (id: number, delta: number) => void;
  onRemoveItem: (id: number) => void;
  onSuccess: (receipt: OrderReceipt) => void;
}) {
  const customerQuery = useSalesQuery<SalesCustomerDetail>(customerId ? `/sales/me/customers/${encodeURIComponent(customerId)}` : null);
  const customer = customerQuery.data;
  const [addressChoice, setAddressChoice] = useState<number | 'new'>();
  const [newShipping, setNewShipping] = useState<ShippingAddress>();
  const [includeInvoice, setIncludeInvoice] = useState(false);
  const [taxChoice, setTaxChoice] = useState<number | 'new'>();
  const [taxDraft, setTaxDraft] = useState<ReturnType<typeof newTaxDraft>>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const errorRef = useRef<HTMLParagraphElement>(null);

  const addresses = customer?.addresses ?? [];
  const selectedAddress = addressChoice ?? (addresses.find((address) => address.isDefault) ?? addresses[0])?.id ?? 'new';
  const savedAddress = addresses.find((address) => address.id === selectedAddress);
  const shippingDraft = newShipping ?? newAddress(customer?.fullName, customer?.phone);
  const shipping = {
    fullName: shippingDraft.fullName.trim(), phoneNumber: shippingDraft.phoneNumber.trim(),
    street: shippingDraft.street.trim(), ward: shippingDraft.ward.trim(),
    district: shippingDraft.district.trim(), city: shippingDraft.city.trim(),
  };
  const taxes = customer?.taxInformation ?? [];
  const selectedTax = taxChoice ?? (taxes.find((info) => info.isDefault) ?? taxes[0])?.id ?? 'new';
  const tax = taxDraft ?? newTaxDraft(customer?.customerType === 'business' ? 'company' : 'individual');
  const newInvoice = taxInput(tax);
  const validAddress = Boolean(savedAddress) || ADDRESS_FIELDS.every(({ key }) => shipping[key]);
  const validInvoice = !includeInvoice || selectedTax !== 'new' || validTax(newInvoice);
  const canSubmit = Boolean(customer && cart.length && validAddress && validInvoice);
  const subtotal = cart.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);

  async function createOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || !customer || submitting.current) return;
    const payload: CreateSalesOrderInput = {
      customerId: customer.customerId,
      items: cart.map(({ product, quantity }) => ({ variantId: product.variantId, quantity })),
      paymentMethod,
      ...(savedAddress ? { customerAddressId: savedAddress.id } : {
        address: {
          full_name: shipping.fullName, phone_number: shipping.phoneNumber, street: shipping.street,
          ward: shipping.ward, district: shipping.district, city: shipping.city,
        },
      }),
      ...(includeInvoice ? { invoice: selectedTax === 'new' ? newInvoice : { taxInformationId: selectedTax } } : {}),
    };

    submitting.current = true;
    setSaving(true);
    setError('');
    try {
      const result = await api<CreateSalesOrderResult>('/sales/me/orders', {
        method: 'POST', body: JSON.stringify(payload),
      });
      onSuccess({ order: result.order, address: savedAddress ?? shipping, items: cart, paymentMethod });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không tạo được đơn hàng.');
      requestAnimationFrame(() => errorRef.current?.focus());
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  }

  return (
    <form className="new-order" onSubmit={createOrder}>
      <fieldset className="sales-fields order-columns" disabled={saving}>
        <div className="order-steps">
          <section className="card flow-card">
            <h2>1. Khách hàng</h2>
            <CustomerPicker customer={customer} loading={customerQuery.loading} error={customerQuery.error}
              retry={customerQuery.reload} onSelect={onSelectCustomer} />
          </section>
          <section className="card flow-card">
            <h2>2. Sản phẩm</h2>
            <ProductPicker onAdd={onAddItem} />
          </section>
          <section className="card flow-card">
            <h2>3. Giao hàng</h2>
            {!customer ? <p className="muted">Chọn khách hàng để nhập địa chỉ giao hàng.</p> : (
              <>
                {addresses.length > 0 && (
                  <div className="choice-list">
                    {addresses.map((address) => (
                      <label className="choice" key={address.id}>
                        <input type="radio" name="shipping" checked={selectedAddress === address.id} onChange={() => setAddressChoice(address.id)} />
                        <span><strong>{address.label || address.fullName}</strong>
                          {address.isDefault && <span className="badge badge-info">Mặc định</span>}
                          <span className="choice-detail">{addressLine(address)}</span>
                          <span className="choice-detail">{address.fullName} · {address.phoneNumber}</span>
                        </span>
                      </label>
                    ))}
                    <label className="choice">
                      <input type="radio" name="shipping" checked={selectedAddress === 'new'} onChange={() => setAddressChoice('new')} />
                      <span>Địa chỉ khác</span>
                    </label>
                  </div>
                )}
                {selectedAddress === 'new' && (
                  <AddressFields value={shippingDraft} onChange={(key, value) => setNewShipping({ ...shippingDraft, [key]: value })} />
                )}
              </>
            )}
          </section>
          <section className="card flow-card">
            <h2>4. Thanh toán</h2>
            <div className="choice-list">
              {(['cod', 'vietqr'] as const).map((method) => (
                <label className="choice" key={method}>
                  <input type="radio" name="payment" checked={paymentMethod === method} onChange={() => onPaymentChange(method)} />
                  <span>{PAYMENT_LABELS[method]}</span>
                </label>
              ))}
            </div>
          </section>
          <section className="card flow-card">
            <h2>5. Hoá đơn</h2>
            <label className="choice invoice-toggle">
              <input type="checkbox" role="switch" checked={includeInvoice} onChange={(event) => setIncludeInvoice(event.target.checked)} />
              <span>Xuất hoá đơn VAT</span>
            </label>
            {includeInvoice && (
              <>
                {taxes.length > 0 && (
                  <div className="choice-list">
                    {taxes.map((info) => (
                      <label className="choice" key={info.id}>
                        <input type="radio" name="invoice" checked={selectedTax === info.id} onChange={() => setTaxChoice(info.id)} />
                        <span><strong>{info.name}</strong>
                          {info.isDefault && <span className="badge badge-info">Mặc định</span>}
                          <span className="choice-detail">MST {info.taxCode} · {info.address}</span>
                        </span>
                      </label>
                    ))}
                    <label className="choice">
                      <input type="radio" name="invoice" checked={selectedTax === 'new'} onChange={() => setTaxChoice('new')} />
                      <span>Nhập thông tin hoá đơn mới</span>
                    </label>
                  </div>
                )}
                {selectedTax === 'new' && <TaxFields value={tax} onChange={setTaxDraft} />}
              </>
            )}
          </section>
        </div>
        <div className="order-sidebar">
          <Cart items={cart} subtotal={subtotal} onChangeQuantity={onChangeQuantity} onRemoveItem={onRemoveItem} />
          <div className="card order-total">
            <div><span>Tổng tạm tính</span><strong><Money amount={subtotal} /></strong></div>
            <button className="btn btn-primary" type="submit" disabled={!canSubmit || saving}>
              <Icon name="check" /> {saving ? 'Đang tạo…' : 'Tạo đơn'}
            </button>
          </div>
          {error && <p className="alert alert-error order-submit-error" ref={errorRef} tabIndex={-1} role="alert">{error}</p>}
        </div>
      </fieldset>
    </form>
  );
}

function Cart({ items, subtotal, onChangeQuantity, onRemoveItem }: {
  items: CartItem[];
  subtotal: number;
  onChangeQuantity: (id: number, delta: number) => void;
  onRemoveItem: (id: number) => void;
}) {
  return (
    <section className="card flow-card order-cart">
      <h2>Giỏ hàng</h2>
      {items.length ? (
        <>
          <ul className="record-list">
            {items.map(({ product, quantity }) => (
              <li className="cart-item" key={product.variantId}>
                <div>
                  <strong>{product.productName}</strong>
                  {product.variantName && <p className="muted">{product.variantName}</p>}
                  <p className="muted small"><Money amount={product.price} /> / sản phẩm</p>
                  {product.stock <= 0 ? <p className="stock-warning">Sản phẩm đang hết hàng.</p> :
                    quantity > product.stock && <p className="stock-warning">Số lượng vượt tồn kho ({product.stock}).</p>}
                </div>
                <strong className="cart-line-total"><Money amount={product.price * quantity} /></strong>
                <div className="quantity-stepper" role="group" aria-label={`Số lượng ${product.productName}`}>
                  <button className="btn" type="button" disabled={quantity <= 1} aria-label="Giảm số lượng" onClick={() => onChangeQuantity(product.variantId, -1)}>−</button>
                  <output>{quantity}</output>
                  <button className="btn" type="button" aria-label="Tăng số lượng" onClick={() => onChangeQuantity(product.variantId, 1)}>+</button>
                </div>
                <button className="btn btn-ghost cart-remove" type="button" aria-label={`Xoá ${product.productName}`} onClick={() => onRemoveItem(product.variantId)}>Xoá</button>
              </li>
            ))}
          </ul>
          <div className="cart-subtotal"><span>Tạm tính</span><strong><Money amount={subtotal} /></strong></div>
        </>
      ) : <p className="muted">Chưa có sản phẩm trong giỏ.</p>}
    </section>
  );
}

function OrderSuccess({ receipt, onRestart }: { receipt: OrderReceipt; onRestart: () => void }) {
  const { order, items, address, paymentMethod } = receipt;
  const [notice, setNotice] = useState('');
  const [copyError, setCopyError] = useState(false);
  const clearNotice = useCallback(() => setNotice(''), []);
  const date = order.orderDate ? new Date(order.orderDate) : null;
  const month = date && !Number.isNaN(date.valueOf())
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}` : currentMonth();
  const orderSearch = new URLSearchParams({ keyword: order.code, month });
  const shareText = [
    `Mã đơn: ${order.code}`,
    ...items.map(({ product, quantity }) => `- ${product.productName}${product.variantName ? ` (${product.variantName})` : ''} × ${quantity}`),
    `Tổng tiền: ${formatMoneyAmount(order.totalAmount)} ₫`,
    `Giao đến: ${address.fullName} · ${address.phoneNumber} · ${addressLine(address)}`,
    `Thanh toán: ${PAYMENT_LABELS[paymentMethod]}`,
  ].join('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopyError(false);
      setNotice('Đã sao chép thông tin đơn.');
    } catch {
      setCopyError(true);
    }
  }

  return (
    <section className="card flow-card order-success">
      <span className="icon-tile"><Icon name="check" /></span>
      <h1>Tạo đơn thành công</h1>
      <p>Mã đơn <strong>{order.code}</strong></p>
      <p className="success-total"><Money amount={order.totalAmount} /></p>
      <button type="button" className="btn btn-primary" onClick={copy}>Sao chép thông tin đơn</button>
      {copyError && (
        <label className="field">
          <span>Chọn nội dung bên dưới để sao chép</span>
          <textarea value={shareText} readOnly rows={6} onFocus={(event) => event.target.select()} />
        </label>
      )}
      <div className="inline-actions">
        <Link className="btn btn-secondary" to={`/orders?${orderSearch}`}>Xem đơn</Link>
        <button type="button" className="btn" onClick={onRestart}>Tạo đơn khác</button>
      </div>
      <Toast message={notice} onDismiss={clearNotice} />
    </section>
  );
}
