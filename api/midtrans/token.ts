import { upsertOrder, type StoredOrderItem } from '../_lib/ordersStore.js';

const CATALOG_PRICES: Record<string, { readonly name: string; readonly priceIdr: number }> = {
  'wisperia-boxy-hoodie': { name: 'Wisperia Boxy Hoodie', priceIdr: 280000 },
  'wisperia-swirl-baby-tee': { name: 'Wisperia Swirl Baby Tee', priceIdr: 130000 },
  'wisperia-spiral-tee': { name: 'Wisperia Spiral Tee', priceIdr: 145000 },
  'wisperia-ribbon-tee': { name: 'Wisperia Ribbon Tee', priceIdr: 145000 },
  'wisperia-bunny-ringer-baby-tee': { name: 'Wisperia Bunny Ringer Baby Tee', priceIdr: 130000 },
};

const ENABLED_INDIVIDUAL_PAYMENTS = [
  'other_qris',
  'gopay',
  'shopeepay',
  'echannel',
  'bni_va',
  'bri_va',
  'permata_va',
] as const;

interface IncomingLine {
  readonly productSlug?: unknown;
  readonly size?: unknown;
  readonly quantity?: unknown;
}

interface IncomingBody {
  readonly orderCode?: unknown;
  readonly customer?: {
    readonly fullName?: unknown;
    readonly email?: unknown;
    readonly phone?: unknown;
    readonly instagram?: unknown;
    readonly fulfillment?: unknown;
    readonly pickupNote?: unknown;
  };
  readonly items?: unknown;
}

function asTrimmedString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLen);
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as IncomingBody;
    const rawItems = Array.isArray(body.items) ? (body.items as IncomingLine[]) : [];

    if (rawItems.length === 0) {
      return Response.json({ error: 'Cart is empty.' }, { status: 400 });
    }

    const fullName = asTrimmedString(body.customer?.fullName, 80);
    const email = asTrimmedString(body.customer?.email, 120);
    const phone = asTrimmedString(body.customer?.phone, 24);
    const instagram = asTrimmedString(body.customer?.instagram, 40);
    const fulfillment =
      body.customer?.fulfillment === 'buyer-courier' ? 'buyer-courier' : 'pickup';
    const pickupNote = asTrimmedString(body.customer?.pickupNote, 120);

    if (!fullName || !email || !phone) {
      return Response.json(
        { error: 'Full name, email, and phone number are required.' },
        { status: 400 },
      );
    }

    const itemDetails: Array<{
      readonly id: string;
      readonly price: number;
      readonly quantity: number;
      readonly name: string;
    }> = [];

    const storedItems: StoredOrderItem[] = [];
    let grossAmount = 0;

    for (const line of rawItems) {
      const slug = typeof line.productSlug === 'string' ? line.productSlug : '';
      const size = typeof line.size === 'string' ? line.size.trim().slice(0, 8) : '';
      const qty =
        typeof line.quantity === 'number' && Number.isFinite(line.quantity)
          ? Math.floor(line.quantity)
          : 0;

      const catalogItem = CATALOG_PRICES[slug];
      if (!catalogItem || !size || qty < 1 || qty > 20) {
        return Response.json({ error: 'Invalid cart item payload.' }, { status: 400 });
      }

      grossAmount += catalogItem.priceIdr * qty;
      itemDetails.push({
        id: `${slug}-${size}`.slice(0, 50),
        price: catalogItem.priceIdr,
        quantity: qty,
        name: `${catalogItem.name} (${size})`.slice(0, 50),
      });
      storedItems.push({
        productSlug: slug,
        name: catalogItem.name,
        size,
        quantity: qty,
        unitPriceIdr: catalogItem.priceIdr,
      });
    }

    const candidateCode = asTrimmedString(body.orderCode, 32);
    const orderCode = /^WSP-27-\d{4,6}$/.test(candidateCode)
      ? candidateCode
      : `WSP-27-${Math.floor(1000 + Math.random() * 9000)}`;

    const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() ?? '';
    const clientKey = process.env.MIDTRANS_CLIENT_KEY?.trim() ?? '';
    const isProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true';

    await upsertOrder({
      orderCode,
      createdAt: new Date().toISOString(),
      fullName,
      email,
      phone,
      instagram,
      fulfillment,
      pickupNote,
      items: storedItems,
      totalIdr: grossAmount,
      paymentMethod: serverKey && clientKey ? 'Midtrans' : 'Midtrans Sandbox Preview',
      paymentStatus: 'pending',
      fulfillmentStatus: 'pending',
    });

    if (!serverKey || !clientKey) {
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
          first_name: fullName,
          email,
          phone,
        },
        enabled_payments: ENABLED_INDIVIDUAL_PAYMENTS,
        custom_field1:
          fulfillment === 'pickup' ? 'Self-Pickup (School/Venue)' : 'Buyer-Arranged Courier',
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
    return Response.json({ error: 'Unexpected checkout error.' }, { status: 500 });
  }
}
