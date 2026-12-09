const vnd = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
const number = new Intl.NumberFormat('vi-VN');
const date = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const time = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export const formatVnd = (n: number) => vnd.format(n);
export const formatNumber = (n: number) => number.format(n);
export const formatDate = (s: string) => date.format(new Date(s));

export function formatDateTime(s: string) {
  const value = new Date(s);
  return `${date.format(value)} ${time.format(value)}`;
}

export function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
