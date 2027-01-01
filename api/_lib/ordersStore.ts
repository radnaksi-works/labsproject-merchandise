export type OrderPaymentStatus = 'paid' | 'pending' | 'failed';
export type OrderFulfillmentStatus = 'pending' | 'picked_up';
export type OrderFulfillmentMethod = 'pickup' | 'buyer-courier';

export interface StoredOrderItem {
  readonly productSlug: string;
  readonly name: string;
  readonly size: string;
  readonly quantity: number;
  readonly unitPriceIdr: number;
}

export interface StoredOrder {
  readonly orderCode: string;
  readonly createdAt: string;
  readonly fullName: string;
  readonly email: string;
  readonly phone: string;
  readonly instagram: string;
  readonly fulfillment: OrderFulfillmentMethod;
  readonly pickupNote: string;
  readonly items: readonly StoredOrderItem[];
  readonly totalIdr: number;
  readonly paymentMethod: string;
  readonly paymentStatus: OrderPaymentStatus;
  readonly fulfillmentStatus: OrderFulfillmentStatus;
}

const PREVIEW_ORDERS: StoredOrder[] = [
  {
    orderCode: 'WSP-27-1042',
    createdAt: '2027-01-01T08:15:00.000Z',
    fullName: 'Nadya Kusuma',
    email: 'nadya.preview@example.com',
    phone: '081234560101',
    instagram: '@nadyaksm',
    fulfillment: 'pickup',
    pickupNote: 'XI MIPA 2',
    items: [
      {
        productSlug: 'wisperia-boxy-hoodie',
        name: 'Wisperia Boxy Hoodie',
        size: 'M',
        quantity: 1,
        unitPriceIdr: 280000,
      },
      {
        productSlug: 'wisperia-swirl-baby-tee',
        name: 'Wisperia Swirl Baby Tee',
        size: 'S',
        quantity: 1,
        unitPriceIdr: 130000,
      },
    ],
    totalIdr: 410000,
    paymentMethod: 'Midtrans QRIS',
    paymentStatus: 'paid',
    fulfillmentStatus: 'picked_up',
  },
  {
    orderCode: 'WSP-27-1089',
    createdAt: '2027-01-01T09:40:00.000Z',
    fullName: 'Dimas Mahendra',
    email: 'dimas.preview@example.com',
    phone: '081398760202',
    instagram: '@dimasmhndr',
    fulfillment: 'buyer-courier',
    pickupNote: 'South Jakarta, GoSend',
    items: [
      {
        productSlug: 'wisperia-spiral-tee',
        name: 'Wisperia Spiral Tee',
        size: 'L',
        quantity: 2,
        unitPriceIdr: 145000,
      },
    ],
    totalIdr: 290000,
    paymentMethod: 'Midtrans QRIS',
    paymentStatus: 'paid',
    fulfillmentStatus: 'pending',
  },
  {
    orderCode: 'WSP-27-1124',
    createdAt: '2027-01-01T11:05:00.000Z',
    fullName: 'Kayla Putri',
    email: 'kayla.preview@example.com',
    phone: '085612340303',
    instagram: '@kaylaptr',
    fulfillment: 'pickup',
    pickupNote: 'X IPS 1',
    items: [
      {
        productSlug: 'wisperia-bunny-ringer-baby-tee',
        name: 'Wisperia Bunny Ringer Baby Tee',
        size: 'M',
        quantity: 1,
        unitPriceIdr: 130000,
      },
      {
        productSlug: 'wisperia-ribbon-tee',
        name: 'Wisperia Ribbon Tee',
        size: 'L',
        quantity: 1,
        unitPriceIdr: 145000,
      },
    ],
    totalIdr: 275000,
    paymentMethod: 'Midtrans Mandiri VA',
    paymentStatus: 'paid',
    fulfillmentStatus: 'pending',
  },
  {
    orderCode: 'WSP-27-1158',
    createdAt: '2027-01-01T13:20:00.000Z',
    fullName: 'Fajar Ramadhan',
    email: 'fajar.preview@example.com',
    phone: '081900000404',
    instagram: '@fajarrmd',
    fulfillment: 'buyer-courier',
    pickupNote: 'Depok, GrabExpress',
    items: [
      {
        productSlug: 'wisperia-boxy-hoodie',
        name: 'Wisperia Boxy Hoodie',
        size: 'XL',
        quantity: 1,
        unitPriceIdr: 280000,
      },
    ],
    totalIdr: 280000,
    paymentMethod: 'Midtrans BNI VA',
    paymentStatus: 'pending',
    fulfillmentStatus: 'pending',
  },
];

interface SupabaseConfig {
  readonly url: string;
  readonly serviceKey: string;
}

function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '') ?? '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';
  if (!url || !serviceKey) {
    return null;
  }
  return { url, serviceKey };
}

export function getOrdersStorageMode(): 'supabase' | 'preview' {
  return getSupabaseConfig() ? 'supabase' : 'preview';
}

interface SupabaseOrderRow {
  readonly order_code: string;
  readonly created_at: string;
  readonly full_name: string;
  readonly email: string;
  readonly phone: string;
  readonly instagram: string;
  readonly fulfillment: OrderFulfillmentMethod;
  readonly pickup_note: string;
  readonly items: readonly StoredOrderItem[];
  readonly total_idr: number;
  readonly payment_method: string;
  readonly payment_status: OrderPaymentStatus;
  readonly fulfillment_status: OrderFulfillmentStatus;
}

