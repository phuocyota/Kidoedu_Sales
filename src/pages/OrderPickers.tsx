import { useEffect, useState } from 'react';
import type { SalesCustomer, SalesCustomerDetail, SalesPage, SalesProduct } from '../api';
import CustomerAvatar from '../components/CustomerAvatar';
import Icon from '../components/Icon';
import Money from '../components/Money';
import Pagination from '../components/Pagination';
import { formatNumber } from '../format';
import { useSalesQuery } from '../useSalesQuery';

function usePicker<T>(resource: 'customers' | 'products') {
  const [input, setInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const term = input.trim();
  useEffect(() => {
    if (term === keyword) return;
    const timer = window.setTimeout(() => {
      setKeyword(term);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [term, keyword]);
  const params = new URLSearchParams({ keyword, page: String(page), limit: '10' });
  const waiting = term !== keyword;
  const query = useSalesQuery<SalesPage<T>>(waiting ? null : `/sales/me/${resource}?${params}`);
  return { ...query, loading: waiting || query.loading, input, setInput, setPage };
}

function PickerSearch({ label, placeholder, value, onChange }: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="search-field">
      <Icon name="search" />
      <input type="search" aria-label={label} placeholder={placeholder} value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }} />
    </div>
  );
}

function PickerError({ error, retry }: { error: string; retry: () => void }) {
  return <p className="alert alert-error" role="alert">{error} <button className="btn" type="button" onClick={retry}>Thử lại</button></p>;
}

export function CustomerPicker({ customer, loading, error, retry, onSelect }: {
  customer?: SalesCustomerDetail;
  loading: boolean;
  error?: string;
  retry: () => void;
  onSelect: (customerId: number) => void;
}) {
  const [choosing, setChoosing] = useState(false);
  return (
    <>
      {loading && <p className="muted" role="status">Đang tải khách hàng…</p>}
      {error && <PickerError error={error} retry={retry} />}
      {customer && (
        <div className="selected-customer">
          <CustomerAvatar name={customer.fullName} />
          <div><strong>{customer.fullName}</strong><p className="muted">{customer.phone}</p></div>
          <button className="btn btn-secondary" type="button" aria-expanded={choosing} onClick={() => setChoosing(!choosing)}>
            {choosing ? 'Đóng' : 'Đổi khách'}
          </button>
        </div>
      )}
      {(choosing || (!customer && !loading)) && <CustomerResults onSelect={(customerId) => {
        setChoosing(false);
        onSelect(customerId);
      }} />}
    </>
  );
}

function CustomerResults({ onSelect }: { onSelect: (customerId: number) => void }) {
  const query = usePicker<SalesCustomer>('customers');
  return (
    <div className="picker-results">
      <PickerSearch label="Tìm khách của tôi" placeholder="Tìm theo tên, SĐT hoặc email" value={query.input} onChange={query.setInput} />
      {query.loading && <p className="muted" role="status">Đang tải danh sách khách…</p>}
      {query.error && <PickerError error={query.error} retry={query.reload} />}
      {query.data && (query.data.data.length ? (
        <>
          <ul className="record-list">
            {query.data.data.map((customer) => (
              <li key={customer.customerId}>
                <button className="customer-choice" type="button" onClick={() => onSelect(customer.customerId)}>
                  <CustomerAvatar name={customer.fullName} />
                  <span><strong>{customer.fullName}</strong><span className="muted">{customer.phone}</span></span>
                  <Icon name="right" />
                </button>
              </li>
            ))}
          </ul>
          <Pagination meta={query.data.meta} onPageChange={query.setPage} />
        </>
      ) : <p className="muted">Không tìm thấy khách hàng.</p>)}
    </div>
  );
}

export type PricedProduct = SalesProduct & { price: number };

export function ProductPicker({ onAdd }: { onAdd: (product: PricedProduct) => void }) {
  const query = usePicker<SalesProduct>('products');
  return (
    <div className="picker-results">
      <PickerSearch label="Tìm sản phẩm" placeholder="Tìm theo tên hoặc mã vạch" value={query.input} onChange={query.setInput} />
      {query.loading && <p className="muted" role="status">Đang tải sản phẩm…</p>}
      {query.error && <PickerError error={query.error} retry={query.reload} />}
      {query.data && (query.data.data.length ? (
        <>
          <ul className="record-list">
            {query.data.data.map((product) => {
              const { price, basePrice } = product;
              return (
                <li className="product-result" key={product.variantId}>
                  {product.image ? <img className="product-image" src={product.image} alt="" loading="lazy" /> : (
                    <span className="product-image icon-tile"><Icon name="orders" /></span>
                  )}
                  <div className="product-description">
                    <strong>{product.productName}</strong>
                    {product.variantName && <p className="muted">{product.variantName}</p>}
                    <div className="product-price">
                      {price === null ? <span className="muted">Chưa có giá</span> : <strong><Money amount={price} /></strong>}
                      {price !== null && basePrice !== null && basePrice > price && <del className="muted"><Money amount={basePrice} /></del>}
                    </div>
                    {product.stock <= 0 ? <span className="badge badge-warning">Hết hàng</span> : <span className="muted small">Tồn {formatNumber(product.stock)}</span>}
                  </div>
                  <button className="icon-button product-add" type="button" disabled={price === null}
                    aria-label={`Thêm ${product.productName}${product.variantName ? ` (${product.variantName})` : ''} vào giỏ`}
                    onClick={() => { if (price !== null) onAdd({ ...product, price }); }}>
                    <Icon name="plus" />
                  </button>
                </li>
              );
            })}
          </ul>
          <Pagination meta={query.data.meta} onPageChange={query.setPage} />
        </>
      ) : <p className="muted">Không tìm thấy sản phẩm.</p>)}
    </div>
  );
}
