import type { ReactNode } from 'react';
import Icon from './Icon';

export function ListSkeleton({ label, kind = 'customers' }: { label: string; kind?: 'customers' | 'orders' }) {
  return (
    <div className="list-skeleton" role="status">
      <span className="sr-only">{label}</span>
      <div className={`skeleton-rows skeleton-${kind}`} aria-hidden="true">
        {[0, 1, 2].map((row) => (
          <div className="card skeleton-row" key={row}>
            {kind === 'customers' && <span className="skeleton skeleton-avatar" />}
            <div className="skeleton-lines">
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line skeleton-short" />
            </div>
            <span className="skeleton skeleton-pill" />
            <div className="skeleton-meta">
              <span className="skeleton" /><span className="skeleton" /><span className="skeleton" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyList({ icon, message, children }: {
  icon: 'customers' | 'orders' | 'products' | 'search';
  message: string;
  children?: ReactNode;
}) {
  return (
    <div className="card empty">
      <span className="icon-tile" aria-hidden="true"><Icon name={icon} /></span>
      <p>{message}</p>
      {children}
    </div>
  );
}
