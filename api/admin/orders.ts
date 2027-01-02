import {
  adminJson,
  assertSameOrigin,
  isPlainObject,
  verifyAdminSession,
} from '../_lib/adminAuth.js';
import {
  getOrderByCode,
  getOrdersStorageMode,
  listOrders,
  updateOrderStatus,
  type OrderFulfillmentStatus,
  type OrderPaymentStatus,
} from '../_lib/ordersStore.js';

const VALID_PAYMENT_STATUSES = new Set<OrderPaymentStatus>(['paid', 'pending', 'failed']);
const VALID_FULFILLMENT_STATUSES = new Set<OrderFulfillmentStatus>(['pending', 'picked_up']);

export async function GET(request: Request): Promise<Response> {
  try {
    if (!verifyAdminSession(request)) {
      return adminJson({ error: 'Unauthorized.' }, 401);
    }

    const orders = await listOrders();
    return adminJson({
      orders,
      storageMode: getOrdersStorageMode(),
    });
  } catch (error) {
    console.error('Admin orders GET error:', error);
    return adminJson({ error: 'Unable to load orders.' }, 500);
  }
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    if (!assertSameOrigin(request)) {
      console.error('Admin order PATCH blocked due to cross-origin request.');
      return adminJson({ error: 'Cross-origin request rejected.' }, 403);
    }

    if (!verifyAdminSession(request)) {
      return adminJson({ error: 'Unauthorized.' }, 401);
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return adminJson({ error: 'Invalid request body.' }, 400);
    }

    if (!isPlainObject(rawBody)) {
      return adminJson({ error: 'Invalid request body.' }, 400);
    }

    const orderCode = typeof rawBody.orderCode === 'string' ? rawBody.orderCode : '';
    if (orderCode !== orderCode.trim() || !/^WSP-27-[A-Z0-9]{4,12}$/.test(orderCode)) {
      return adminJson({ error: 'Invalid order code.' }, 400);
    }

    let fulfillmentStatus: OrderFulfillmentStatus | undefined;
    if (rawBody.fulfillmentStatus !== undefined) {
      if (
        typeof rawBody.fulfillmentStatus !== 'string' ||
        !VALID_FULFILLMENT_STATUSES.has(rawBody.fulfillmentStatus as OrderFulfillmentStatus)
      ) {
        return adminJson({ error: 'Invalid fulfillmentStatus.' }, 400);
      }
      fulfillmentStatus = rawBody.fulfillmentStatus as OrderFulfillmentStatus;
    }

    let paymentStatus: OrderPaymentStatus | undefined;
    if (rawBody.paymentStatus !== undefined) {
      if (
        typeof rawBody.paymentStatus !== 'string' ||
        !VALID_PAYMENT_STATUSES.has(rawBody.paymentStatus as OrderPaymentStatus)
      ) {
        return adminJson({ error: 'Invalid paymentStatus.' }, 400);
      }
      paymentStatus = rawBody.paymentStatus as OrderPaymentStatus;
    }

    if (!fulfillmentStatus && !paymentStatus) {
      return adminJson({ error: 'No valid status field provided.' }, 400);
    }

    const existing = await getOrderByCode(orderCode);
    if (!existing) {
      return adminJson({ error: 'Order not found.' }, 404);
    }

    if (existing.paymentStatus === 'paid' && paymentStatus !== undefined && paymentStatus !== 'paid') {
      return adminJson({ error: 'Cannot downgrade a paid order.' }, 409);
    }

    const effectivePaymentStatus = paymentStatus ?? existing.paymentStatus;
    if (fulfillmentStatus === 'picked_up' && effectivePaymentStatus !== 'paid') {
      return adminJson({ error: 'Cannot mark an unpaid order as picked up.' }, 409);
    }

    const updated = await updateOrderStatus(orderCode, {
      fulfillmentStatus,
      paymentStatus,
    });

    if (!updated) {
      return adminJson({ error: 'Order not found.' }, 404);
    }

    return adminJson({ order: updated });
  } catch (error) {
    console.error('Admin orders PATCH error:', error);
    return adminJson({ error: 'Unable to update order.' }, 500);
  }
}
