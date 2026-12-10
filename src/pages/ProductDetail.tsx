import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { STOREFRONT_URL, type OrderVariant, type PublicProduct } from '../api';
import { productImages, productPricing, productVariants } from '../catalog';
import Icon from '../components/Icon';
import Money from '../components/Money';
import ProductDescription from '../components/ProductDescription';
import ProductImage from '../components/ProductImage';
import Toast from '../components/Toast';
import { formatMoneyAmount, formatNumber } from '../format';
import { useSalesQuery } from '../useSalesQuery';
import '../catalog.css';

export default function ProductDetail() {
  const { slug } = useParams();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const customerId = params.get('customerId');
  const listSearch = (state as { catalogSearch?: string } | null)?.catalogSearch
    ?? (customerId ? new URLSearchParams({ customerId }).toString() : '');
  const product = useSalesQuery<{ data: PublicProduct }>(slug ? `/products/slug/${encodeURIComponent(slug)}` : null, false);

  useEffect(() => window.scrollTo(0, 0), [slug]);

  return (
    <section>
      <Link className="section-link back-link" to={{ pathname: '/products', search: listSearch }}><Icon name="left" /> Sản phẩm</Link>
      {product.loading && (
        <div className="card product-detail-hero" role="status">
          <span className="sr-only">Đang tải chi tiết sản phẩm…</span>
          <span className="skeleton catalog-image" aria-hidden="true" />
          <div className="catalog-card-body" aria-hidden="true">
            <span className="skeleton skeleton-line" />
            <span className="skeleton skeleton-line skeleton-short" />
          </div>
        </div>
      )}
      {product.error && (
        <p className="alert alert-error catalog-error" role="alert">
          {product.error} <button className="btn" type="button" onClick={product.reload}>Thử lại</button>
        </p>
      )}
      {product.data && <ProductDetails key={product.data.data.slug} product={product.data.data} customerId={customerId} />}
    </section>
  );
}

function ProductDetails({ product, customerId }: { product: PublicProduct; customerId: string | null }) {
  const navigate = useNavigate();
  const variantDialog = useRef<HTMLDialogElement>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [notice, setNotice] = useState('');
  const [manualCopy, setManualCopy] = useState('');
  const clearNotice = useCallback(() => setNotice(''), []);

  const images = productImages(product);
  const variants = productVariants(product);
  const { min, max, base } = productPricing(variants);
  const purchasable = variants.flatMap(({ variantId, variantName, price, basePrice, stock }): OrderVariant[] =>
    price === null || variantId === undefined ? [] : [{
      variantId, variantName, price, basePrice, stock,
      productId: product.productId, productName: product.productName, image: images[0] ?? null,
    }],
  );
  const storefront = `${STOREFRONT_URL}/productdetail/${encodeURIComponent(product.slug)}`;
  const shareText = [
    product.productName,
    ...variants.map(({ variantName, price }) =>
      `- ${variantName || 'Mặc định'}: ${price === null ? 'Chưa có giá' : `${formatMoneyAmount(price)} ₫`}`),
    storefront,
  ].join('\n');

  function createOrder(variant: OrderVariant) {
    variantDialog.current?.close();
    const search = new URLSearchParams({ variantId: String(variant.variantId) });
    if (customerId) search.set('customerId', customerId);
    navigate({ pathname: '/orders/new', search: search.toString() }, { state: { variant } });
  }

  async function copy(text: string, message: string) {
    try {
      await navigator.clipboard.writeText(text);
      setManualCopy('');
      setNotice(message);
    } catch {
      setManualCopy(text);
    }
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: product.productName, url: storefront });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    await copy(storefront, 'Đã sao chép link sản phẩm.');
  }

  return (
    <div className="product-detail">
      <div className="card product-detail-hero">
        <div className="product-gallery">
          <ProductImage src={images[activeImage] ?? null} alt={product.productName} eager />
          {images.length > 1 && (
            <div className="product-thumbnails" role="group" aria-label="Ảnh sản phẩm">
              {images.map((image, index) => (
                <button key={image} className="product-thumbnail" type="button" aria-label={`Xem ảnh ${index + 1}`}
                  aria-pressed={index === activeImage} onClick={() => setActiveImage(index)}>
                  <ProductImage src={image} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="product-heading">
          {product.category && <span className="meta-chip">{product.category.categoryName}</span>}
          <h1>{product.productName}</h1>
          <div className="catalog-price">
            {min === null ? <span className="muted">Chưa có giá</span> : (
              <strong><Money amount={min} />{max !== null && min !== max && <> – <Money amount={max} /></>}</strong>
            )}
            {base !== null && <del><Money amount={base} /></del>}
          </div>
          {!purchasable.length && <p className="muted small">Chưa có phân loại có giá để tạo đơn.</p>}
        </div>
      </div>

      <section className="card product-variants">
        <h2>Phân loại</h2>
        {variants.length ? (
          <table className="product-variants-table" aria-label="Giá và tồn kho theo phân loại">
            <thead><tr><th scope="col">Tên</th><th scope="col">Giá bán</th><th scope="col">Tồn kho</th></tr></thead>
            <tbody>
              {variants.map(({ variantId, variantName, price, basePrice, stock }, index) => (
                <tr key={variantId ?? index}>
                  <th scope="row">{variantName || 'Mặc định'}</th>
                  <td>
                    {price === null ? <span className="muted">Chưa có giá</span> : <Money amount={price} />}
                    {price !== null && basePrice !== null && basePrice > price && (
                      <del aria-label={`Giá gốc ${formatMoneyAmount(basePrice)} đồng`}><Money amount={basePrice} /></del>
                    )}
                  </td>
                  <td>{stock <= 0 ? <span className="badge badge-danger">Hết hàng</span> : formatNumber(stock)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted">Chưa có phân loại.</p>}
      </section>

      <ProductDescription title="Mô tả ngắn" html={product.shortDescription} />
      <ProductDescription title="Mô tả chi tiết" html={product.longDescription} />

      {manualCopy && (
        <label className="card field product-copy-field">
          <span>Chọn nội dung bên dưới để sao chép</span>
          <textarea value={manualCopy} readOnly rows={4} ref={(element) => {
            if (element) { element.focus(); element.select(); }
          }} />
        </label>
      )}

      <div className="card product-actions">
        <button type="button" className="btn btn-accent product-order-button" disabled={!purchasable.length}
          onClick={() => purchasable.length === 1 ? createOrder(purchasable[0]) : variantDialog.current?.showModal()}>
          Tạo đơn với sản phẩm này
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => copy(storefront, 'Đã sao chép link sản phẩm.')}>Sao chép link</button>
        <button type="button" className="btn btn-secondary" onClick={share}>Chia sẻ</button>
        <button type="button" className="btn btn-secondary" onClick={() => copy(shareText, 'Đã sao chép thông tin sản phẩm.')}>Sao chép thông tin</button>
      </div>

      <dialog className="card product-variant-dialog" ref={variantDialog} aria-labelledby="choose-variant-title">
        <div className="section-head">
          <h2 id="choose-variant-title">Chọn phân loại</h2>
          <button type="button" className="btn" onClick={() => variantDialog.current?.close()}>Đóng</button>
        </div>
        <div className="product-variant-options">
          {purchasable.map((variant) => (
            <button className="btn" type="button" key={variant.variantId} onClick={() => createOrder(variant)}>
              <span>{variant.variantName || 'Mặc định'}</span>
              <Money amount={variant.price} />
            </button>
          ))}
        </div>
      </dialog>
      <Toast message={notice} onDismiss={clearNotice} />
    </div>
  );
}
