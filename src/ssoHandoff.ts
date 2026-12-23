/** Nhận phiên đăng nhập do kidoedu.edu.vn/login chuyển sang qua cookie ngắn hạn kido_sso. */
import { TOKEN_KEY } from './api';
import { accessError, decode } from './auth';

const COOKIE_NAME = 'kido_sso';

export function consumeSsoHandoff(): void {
  let token: string;
  try {
    const entry = document.cookie.split(';').find((c) => c.trim().startsWith(`${COOKIE_NAME}=`));
    if (entry === undefined) return;
    token = entry.trim().slice(COOKIE_NAME.length + 1);
  } catch {
    return;
  }

  try {
    document.cookie = `${COOKIE_NAME}=; Domain=kidoedu.edu.vn; Path=/; Max-Age=0; Secure; SameSite=Strict`;
  } catch {
    // Trình duyệt chặn cookie: bỏ qua, cookie tự hết hạn sau 60s.
  }

  try {
    const claims = decode(token);
    if (!claims || accessError(claims)) return;
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Trình duyệt chặn localStorage: giữ nguyên trạng thái hiện tại.
  }
}
