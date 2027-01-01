import { adminJson, assertSameOrigin, verifyAdminSession } from '../_lib/adminAuth.js';
import {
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

    const body = (await request.json().catch(() => ({}))) as {
      readonly orderCode?: unknown;
      readonly fulfillmentStatus?: unknown;
      readonly paymentStatus?: unknown;
    };

    const orderCode = typeof body.orderCode === 'string' ? body.orderCode.trim() : '';
    if (!/^WSP-27-[A-Z0-9]{4,12}$/.test(orderCode)) {
      return adminJson({ error: 'Invalid order code.' }, 400);
    }

    const fulfillmentStatus =
      typeof body.fulfillmentStatus === 'string' &&
      VALID_FULFILLMENT_STATUSES.has(body.fulfillmentStatus as OrderFulfillmentStatus)
        ? (body.fulfillmentStatus as OrderFulfillmentStatus)
        : undefined;

    const paymentStatus =
      typeof body.paymentStatus === 'string' &&
      VALID_PAYMENT_STATUSES.has(body.paymentStatus as OrderPaymentStatus)
        ? (body.paymentStatus as OrderPaymentStatus)
        : undefined;

    if (!fulfillmentStatus && !paymentStatus) {
      return adminJson({ error: 'No valid status field provided.' }, 400);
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
