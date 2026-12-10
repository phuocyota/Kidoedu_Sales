import { useState } from 'react';
import Icon from './Icon';

export default function ProductImage({ src, alt = '', eager = false }: { src: string | null; alt?: string; eager?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  return (
    <span className="catalog-image">
      {src && src !== failedSrc ? (
        <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailedSrc(src)} />
      ) : (
        <span className="catalog-placeholder" role={alt ? 'img' : undefined} aria-label={alt ? 'Không có ảnh sản phẩm' : undefined}>
          <Icon name="image" />
        </span>
      )}
    </span>
  );
}
