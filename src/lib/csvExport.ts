export interface AdminOrderItem {
  readonly productSlug: string;
  readonly name: string;
  readonly size: string;
  readonly quantity: number;
  readonly unitPriceIdr: number;
}

export interface AdminOrder {
  readonly orderCode: string;
  readonly createdAt: string;
  readonly fullName: string;
  readonly email: string;
  readonly phone: string;
  readonly instagram: string;
  readonly fulfillment: 'pickup' | 'buyer-courier';
  readonly pickupNote: string;
  readonly items: readonly AdminOrderItem[];
  readonly totalIdr: number;
  readonly paymentMethod: string;
  readonly paymentStatus: 'paid' | 'pending' | 'failed';
  readonly fulfillmentStatus: 'pending' | 'picked_up';
}

const FORMULA_PREFIX = /^[\s\u0000-\u001f]*[=+\-@|]/;

export function sanitizeCsvCell(value: string | number): string {
  const raw = String(value).replace(/\u0000/g, '');
  const neutralized = FORMULA_PREFIX.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function buildOrdersCsv(orders: readonly AdminOrder[]): string {
  const headers = [
    'Order Ref',
    'Date',
    'Buyer Name',
    'Email',
    'Phone',
    'Instagram',
    'Fulfillment',
    'Note',
    'Items',
    'Total IDR',
    'Payment Method',
    'Payment Status',
    'Distribution Status',
  ];

  const rows = orders.map((order) => {
    const itemsText = order.items
      .map((item) => `${item.name} (${item.size}) x${item.quantity}`)
      .join('; ');
    return [
      order.orderCode,
      order.createdAt,
      order.fullName,
      order.email,
      order.phone,
      order.instagram || '',
      order.fulfillment === 'pickup' ? 'Self-Pickup' : 'Buyer-Arranged Courier',
      order.pickupNote || '',
      itemsText,
      order.totalIdr,
      order.paymentMethod,
      order.paymentStatus.toUpperCase(),
      order.fulfillmentStatus === 'picked_up' ? 'PICKED_UP' : 'PENDING',
    ]
      .map(sanitizeCsvCell)
      .join(',');
  });

  return `\uFEFF${[headers.map(sanitizeCsvCell).join(','), ...rows].join('\r\n')}`;
}
