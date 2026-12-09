import { useEffect, useRef, useState } from 'react';
import { api, type BuyerType, type TaxInformationInput, type TaxLookupResult } from '../api';
import Icon from './Icon';

export type TaxDraft = Required<TaxInformationInput>;

export function newTaxDraft(buyerType: BuyerType = 'company'): TaxDraft {
  return { buyerType, taxCode: '', name: '', address: '', email: '', buyerName: '' };
}

export function taxInput(draft: TaxDraft): TaxInformationInput {
  const email = draft.email.trim();
  const buyerName = draft.buyerName.trim();
  return {
    buyerType: draft.buyerType,
    taxCode: draft.taxCode.trim(),
    name: draft.name.trim(),
    address: draft.address.trim(),
    ...(email ? { email } : {}),
    ...(buyerName ? { buyerName } : {}),
  };
}

export function validTax(draft: TaxInformationInput) {
  return Boolean(draft.taxCode && draft.name && draft.address);
}

export default function TaxFields({ value, onChange, companyOnly = false }: {
  value: TaxDraft;
  onChange: (value: TaxDraft) => void;
  companyOnly?: boolean;
}) {
  const [lookup, setLookup] = useState<TaxLookupResult>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  const latest = useRef(value);
  const taxCode = value.taxCode.trim();
  const canLookup = /^\d{10}(?:-?\d{3})?$/.test(taxCode);

  useEffect(() => () => request.current?.abort(), []);

  function change(next: TaxDraft) {
    latest.current = next;
    onChange(next);
  }

  async function searchTax() {
    if (!canLookup || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setLookup(undefined);
    setError('');
    try {
      const result = await api<TaxLookupResult>(`/tax-lookup/${encodeURIComponent(taxCode)}`, {
        signal: controller.signal,
      }, { authenticated: false });
      if (controller.signal.aborted) return;
      setLookup(result);
      if (result.found) change({
        ...latest.current,
        name: result.name || latest.current.name,
        address: result.address || latest.current.address,
      });
    } catch {
      if (!controller.signal.aborted) setError('Không tra cứu được mã số thuế. Bạn có thể nhập thông tin thủ công.');
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending(false);
      }
    }
  }

  return (
    <div className="tax-fields">
      {!companyOnly && (
        <label className="field">
          <span>Đối tượng xuất hoá đơn</span>
          <select value={value.buyerType} onChange={(event) => change({ ...value, buyerType: event.target.value as BuyerType })}>
            <option value="company">Doanh nghiệp</option>
            <option value="individual">Cá nhân</option>
          </select>
        </label>
      )}
      <div className="tax-lookup">
        <label className="field">
          <span>Mã số thuế</span>
          <input value={value.taxCode} required onChange={(event) => {
            request.current?.abort();
            request.current = null;
            setPending(false);
            setLookup(undefined);
            setError('');
            change({ ...value, taxCode: event.target.value });
          }} />
        </label>
        <button className="btn btn-secondary" type="button" disabled={!canLookup || pending} onClick={searchTax}>
          <Icon name="search" /> {pending ? 'Đang tra…' : 'Tra cứu'}
        </button>
      </div>
      <p className="muted small tax-note">Dữ liệu tham khảo, có thể chậm khoảng 1 tháng.</p>
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {lookup && !lookup.found && <p className="muted small tax-note" role="status">{lookup.note || 'Không tìm thấy mã số thuế. Bạn có thể nhập thông tin thủ công.'}</p>}
      {lookup?.active === false && (
        <p className="alert alert-warning" role="status">
          Doanh nghiệp không còn hoạt động theo dữ liệu Cục Thuế{lookup.status ? ` (${lookup.status})` : ''}.
        </p>
      )}
      <label className="field">
        <span>{value.buyerType === 'company' ? 'Tên công ty' : 'Họ tên trên hoá đơn'}</span>
        <input value={value.name} onChange={(event) => change({ ...value, name: event.target.value })} required />
      </label>
      <label className="field">
        <span>Địa chỉ xuất hoá đơn</span>
        <input value={value.address} onChange={(event) => change({ ...value, address: event.target.value })} required />
      </label>
      <label className="field">
        <span>Email nhận hoá đơn (không bắt buộc)</span>
        <input type="email" value={value.email} onChange={(event) => change({ ...value, email: event.target.value })} />
      </label>
      {!companyOnly && value.buyerType === 'company' && (
        <label className="field">
          <span>Tên người mua (không bắt buộc)</span>
          <input value={value.buyerName} onChange={(event) => change({ ...value, buyerName: event.target.value })} />
        </label>
      )}
    </div>
  );
}
