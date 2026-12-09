/** Gọi Kiduedu_BE. Token JWT lưu ở localStorage, hết hạn / 401 → về trang đăng nhập. */
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
export const STOREFRONT_URL = (import.meta.env.VITE_STOREFRONT_URL || 'https://kidoedu.vn').replace(/\/+$/, '');
export const TOKEN_KEY = 'kidoedu_sales_token';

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

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);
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
