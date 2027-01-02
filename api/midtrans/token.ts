import { randomBytes } from 'node:crypto';
import {
  assertSameOrigin,
  consumeCheckoutRateLimit,
  getClientIp,
  isPlainObject,
} from '../_lib/adminAuth.js';
import { createOrder, type StoredOrderItem } from '../_lib/ordersStore.js';
import { getStorefrontConfig } from '../_lib/storefrontStore.js';

interface CatalogSpec {
  readonly name: string;
  readonly priceIdr: number;
  readonly sizes: ReadonlySet<string>;
  readonly soldOutSizes: ReadonlySet<string>;
  readonly soldOut: boolean;
  readonly hidden: boolean;
}

const MAX_RAW_LINES = 25;
const MAX_QTY_PER_SKU = 20;
const MAX_TOTAL_QTY = 50;
const MAX_GROSS_AMOUNT_IDR = 50_000_000;

const ENABLED_INDIVIDUAL_PAYMENTS = [
  'other_qris',
  'gopay',
  'shopeepay',
  'echannel',
  'bni_va',
  'bri_va',
  'permata_va',
] as const;

function asTrimmedString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  if (email.length < 5 || email.length > 120) {
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return false;
  }
  if (
    email.includes('..') ||
    email.startsWith('.') ||
    email.includes('.@') ||
    email.includes('@.')
  ) {
    return false;
  }
  return true;
}

