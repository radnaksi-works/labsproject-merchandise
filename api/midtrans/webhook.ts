import { createHash, timingSafeEqual } from 'node:crypto';
import { getOrderByCode, updateOrderStatus } from '../_lib/ordersStore.js';

interface MidtransNotification {
  readonly order_id?: string;
  readonly status_code?: string;
  readonly gross_amount?: string;
  readonly signature_key?: string;
  readonly transaction_status?: string;
  readonly payment_type?: string;
  readonly fraud_status?: string;
}

function verifySignature(payload: MidtransNotification, signingKey: string): boolean {
  const orderId = payload.order_id ?? '';
  const statusCode = payload.status_code ?? '';
  const grossAmount = payload.gross_amount ?? '';
  const incomingSig = payload.signature_key ?? '';

  if (!orderId || !statusCode || !grossAmount || !incomingSig) {
    return false;
  }

  const expectedHex = createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${signingKey}`)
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
    const signingKey =
      process.env.MIDTRANS_WEBHOOK_KEY?.trim() ||
      process.env.MIDTRANS_SERVER_KEY?.trim() ||
      '';

    if (!signingKey) {
      console.error('Midtrans webhook invoked without MIDTRANS_SERVER_KEY configured.');
      return Response.json({ error: 'Midtrans webhook not configured.' }, { status: 503 });
    }

    const payload = (await request.json().catch(() => ({}))) as MidtransNotification;

    if (!verifySignature(payload, signingKey)) {
      console.error('Midtrans webhook rejected invalid signature for order:', payload.order_id);
      return Response.json({ error: 'Invalid signature.' }, { status: 403 });
    }

    const orderId = payload.order_id?.trim() ?? '';
    if (!orderId) {
      return Response.json({ error: 'Missing order_id.' }, { status: 400 });
    }

    const existingOrder = await getOrderByCode(orderId);
    if (!existingOrder) {
      console.error('Midtrans webhook received unknown order:', orderId);
      return Response.json({ error: 'Order not found.' }, { status: 404 });
    }

    const reportedAmount = Math.round(Number(payload.gross_amount ?? 'NaN'));
    if (!Number.isFinite(reportedAmount) || reportedAmount !== existingOrder.totalIdr) {
      console.error('Midtrans webhook amount mismatch:', {
        orderId,
        expected: existingOrder.totalIdr,
        reported: payload.gross_amount,
      });
      return Response.json({ error: 'Gross amount mismatch.' }, { status: 400 });
    }

    const txStatus = payload.transaction_status ?? 'unknown';
    const fraudStatus = payload.fraud_status ?? 'accept';

    const nextStatus =
      txStatus === 'settlement' || (txStatus === 'capture' && fraudStatus === 'accept')
        ? 'paid'
        : txStatus === 'pending'
          ? 'pending'
          : 'failed';

    if (existingOrder.paymentStatus === 'paid' && nextStatus !== 'paid') {
      return Response.json({
        received: true,
        orderId,
        orderStatus: 'paid',
        preserved: true,
      });
    }

    const updated = await updateOrderStatus(orderId, {
      paymentStatus: nextStatus,
      paymentMethod: payload.payment_type
        ? `Midtrans (${payload.payment_type.toUpperCase()})`
        : 'Midtrans',
    });

    if (!updated) {
      console.error('Midtrans webhook failed to persist order status:', orderId);
      return Response.json({ error: 'Order update failed.' }, { status: 500 });
    }

    return Response.json({
      received: true,
      orderId,
      orderStatus: updated.paymentStatus,
    });
  } catch (error) {
    console.error('Midtrans webhook handler error:', error);
    return Response.json({ error: 'Webhook processing error.' }, { status: 500 });
  }
}
