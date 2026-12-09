import type { ShippingAddress } from '../api';

export const ADDRESS_FIELDS = [
  { key: 'fullName', label: 'Người nhận', autoComplete: 'name' },
  { key: 'phoneNumber', label: 'Số điện thoại người nhận', autoComplete: 'tel', type: 'tel' },
  { key: 'street', label: 'Số nhà, đường', autoComplete: 'street-address' },
  { key: 'ward', label: 'Phường/xã', autoComplete: 'address-level3' },
  { key: 'district', label: 'Quận/huyện', autoComplete: 'address-level2' },
  { key: 'city', label: 'Tỉnh/thành', autoComplete: 'address-level1' },
] as const;

export function newAddress(fullName = '', phoneNumber = ''): ShippingAddress {
  return { fullName, phoneNumber, street: '', ward: '', district: '', city: '' };
}

export function addressLine({ street, ward, district, city }: ShippingAddress) {
  return [street, ward, district, city].filter(Boolean).join(', ');
}

export default function AddressFields({ value, onChange }: {
  value: ShippingAddress;
  onChange: (key: keyof ShippingAddress, value: string) => void;
}) {
  return (
    <div className="address-fields">
      {ADDRESS_FIELDS.map((field) => (
        <label className="field" key={field.key}>
          <span>{field.label}</span>
          <input
            type={'type' in field ? field.type : 'text'}
            autoComplete={`shipping ${field.autoComplete}`}
            value={value[field.key]}
            onChange={(event) => onChange(field.key, event.target.value)}
            required
          />
        </label>
      ))}
    </div>
  );
}
