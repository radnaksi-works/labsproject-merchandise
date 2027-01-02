import { PRODUCT_BY_SLUG } from '../data/products';
import type { CartLine, CheckoutCustomer, PendingOrderRecord } from '../types/cart';
import { idr, type Product, type SizeCode } from '../types/catalog';
import { MAX_LINE_QTY } from './cartStorage';

const PENDING_ORDER_KEY = 'wisperia-2027-pending-order-v1';
const PENDING_ORDER_TTL_MS = 24 * 60 * 60 * 1000;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function resolveProduct(
  slug: string,
  catalogMap?: Readonly<Record<string, Product>>,
): Product | undefined {
  if (catalogMap && Object.prototype.hasOwnProperty.call(catalogMap, slug)) {
    return catalogMap[slug];
  }
  if (Object.prototype.hasOwnProperty.call(PRODUCT_BY_SLUG, slug)) {
    return PRODUCT_BY_SLUG[slug as keyof typeof PRODUCT_BY_SLUG];
  }
  return undefined;
}

export function getSafeMidtransRedirectUrl(url: string | undefined): string | null {
  if (!url) {
    return null;
  }
  try {
    const parsed = new URL(url);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'app.midtrans.com' || parsed.hostname === 'app.sandbox.midtrans.com')
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function parseCustomer(raw: unknown): CheckoutCustomer | null {
  if (!isRecord(raw)) {
    return null;
  }
  if (
    typeof raw.fullName !== 'string' ||
    typeof raw.email !== 'string' ||
    typeof raw.phone !== 'string'
  ) {
    return null;
  }
  const fulfillment = raw.fulfillment === 'buyer-courier' ? 'buyer-courier' : 'pickup';
  return {
    fullName: raw.fullName.slice(0, 80),
    email: raw.email.slice(0, 120),
    phone: raw.phone.slice(0, 24),
    instagram: typeof raw.instagram === 'string' ? raw.instagram.slice(0, 40) : '',
    fulfillment,
    pickupNote: typeof raw.pickupNote === 'string' ? raw.pickupNote.slice(0, 120) : '',
  };
}

function parseItems(
  raw: unknown,
  catalogMap?: Readonly<Record<string, Product>>,
): CartLine[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const lines: CartLine[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) {
      continue;
    }
    const slug = entry.productSlug;
    const size = entry.size;
    const quantity = entry.quantity;
    if (typeof slug !== 'string') {
      continue;
    }
    const product = resolveProduct(slug, catalogMap);
    if (!product) {
      continue;
    }
    if (typeof size !== 'string' || !product.sizes.some((allowed) => allowed === size)) {
      continue;
    }
    if (typeof quantity !== 'number' || !Number.isFinite(quantity)) {
      continue;
    }
    const qty = Math.min(MAX_LINE_QTY, Math.floor(quantity));
    if (qty < 1) {
      continue;
    }
    lines.push({ productSlug: slug, size: size as SizeCode, quantity: qty });
  }
  return lines;
}

export function loadPendingOrder(
  catalogMap?: Readonly<Record<string, Product>>,
): PendingOrderRecord | null {
  try {
    const raw = window.localStorage.getItem(PENDING_ORDER_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return null;
    }
    const orderCode = typeof parsed.orderCode === 'string' ? parsed.orderCode : '';
    if (!/^WSP-27-[A-Z0-9]{4,12}$/.test(orderCode)) {
      return null;
    }
    const createdAt = typeof parsed.createdAt === 'number' ? parsed.createdAt : 0;
    if (!Number.isFinite(createdAt) || Date.now() - createdAt > PENDING_ORDER_TTL_MS) {
      window.localStorage.removeItem(PENDING_ORDER_KEY);
      return null;
    }
    const customer = parseCustomer(parsed.customer);
    const items = parseItems(parsed.items, catalogMap);
    if (!customer || items.length === 0) {
      return null;
    }
    const computedTotal = items.reduce((sum, line) => {
      const product = resolveProduct(line.productSlug, catalogMap);
      return sum + (product ? product.retailPriceIdr * line.quantity : 0);
    }, 0);
    const redirectUrl =
      typeof parsed.redirectUrl === 'string'
        ? (getSafeMidtransRedirectUrl(parsed.redirectUrl) ?? '')
        : '';

    return {
      orderCode,
      createdAt,
      totalIdr: idr(computedTotal),
      customer,
      items,
      redirectUrl,
    };
  } catch {
    return null;
  }
}

export function savePendingOrder(order: PendingOrderRecord | null): void {
  try {
    if (!order) {
      window.localStorage.removeItem(PENDING_ORDER_KEY);
      return;
    }
    window.localStorage.setItem(PENDING_ORDER_KEY, JSON.stringify(order));
  } catch {
  }
}
