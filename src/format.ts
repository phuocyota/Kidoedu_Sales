const money = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
const number = new Intl.NumberFormat('vi-VN');
const date = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const shortDate = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' });
const time = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export const formatMoneyAmount = (n: number) => money.format(n);
export const formatNumber = (n: number) => number.format(n);
export const formatDate = (s: string) => date.format(new Date(s));

export const formatShortDate = (s: string) => shortDate.formatToParts(new Date(s))
  .map(({ type, value }) => type === 'literal' ? '/' : value)
  .join('');
export const phoneHref = (phone: string) => `tel:${phone.replace(/[\s().-]/g, '')}`;

export function formatDateTime(s: string) {
  const value = new Date(s);
  return `${date.format(value)} ${time.format(value)}`;
}

export function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
