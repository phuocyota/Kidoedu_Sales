import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { PublicCategory, PublicProduct, PublicProductPage } from '../api';
import { productImages, productPricing, productVariants } from '../catalog';
import Icon from '../components/Icon';
import { EmptyList } from '../components/ListState';
import Money from '../components/Money';
import Pagination from '../components/Pagination';
import ProductImage from '../components/ProductImage';
import { formatNumber } from '../format';
import { useSalesQuery } from '../useSalesQuery';
import '../catalog.css';

export default function Products() {
  const [params, setParams] = useSearchParams();
  const keyword = params.get('q') ?? '';
  const categoryId = params.get('category_id') ?? '';
  const requestedPage = Number(params.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const customerId = params.get('customerId');
  const [search, setSearch] = useState({ keyword, input: keyword });
  const input = search.keyword === keyword ? search.input : keyword;
  const term = input.trim();
  const controlsRef = useRef<HTMLDivElement>(null);

  useEffect(() => window.scrollTo(0, 0), []);

  useEffect(() => {
    if (term === keyword) return;
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(params);
      if (term) next.set('q', term);
      else next.delete('q');
      next.delete('page');
      setSearch({ keyword: term, input });
      setParams(next, { replace: true });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [input, term, keyword, params, setParams]);

  const categories = useSalesQuery<PublicCategory[]>('/categories', false);
  const roots = categories.data?.filter((category) => category.parent == null) ?? [];
  const queryParams = new URLSearchParams({ page: String(page), limit: '20' });
  if (keyword) queryParams.set('q', keyword);
  if (categoryId) queryParams.set('category_id', categoryId);
  const catalog = useSalesQuery<PublicProductPage>(term !== keyword ? null : `/products?${queryParams}`, false);

  function selectCategory(id: string) {
    const next = new URLSearchParams(params);
    if (id) next.set('category_id', id);
    else next.delete('category_id');
    next.delete('page');
    setParams(next, { replace: true });
  }

  function changePage(nextPage: number) {
    const next = new URLSearchParams(params);
    if (nextPage === 1) next.delete('page');
    else next.set('page', String(nextPage));
    setParams(next, { replace: true });
    controlsRef.current?.scrollIntoView({ block: 'start' });
  }

  return (
    <section className="catalog">
      <div className="page-head"><h1>Sản phẩm</h1></div>
      <div className="catalog-controls" ref={controlsRef}>
        <div className="search-field catalog-search">
          <Icon name="search" />
          <input type="search" aria-label="Tìm sản phẩm" placeholder="Nhập tên sản phẩm…" value={input}
            onChange={(event) => setSearch({ keyword, input: event.target.value })} />
        </div>
        <div className="catalog-chips" role="group" aria-label="Lọc theo danh mục">
          <button className="btn" type="button" aria-pressed={!categoryId} onClick={() => selectCategory('')}>Tất cả</button>
          {roots.map((category) => (
            <button className="btn" type="button" key={category.categoryId} aria-pressed={categoryId === String(category.categoryId)}
              onClick={() => selectCategory(String(category.categoryId))}>{category.categoryName}</button>
          ))}
        </div>
      </div>
      {categories.error && <p className="alert alert-error catalog-error" role="alert">Không tải được danh mục.
        <button className="btn" type="button" onClick={categories.reload}>Thử lại</button>
      </p>}
      {catalog.error && <p className="alert alert-error catalog-error" role="alert">{catalog.error}
        <button className="btn" type="button" onClick={catalog.reload}>Thử lại</button>
      </p>}
      {(catalog.loading || term !== keyword) && (
        <div role="status">
          <span className="sr-only">Đang tải sản phẩm…</span>
          <div className="catalog-grid" aria-hidden="true">
            {Array.from({ length: 10 }, (_, index) => (
              <div className="card catalog-card" key={index}>
                <span className="skeleton catalog-image" />
                <div className="catalog-card-body">
                  <span className="skeleton skeleton-line" />
                  <span className="skeleton skeleton-line skeleton-short" />
                  <span className="skeleton skeleton-pill" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {catalog.data && (catalog.data.data.length ? (
        <>
          <ul className="catalog-grid" aria-label="Danh sách sản phẩm">
            {catalog.data.data.map((product) => (
              <ProductCard key={product.productId} product={product} customerId={customerId} listSearch={params.toString()} />
            ))}
          </ul>
          <Pagination meta={{
            page: catalog.data.meta.page, limit: catalog.data.meta.limit,
            totalItems: catalog.data.meta.total, totalPages: catalog.data.meta.last_page,
          }} onPageChange={changePage} />
        </>
      ) : (
        <EmptyList icon={keyword || categoryId ? 'search' : 'products'}
          message={keyword || categoryId ? 'Không tìm thấy sản phẩm phù hợp.' : 'Chưa có sản phẩm.'} />
      ))}
    </section>
  );
}

function ProductCard({ product, customerId, listSearch }: { product: PublicProduct; customerId: string | null; listSearch: string }) {
  const variants = productVariants(product);
  const { min, max, base } = productPricing(variants);
  const stock = variants.reduce((total, variant) => total + variant.stock, 0);
  return (
    <li>
      <Link className="card catalog-card" to={{
        pathname: `/products/${encodeURIComponent(product.slug)}`,
        search: customerId ? new URLSearchParams({ customerId }).toString() : '',
      }} state={{ catalogSearch: listSearch }}>
        <ProductImage src={productImages(product)[0] ?? null} />
        <div className="catalog-card-body">
          <h2 className="catalog-card-name">{product.productName}</h2>
          <div className="catalog-price">
            {min === null ? <span className="muted">Chưa có giá</span> : (
              <strong>{min !== max && 'Từ '}<Money amount={min} /></strong>
            )}
            {base !== null && <del><Money amount={base} /></del>}
          </div>
          <div className="catalog-card-meta">
            <span>{formatNumber(variants.length)} phân loại</span>
            {stock <= 0 && <span className="badge badge-danger">Hết hàng</span>}
          </div>
        </div>
      </Link>
    </li>
  );
}
