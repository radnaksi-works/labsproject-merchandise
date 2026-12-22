import { isProductSlug, PRODUCT_BY_SLUG } from '../data/products';
import type { CartLine } from '../types/cart';
import type { SizeCode } from '../types/catalog';

const CART_STORAGE_KEY = 'wisperia-2027-cart-v1';
export const MAX_LINE_QTY = 20;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isValidSizeForProduct = (slug: string, size: unknown): size is SizeCode => {
  if (!isProductSlug(slug) || typeof size !== 'string') {
    return false;
  }
  return PRODUCT_BY_SLUG[slug].sizes.some((s) => s === size);
};

export function loadCartLines(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const merged = new Map<string, CartLine>();
    for (const entry of parsed) {
      if (!isRecord(entry)) {
        continue;
      }
      const slug = entry.productSlug;
      const size = entry.size;
      const quantity = entry.quantity;
      if (typeof slug !== 'string' || !isProductSlug(slug)) {
        continue;
      }
      if (!isValidSizeForProduct(slug, size)) {
        continue;
      }
      if (typeof quantity !== 'number' || !Number.isFinite(quantity)) {
        continue;
      }
      const flooredQty = Math.floor(quantity);
      if (flooredQty < 1) {
        continue;
      }
      const clampedQty = Math.min(MAX_LINE_QTY, flooredQty);
      const key = `${slug}::${size}`;
      const existing = merged.get(key);
      if (existing) {
        merged.set(key, {
          productSlug: slug,
          size,
          quantity: Math.min(MAX_LINE_QTY, existing.quantity + clampedQty),
        });
      } else {
        merged.set(key, { productSlug: slug, size, quantity: clampedQty });
      }
    }
    return Array.from(merged.values());
  } catch {
    return [];
  }
}

export function saveCartLines(lines: readonly CartLine[]): void {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  } catch {
  }
}
