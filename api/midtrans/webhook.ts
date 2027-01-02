import { createHash, timingSafeEqual } from 'node:crypto';
import { isPlainObject } from '../_lib/adminAuth.js';
import { sendOrderConfirmationEmail } from '../_lib/orderEmail.js';
import {
  getOrderByCode,
  updateOrderStatus,
  type OrderPaymentStatus,
} from '../_lib/ordersStore.js';

interface VerifiedMidtransPayload {
  readonly orderId: string;
  readonly statusCode: string;
  readonly grossAmount: string;
  readonly signatureKey: string;
  readonly transactionStatus: string;
  readonly paymentType: string;
  readonly fraudStatus: string;
}

function parseWebhookPayload(raw: unknown): VerifiedMidtransPayload | null {
  if (!isPlainObject(raw)) {
    return null;
  }
  if (
    typeof raw.order_id !== 'string' ||
    typeof raw.status_code !== 'string' ||
    typeof raw.gross_amount !== 'string' ||
    typeof raw.signature_key !== 'string'
  ) {
    return null;
  }
  if (raw.order_id.length === 0 || raw.order_id !== raw.order_id.trim()) {
    return null;
  }
  return {
    orderId: raw.order_id,
    statusCode: raw.status_code,
    grossAmount: raw.gross_amount,
    signatureKey: raw.signature_key,
    transactionStatus: typeof raw.transaction_status === 'string' ? raw.transaction_status : '',
    paymentType: typeof raw.payment_type === 'string' ? raw.payment_type : '',
    fraudStatus: typeof raw.fraud_status === 'string' ? raw.fraud_status : '',
  };
}

function verifySignature(payload: VerifiedMidtransPayload, signingKey: string): boolean {
  if (!payload.orderId || !payload.statusCode || !payload.grossAmount || !payload.signatureKey) {
    return false;
  }

  const expectedHex = createHash('sha512')
    .update(`${payload.orderId}${payload.statusCode}${payload.grossAmount}${signingKey}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const incomingBuf = Buffer.from(payload.signatureKey, 'utf8');

  if (expectedBuf.length !== incomingBuf.length) {
    return false;
  }

  return timingSafeEqual(expectedBuf, incomingBuf);
}

function resolvePaymentStatus(payload: VerifiedMidtransPayload): OrderPaymentStatus {
  const { statusCode, transactionStatus, fraudStatus } = payload;

  if (statusCode === '200') {
    if (
      transactionStatus === 'settlement' &&
      fraudStatus !== 'deny' &&
      fraudStatus !== 'challenge'
    ) {
      return 'paid';
    }
    if (transactionStatus === 'capture' && fraudStatus === 'accept') {
      return 'paid';
    }
  }

  if (
    transactionStatus === 'pending' ||
    (transactionStatus === 'capture' && fraudStatus === 'challenge') ||
    (transactionStatus === 'settlement' && fraudStatus === 'challenge')
  ) {
    return 'pending';
  }

  return 'failed';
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

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return Response.json({ error: 'Invalid webhook payload.' }, { status: 400 });
    }

    const payload = parseWebhookPayload(rawBody);
    if (!payload) {
      return Response.json({ error: 'Invalid webhook payload.' }, { status: 400 });
    }

    if (!verifySignature(payload, signingKey)) {
      console.error('Midtrans webhook rejected invalid signature for order:', payload.orderId);
      return Response.json({ error: 'Invalid signature.' }, { status: 403 });
    }

    const existingOrder = await getOrderByCode(payload.orderId);
    if (!existingOrder) {
      console.error('Midtrans webhook received unknown order:', payload.orderId);
      return Response.json({ error: 'Order not found.' }, { status: 404 });
    }

    if (!/^(?:0|[1-9]\d*)(?:\.00?)?$/.test(payload.grossAmount)) {
      console.error('Midtrans webhook non-integer gross_amount:', {
        orderId: payload.orderId,
        reported: payload.grossAmount,
      });
      return Response.json({ error: 'Invalid gross_amount format.' }, { status: 400 });
    }

    const reportedAmount = Number(payload.grossAmount);
    if (!Number.isSafeInteger(reportedAmount) || reportedAmount !== existingOrder.totalIdr) {
      console.error('Midtrans webhook amount mismatch:', {
        orderId: payload.orderId,
        expected: existingOrder.totalIdr,
        reported: payload.grossAmount,
      });
      return Response.json({ error: 'Gross amount mismatch.' }, { status: 400 });
    }

    const nextStatus = resolvePaymentStatus(payload);

    if (existingOrder.paymentStatus === 'paid' && nextStatus !== 'paid') {
      return Response.json({
        received: true,
        orderId: payload.orderId,
        orderStatus: 'paid',
        preserved: true,
      });
    }

    const updated = await updateOrderStatus(payload.orderId, {
      paymentStatus: nextStatus,
      paymentMethod: payload.paymentType
        ? `Midtrans (${payload.paymentType.toUpperCase()})`
        : 'Midtrans',
    });

    if (!updated) {
      console.error('Midtrans webhook failed to persist order status:', payload.orderId);
      return Response.json({ error: 'Order update failed.' }, { status: 500 });
    }

    const justBecamePaid =
      existingOrder.paymentStatus !== 'paid' && updated.paymentStatus === 'paid';
    const emailResult = justBecamePaid
      ? await sendOrderConfirmationEmail(updated)
      : { status: 'skipped' as const };

    return Response.json({
      received: true,
      orderId: payload.orderId,
      orderStatus: updated.paymentStatus,
      emailStatus: emailResult.status,
    });
  } catch (error) {
    console.error('Midtrans webhook handler error:', error);
    return Response.json({ error: 'Webhook processing error.' }, { status: 500 });
  }
}