function mapRowToOrder(row: SupabaseOrderRow): StoredOrder {
  return {
    orderCode: row.order_code,
    createdAt: row.created_at,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    instagram: row.instagram,
    fulfillment: row.fulfillment,
    pickupNote: row.pickup_note,
    items: Array.isArray(row.items) ? row.items : [],
    totalIdr: row.total_idr,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    fulfillmentStatus: row.fulfillment_status,
  };
}

function getSupabaseHeaders(
  serviceKey: string,
  extra?: Record<string, string>,
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: serviceKey,
    ...(extra ?? {}),
  };
  if (serviceKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  return headers;
}

export async function listOrders(): Promise<readonly StoredOrder[]> {
  const supa = getSupabaseConfig();
  if (!supa) {
    return [...PREVIEW_ORDERS].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const response = await fetch(
    `${supa.url}/rest/v1/wisperia_orders?select=*&order=created_at.desc`,
    {
      headers: getSupabaseHeaders(supa.serviceKey),
    },
  );

  if (!response.ok) {
    const text = await response.text();
    console.error('Supabase listOrders failed:', response.status, text);
    throw new Error('Failed to load orders from database.');
  }

  const rows = (await response.json()) as SupabaseOrderRow[];
  return rows.map(mapRowToOrder);
}

export async function getOrderByCode(orderCode: string): Promise<StoredOrder | null> {
  const supa = getSupabaseConfig();
  if (!supa) {
    return PREVIEW_ORDERS.find((o) => o.orderCode === orderCode) ?? null;
  }

  const response = await fetch(
    `${supa.url}/rest/v1/wisperia_orders?order_code=eq.${encodeURIComponent(orderCode)}&select=*&limit=1`,
    {
      headers: getSupabaseHeaders(supa.serviceKey),
    },
  );

  if (!response.ok) {
    const text = await response.text();
    console.error('Supabase getOrderByCode failed:', response.status, text);
    throw new Error('Failed to read order from database.');
  }

  const rows = (await response.json()) as SupabaseOrderRow[];
  const first = rows[0];
  return first ? mapRowToOrder(first) : null;
}

export async function createOrder(order: StoredOrder): Promise<void> {
  const supa = getSupabaseConfig();
  if (!supa) {
    const exists = PREVIEW_ORDERS.some((o) => o.orderCode === order.orderCode);
    if (exists) {
      throw new Error('Order code already exists.');
    }
    PREVIEW_ORDERS.unshift(order);
    return;
  }

  const response = await fetch(`${supa.url}/rest/v1/wisperia_orders`, {
    method: 'POST',
    headers: getSupabaseHeaders(supa.serviceKey, {
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    }),
    body: JSON.stringify({
      order_code: order.orderCode,
      created_at: order.createdAt,
      full_name: order.fullName,
      email: order.email,
      phone: order.phone,
      instagram: order.instagram,
      fulfillment: order.fulfillment,
      pickup_note: order.pickupNote,
      items: order.items,
      total_idr: order.totalIdr,
      payment_method: order.paymentMethod,
      payment_status: order.paymentStatus,
      fulfillment_status: order.fulfillmentStatus,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    console.error('Supabase createOrder failed:', response.status, text);
    throw new Error('Unable to record order in database.');
  }
}

export async function updateOrderStatus(
  orderCode: string,
  patch: {
    readonly paymentStatus?: OrderPaymentStatus;
    readonly paymentMethod?: string;
    readonly fulfillmentStatus?: OrderFulfillmentStatus;
  },
): Promise<StoredOrder | null> {
  const supa = getSupabaseConfig();
  if (!supa) {
    const idx = PREVIEW_ORDERS.findIndex((o) => o.orderCode === orderCode);
    if (idx < 0) {
      return null;
    }
    const existing = PREVIEW_ORDERS[idx];
    if (!existing) {
      return null;
    }
    const updated: StoredOrder = {
      ...existing,
      paymentStatus: patch.paymentStatus ?? existing.paymentStatus,
      paymentMethod: patch.paymentMethod ?? existing.paymentMethod,
      fulfillmentStatus: patch.fulfillmentStatus ?? existing.fulfillmentStatus,
    };
    PREVIEW_ORDERS[idx] = updated;
    return updated;
  }

  const payload: Record<string, string> = {};
  if (patch.paymentStatus) {
    payload.payment_status = patch.paymentStatus;
  }
  if (patch.paymentMethod) {
    payload.payment_method = patch.paymentMethod;
  }
  if (patch.fulfillmentStatus) {
    payload.fulfillment_status = patch.fulfillmentStatus;
  }

  const response = await fetch(
    `${supa.url}/rest/v1/wisperia_orders?order_code=eq.${encodeURIComponent(orderCode)}`,
    {
      method: 'PATCH',
      headers: getSupabaseHeaders(supa.serviceKey, {
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      }),
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    const text = await response.text();
    console.error('Supabase updateOrderStatus failed:', response.status, text);
    throw new Error('Failed to update order in database.');
  }

  const rows = (await response.json()) as SupabaseOrderRow[];
  const first = rows[0];
  return first ? mapRowToOrder(first) : null;
}
