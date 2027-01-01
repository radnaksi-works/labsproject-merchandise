import { adminJson, isAdminConfigured, verifyAdminSession } from '../_lib/adminAuth.js';
import { getOrdersStorageMode } from '../_lib/ordersStore.js';

export async function GET(request: Request): Promise<Response> {
  try {
    const configured = isAdminConfigured();
    const authenticated = configured && verifyAdminSession(request);
    return adminJson({
      configured,
      authenticated,
      storageMode: getOrdersStorageMode(),
    });
  } catch (error) {
    console.error('Admin session check error:', error);
    return adminJson({ error: 'Session verification failed.' }, 500);
  }
}
