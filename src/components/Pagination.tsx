import type { SalesPage } from '../api';

export default function Pagination({
  meta: { page, totalPages },
  onPageChange,
}: {
  meta: SalesPage<unknown>['meta'];
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pager" aria-label="Phân trang">
      <button type="button" className="btn btn-sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        ← Trước
      </button>
      <span className="muted">Trang {page}/{totalPages}</span>
      <button type="button" className="btn btn-sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Sau →
      </button>
    </nav>
  );
}
