import {
  adminJson,
  assertSameOrigin,
  isPlainObject,
  verifyAdminSession,
} from '../_lib/adminAuth.js';
import { getOrdersStorageMode } from '../_lib/ordersStore.js';
import {
  DEFAULT_STOREFRONT_CONFIG,
  getStorefrontConfig,
  saveStorefrontConfig,
  validateStorefrontConfig,
} from '../_lib/storefrontStore.js';

export async function GET(request: Request): Promise<Response> {
  try {
    if (!verifyAdminSession(request)) {
      return adminJson({ error: 'Unauthorized.' }, 401);
    }

    const config = await getStorefrontConfig();
    return adminJson({
      config,
      defaultConfig: DEFAULT_STOREFRONT_CONFIG,
      storageMode: getOrdersStorageMode(),
    });
  } catch (error) {
    console.error('Admin config GET error:', error);
    return adminJson({ error: 'Unable to load storefront config.' }, 500);
  }
}

export async function PUT(request: Request): Promise<Response> {
  try {
    if (!assertSameOrigin(request)) {
      console.error('Admin config PUT blocked due to cross-origin request.');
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

    const validated = validateStorefrontConfig(rawBody.config);
    if (!validated.ok) {
      return adminJson({ error: validated.error }, 400);
    }

    await saveStorefrontConfig(validated.config);

    return adminJson({
      config: validated.config,
      savedAt: new Date().toISOString(),
      storageMode: getOrdersStorageMode(),
    });
  } catch (error) {
    console.error('Admin config PUT error:', error);
    const message =
      error instanceof Error && error.message.includes('schema.sql')
        ? error.message
        : 'Unable to save storefront config.';
    return adminJson({ error: message }, 500);
  }
}
