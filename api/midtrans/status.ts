import { consumeStatusRateLimit, getClientIp } from '../_lib/adminAuth.js';
import { getOrderByCode } from '../_lib/ordersStore.js';

const NO_STORE_HEADERS: Readonly<Record<string, string>> = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
  Pragma: 'no-cache',
  'X-Content-Type-Options': 'nosniff',
};

export async function GET(request: Request): Promise<Response> {
  try {
    const ip = getClientIp(request);
    const rate = consumeStatusRateLimit(ip);
    if (rate.blocked) {
      return Response.json(
        { error: 'Too many status checks. Please wait a moment and try again.' },
        {
          status: 429,
          headers: { ...NO_STORE_HEADERS, 'Retry-After': String(rate.retryAfterSeconds) },
        },
      );
    }

    const url = new URL(request.url);
    const orderCode = url.searchParams.get('orderCode') ?? '';
    if (orderCode !== orderCode.trim() || !/^WSP-27-[A-Z0-9]{4,12}$/.test(orderCode)) {
      return Response.json(
        { error: 'Invalid order code.' },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const order = await getOrderByCode(orderCode);
    if (!order) {
      return Response.json(
        { error: 'Order not found.' },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }

    return Response.json(
      {
        orderCode: order.orderCode,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error('Midtrans order status check error:', error);
    return Response.json(
      { error: 'Unable to check order status right now.' },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
