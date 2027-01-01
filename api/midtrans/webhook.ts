import { createHash, timingSafeEqual } from 'node:crypto';
import { updateOrderStatus } from '../_lib/ordersStore.js';

interface MidtransNotification {
  readonly order_id?: string;
  readonly status_code?: string;
  readonly gross_amount?: string;
  readonly signature_key?: string;
  readonly transaction_status?: string;
  readonly payment_type?: string;
  readonly fraud_status?: string;
}

function verifySignature(payload: MidtransNotification, serverKey: string): boolean {
  const orderId = payload.order_id ?? '';
  const statusCode = payload.status_code ?? '';
  const grossAmount = payload.gross_amount ?? '';
  const incomingSig = payload.signature_key ?? '';

  if (!orderId || !statusCode || !grossAmount || !incomingSig) {
    return false;
  }

  const expectedHex = createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const incomingBuf = Buffer.from(incomingSig, 'utf8');

  if (expectedBuf.length !== incomingBuf.length) {
    return false;
  }

  return timingSafeEqual(expectedBuf, incomingBuf);
}

export async function POST(request: Request): Promise<Response> {
  try {
    const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() ?? '';
    if (!serverKey) {
      console.error('Midtrans webhook invoked without MIDTRANS_SERVER_KEY configured.');
      return Response.json({ error: 'Midtrans webhook not configured.' }, { status: 503 });
    }

    const payload = (await request.json()) as MidtransNotification;

    if (!verifySignature(payload, serverKey)) {
      console.error('Midtrans webhook rejected invalid signature for order:', payload.order_id);
      return Response.json({ error: 'Invalid signature.' }, { status: 403 });
    }

    const txStatus = payload.transaction_status ?? 'unknown';
    const fraudStatus = payload.fraud_status ?? 'accept';

    const orderStatus =
      txStatus === 'settlement' || (txStatus === 'capture' && fraudStatus === 'accept')
        ? 'paid'
        : txStatus === 'pending'
          ? 'pending'
          : 'failed';

    if (payload.order_id) {
      await updateOrderStatus(payload.order_id, {
        paymentStatus: orderStatus,
        paymentMethod: payload.payment_type
          ? `Midtrans (${payload.payment_type.toUpperCase()})`
          : 'Midtrans',
      });
    }

    return Response.json({
      received: true,
      orderId: payload.order_id,
      orderStatus,
    });
  } catch (error) {
    console.error('Midtrans webhook handler error:', error);
    return Response.json({ error: 'Webhook processing error.' }, { status: 500 });
  }
}
