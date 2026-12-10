import { fileUrl, type PublicProduct } from './api';

export function productVariants(product: PublicProduct) {
  return product.variants.filter((variant) => !variant.deletedAt).map((variant) => ({
    variantId: variant.variantId ?? variant.productDetailId,
    variantName: variant.variantName ?? variant.name ?? null,
    price: variant.price ?? null,
    basePrice: variant.basePrice ?? null,
    stock: (variant.inventory ?? []).reduce((total, { stockQuantity }) => total + stockQuantity, 0),
  }));
}

export function productPricing(variants: ReturnType<typeof productVariants>) {
  const prices = variants.flatMap(({ price }) => price === null ? [] : [price]);
  if (!prices.length) return { min: null, max: null, base: null };
  const min = Math.min(...prices);
  const discounted = variants.find(({ price, basePrice }) => price === min && basePrice !== null && basePrice > min);
  return { min, max: Math.max(...prices), base: discounted?.basePrice ?? null };
}

export function productImages(product: PublicProduct) {
  const images = [
    product.image,
    product.images.find(({ isPrimary }) => isPrimary)?.imageUrl,
    ...product.images.map(({ imageUrl }) => imageUrl),
  ].map(fileUrl).filter((url): url is string => url !== null);
  return [...new Set(images)];
}
