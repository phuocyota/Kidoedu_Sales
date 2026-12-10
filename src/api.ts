/** Gọi Kiduedu_BE. Token JWT lưu ở localStorage, hết hạn / 401 → về trang đăng nhập. */
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
export const STOREFRONT_URL = (import.meta.env.VITE_STOREFRONT_URL || 'https://kidoedu.edu.vn').replace(/\/+$/, '');
export const TOKEN_KEY = 'kidoedu_sales_token';

export function fileUrl(path?: string | null): string | null {
  const value = path?.trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  if (/^[a-z][a-z\d+.-]*:|^[/\\]{2}|\\/i.test(value)) return null;
  const origin = new URL(API_URL || '/', window.location.origin).origin;
  return `${origin}${value.startsWith('/') ? '' : '/'}${value}`;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

let onUnauthorized: () => void = () => {};
export function setUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn;
}

export async function api<T>(path: string, init: RequestInit = {}, options = { authenticated: true }): Promise<T> {
  const token = options.authenticated ? localStorage.getItem(TOKEN_KEY) : null;
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    const msg = data && typeof data === 'object' && 'message' in data ? (data as { message: unknown }).message : null;
    throw new ApiError(
      Array.isArray(msg) ? msg.join(', ') : String(msg ?? `Lỗi ${res.status}`),
      res.status,
    );
  }
  return data as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export interface SalesKpi {
  month: string;
  newCustomers: number;
  totalCustomers: number;
  orders: number;
  completedOrders: number;
  revenue: number;
  pendingRevenue: number;
}

export interface SalesReferral {
  customerId: number;
  fullName: string;
  phone: string;
  email: string | null;
  referredAt: string;
}

export interface SalesCustomer extends SalesReferral {
  orderCount: number;
  revenue: number;
  lastOrderAt: string | null;
}

export interface SalesOrder {
  id: number;
  code: string;
  orderDate: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string | null;
  totalAmount: number;
  customerId: number;
  customerName: string;
  customerPhone: string;
}

export interface SalesPage<T> {
  data: T[];
  meta: {
    totalItems: number;
    totalPages: number;
    page: number;
    limit: number;
  };
}

export interface SalesOrderPage extends SalesPage<SalesOrder> {
  month: string;
}

export type CustomerType = 'individual' | 'business';
export type BuyerType = 'company' | 'individual';

export interface ShippingAddress {
  fullName: string;
  phoneNumber: string;
  street: string;
  ward: string;
  district: string;
  city: string;
}

export interface CustomerAddress extends ShippingAddress {
  id: number;
  label?: string | null;
  isDefault: boolean;
}

export interface TaxInformationInput {
  buyerType: BuyerType;
  name: string;
  taxCode: string;
  address: string;
  email?: string;
  buyerName?: string;
}

export interface TaxInformation extends Omit<TaxInformationInput, 'email' | 'buyerName'> {
  id: number;
  email?: string | null;
  buyerName?: string | null;
  isDefault: boolean;
}

export interface SalesCustomerDetail extends SalesReferral {
  customerType: CustomerType;
  addresses: CustomerAddress[];
  taxInformation: TaxInformation[];
  recentOrders: Pick<SalesOrder, 'id' | 'code' | 'orderDate' | 'status' | 'paymentStatus' | 'totalAmount'>[];
}

export interface CreateCustomerInput {
  fullName: string;
  phone: string;
  email?: string;
  customerType: CustomerType;
  address?: ShippingAddress & { label?: string };
  taxInformation?: TaxInformationInput;
}

export interface TaxLookupResult {
  found: boolean;
  taxCode: string;
  name?: string;
  address?: string;
  status?: string;
  active?: boolean;
  note?: string;
}

export interface SalesProduct {
  variantId: number;
  productId: number;
  productName: string;
  variantName: string | null;
  image: string | null;
  barcode: string | null;
  price: number | null;
  basePrice: number | null;
  stock: number;
}

type ProductCategory = { categoryId: number; categoryName: string };

export interface PublicProduct {
  productId: number;
  productName: string;
  slug: string;
  image: string | null;
  images: { imageUrl: string; isPrimary: boolean }[];
  category: ProductCategory | null;
  shortDescription: string | null;
  longDescription?: string | null;
  variants: PublicProductVariant[];
}

export interface PublicProductVariant {
  variantId: number;
  variantName: string | null;
  productDetailId?: number;
  name?: string | null;
  barcode: string | null;
  deletedAt: string | null;
  price: number | null;
  basePrice: number | null;
  inventory: { warehouseId: number; stockQuantity: number }[];
  attributes?: unknown;
}

export interface PublicProductPage {
  data: PublicProduct[];
  meta: { total: number; page: number; limit: number; last_page: number };
}

export interface PublicCategory extends ProductCategory {
  parent: ProductCategory | null;
  children: PublicCategory[];
}

export type OrderVariant = Omit<SalesProduct, 'barcode' | 'price'> & { price: number };

export type SalesPaymentMethod = 'cod' | 'vietqr';

export type CreateSalesOrderInput = {
  customerId: number;
  items: { variantId: number; quantity: number }[];
  paymentMethod: SalesPaymentMethod;
  invoice?: { taxInformationId: number } | TaxInformationInput;
} & (
  | { customerAddressId: number; address?: never }
  | { customerAddressId?: never; address: Omit<ShippingAddress, 'fullName' | 'phoneNumber'> & { full_name: string; phone_number: string } }
);

export interface CreateSalesOrderResult {
  order: Pick<SalesOrder, 'id' | 'code' | 'totalAmount' | 'status'> & {
    orderDate?: string;
    subtotal: number;
    discountAmount: number;
  };
}
