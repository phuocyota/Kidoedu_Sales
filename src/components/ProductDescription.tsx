import { useMemo } from 'react';
import { fileUrl } from '../api';

const allowedTags = new Set(
  'a abbr b blockquote br caption code dd del div dl dt em h1 h2 h3 h4 h5 h6 hr i img li ol p pre s span strong sub sup table tbody td tfoot th thead tr u ul'.split(' '),
);

function sanitizeHtml(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script, iframe, style, template, object, embed, svg, math, noscript').forEach((element) => element.remove());

  for (const element of doc.body.querySelectorAll('*')) {
    const tag = element.localName;
    if (!allowedTags.has(tag)) {
      element.replaceWith(...element.childNodes);
      continue;
    }
    const href = element.getAttribute('href');
    const src = element.getAttribute('src');
    const alt = element.getAttribute('alt') ?? '';
    for (const { name } of Array.from(element.attributes)) element.removeAttribute(name);
    if (tag === 'a' && href && isWebUrl(href)) element.setAttribute('href', href);
    if (tag === 'img') {
      const image = src && isWebUrl(src) ? fileUrl(src) : null;
      if (!image) {
        element.remove();
        continue;
      }
      element.setAttribute('src', image);
      element.setAttribute('alt', alt);
      element.setAttribute('loading', 'lazy');
    }
  }

  return doc.body.textContent?.trim() || doc.body.querySelector('img') ? doc.body.innerHTML : '';
}

function isWebUrl(value: string) {
  try {
    const { protocol } = new URL(value, window.location.href);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

export default function ProductDescription({ title, html }: { title: string; html: string | null | undefined }) {
  const safeHtml = useMemo(() => html ? sanitizeHtml(html) : '', [html]);
  if (!safeHtml) return null;
  return (
    <section className="card product-description-section">
      <h2>{title}</h2>
      <div className="product-rich-text" dangerouslySetInnerHTML={{ __html: safeHtml }} />
    </section>
  );
}
