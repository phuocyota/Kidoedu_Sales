import type { SalesPage } from '../api';
import Icon from './Icon';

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
      <button type="button" className="btn" aria-label="Trang trước" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        <Icon name="left" />
      </button>
      <span aria-label={`Trang ${page} trên ${totalPages}`}>{page}/{totalPages}</span>
      <button type="button" className="btn" aria-label="Trang sau" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        <Icon name="right" />
      </button>
    </nav>
  );
}