function isValidPhone(phone: string): boolean {
  if (!/^[+(\d][\d\s()-]{7,23}$/.test(phone)) {
    return false;
  }
  const digitCount = phone.replace(/\D/g, '').length;
  return digitCount >= 9 && digitCount <= 15;
}

function generateServerOrderCode(): string {
  return `WSP-27-${randomBytes(4).toString('hex').toUpperCase()}`;
}

export async function POST(request: Request): Promise<Response> {
  try {
    if (!assertSameOrigin(request)) {
      console.error('Checkout blocked due to cross-origin request.');
      return Response.json({ error: 'Cross-origin request rejected.' }, { status: 403 });
    }

    const ip = getClientIp(request);
    const rate = consumeCheckoutRateLimit(ip);
    if (rate.blocked) {
      console.error('Checkout rate-limited for IP:', ip);
      return Response.json(
        { error: 'Too many checkout attempts. Please wait a few minutes and try again.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } },
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: 'Invalid checkout payload.' }, { status: 400 });
    }

    if (!isPlainObject(rawBody)) {
      return Response.json({ error: 'Invalid checkout payload.' }, { status: 400 });
    }

    const storefront = await getStorefrontConfig();
    if (!storefront.poOpen) {
      return Response.json(
        { error: storefront.poClosedMessage || 'Pre-order is currently closed.' },
        { status: 403 },
      );
    }

    const catalogMap = new Map<string, CatalogSpec>();
    for (const product of storefront.products) {
      catalogMap.set(product.slug, {
        name: product.name,
        priceIdr: product.retailPriceIdr,
        sizes: new Set(product.sizes),
        soldOutSizes: new Set(product.soldOutSizes),
        soldOut: product.soldOut,
        hidden: product.hidden,
      });
    }

    const rawItems = rawBody.items;
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return Response.json({ error: 'Cart is empty.' }, { status: 400 });
    }

    if (rawItems.length > MAX_RAW_LINES) {
      return Response.json({ error: 'Too many items in cart.' }, { status: 400 });
    }

    if (!isPlainObject(rawBody.customer)) {
      return Response.json(
        { error: 'Full name, email, and phone number are required.' },
        { status: 400 },
      );
    }

    const rawName =
      typeof rawBody.customer.fullName === 'string' ? rawBody.customer.fullName.trim() : '';
    const rawEmail =
      typeof rawBody.customer.email === 'string' ? rawBody.customer.email.trim() : '';
    const rawPhone =
      typeof rawBody.customer.phone === 'string' ? rawBody.customer.phone.trim() : '';
    const instagram = asTrimmedString(rawBody.customer.instagram, 40);
    const rawFulfillment = rawBody.customer.fulfillment;
    if (
      rawFulfillment !== undefined &&
      rawFulfillment !== 'pickup' &&
      rawFulfillment !== 'buyer-courier'
    ) {
      return Response.json({ error: 'Invalid fulfillment option.' }, { status: 400 });
    }
    const fulfillment = rawFulfillment === 'buyer-courier' ? 'buyer-courier' : 'pickup';
    const pickupNote = asTrimmedString(rawBody.customer.pickupNote, 120);

    if (rawName.length < 2 || rawName.length > 80) {
      return Response.json(
        { error: 'Please enter a valid full name (2 to 80 characters).' },
        { status: 400 },
      );
    }
    if (!isValidEmail(rawEmail)) {
      return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (!isValidPhone(rawPhone)) {
      return Response.json(
        { error: 'Please enter a valid active phone number.' },
        { status: 400 },
      );
    }

    const mergedLines = new Map<
      string,
      {
        readonly slug: string;
        readonly spec: CatalogSpec;
        readonly size: string;
        quantity: number;
      }
    >();

    for (const line of rawItems) {
      if (!isPlainObject(line)) {
        return Response.json({ error: 'Invalid cart item payload.' }, { status: 400 });
      }
      const slug = typeof line.productSlug === 'string' ? line.productSlug : '';
      const size = typeof line.size === 'string' ? line.size.trim() : '';
      const qty =
        typeof line.quantity === 'number' && Number.isInteger(line.quantity)
          ? line.quantity
          : 0;

      const spec = catalogMap.get(slug);
      if (!spec || spec.hidden || !spec.sizes.has(size) || qty < 1 || qty > MAX_QTY_PER_SKU) {
        return Response.json({ error: 'Invalid cart item payload.' }, { status: 400 });
      }
      if (spec.soldOut || spec.soldOutSizes.has(size)) {
        return Response.json(
          { error: `${spec.name} (${size}) is currently sold out.` },
          { status: 409 },
        );
      }

      const key = `${slug}:${size}`;
      const existing = mergedLines.get(key);
      if (existing) {
        existing.quantity += qty;
        if (existing.quantity > MAX_QTY_PER_SKU) {
          return Response.json(
            { error: `Maximum ${MAX_QTY_PER_SKU} pieces per garment size.` },
            { status: 400 },
          );
        }
      } else {
        mergedLines.set(key, { slug, spec, size, quantity: qty });
      }
    }

    const itemDetails: Array<{
      readonly id: string;
      readonly price: number;
      readonly quantity: number;
      readonly name: string;
    }> = [];

    const storedItems: StoredOrderItem[] = [];
    let grossAmount = 0;
    let totalQty = 0;

    for (const entry of mergedLines.values()) {
      totalQty += entry.quantity;
      grossAmount += entry.spec.priceIdr * entry.quantity;
      itemDetails.push({
        id: `${entry.slug}-${entry.size}`.slice(0, 50),
        price: entry.spec.priceIdr,
        quantity: entry.quantity,
        name: `${entry.spec.name} (${entry.size})`.slice(0, 50),
      });
      storedItems.push({
        productSlug: entry.slug,
        name: entry.spec.name,
        size: entry.size,
        quantity: entry.quantity,
        unitPriceIdr: entry.spec.priceIdr,
      });
    }

    if (totalQty > MAX_TOTAL_QTY || grossAmount > MAX_GROSS_AMOUNT_IDR) {
      return Response.json(
        { error: `Order exceeds maximum limit of ${MAX_TOTAL_QTY} garments.` },
        { status: 400 },
      );
    }

    const orderCode = generateServerOrderCode();
    const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() ?? '';
    const clientKey = process.env.MIDTRANS_CLIENT_KEY?.trim() ?? '';
    const isProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true';

    if (!serverKey || !clientKey) {
      if (process.env.VERCEL_ENV === 'production') {
        console.error('Midtrans keys incomplete in production environment.');
        return Response.json(
          { error: 'Payment gateway is temporarily unavailable. Please try again shortly.' },
          { status: 503 },
        );
      }

      await createOrder({
        orderCode,
        createdAt: new Date().toISOString(),
        fullName: rawName,
        email: rawEmail,
        phone: rawPhone,
        instagram,
        fulfillment,
        pickupNote,
        items: storedItems,
        totalIdr: grossAmount,
        paymentMethod: 'Midtrans Sandbox Preview',
        paymentStatus: 'pending',
        fulfillmentStatus: 'pending',
      });

      return Response.json({
        mode: 'midtrans-preview',
        orderCode,
        grossAmount,
        isProduction: false,
      });
    }

    const snapEndpoint = isProduction
      ? 'https://app.midtrans.com/snap/v1/transactions'
      : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

    const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`;

    const midtransResponse = await fetch(snapEndpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify({
        transaction_details: {
          order_id: orderCode,
          gross_amount: grossAmount,
        },
        item_details: itemDetails,
        customer_details: {
          first_name: rawName,
          email: rawEmail,
          phone: rawPhone,
        },
        enabled_payments: ENABLED_INDIVIDUAL_PAYMENTS,
        custom_field1:
          fulfillment === 'pickup' ? 'Self-Pickup (School/Venue)' : 'Self-Booked Courier',
        custom_field2: instagram || '-',
        custom_field3: pickupNote || '-',
      }),
    });

    if (!midtransResponse.ok) {
      const errorText = await midtransResponse.text();
      console.error('Midtrans Snap token creation failed:', midtransResponse.status, errorText);
      return Response.json(
        { error: 'Unable to initialize Midtrans payment right now.' },
        { status: 502 },
      );
    }

    const snapData = (await midtransResponse.json()) as {
      readonly token?: string;
      readonly redirect_url?: string;
    };

    if (!snapData.token) {
      console.error('Midtrans response missing Snap token:', snapData);
      return Response.json({ error: 'Invalid Midtrans response.' }, { status: 502 });
    }

    await createOrder({
      orderCode,
      createdAt: new Date().toISOString(),
      fullName: rawName,
      email: rawEmail,
      phone: rawPhone,
      instagram,
      fulfillment,
      pickupNote,
      items: storedItems,
      totalIdr: grossAmount,
      paymentMethod: 'Midtrans',
      paymentStatus: 'pending',
      fulfillmentStatus: 'pending',
    });

    return Response.json({
      mode: 'midtrans-live',
      orderCode,
      grossAmount,
      token: snapData.token,
      redirectUrl: snapData.redirect_url ?? '',
      clientKey,
      isProduction,
    });
  } catch (error) {
    console.error('Checkout token handler error:', error);
    return Response.json({ error: 'Unable to process checkout right now.' }, { status: 500 });
  }
}
