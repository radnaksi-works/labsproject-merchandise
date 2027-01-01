import {
  adminJson,
  assertSameOrigin,
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionCookie,
  getClientIp,
  isAdminConfigured,
  recordFailedLogin,
  verifyPasscode,
} from '../_lib/adminAuth.js';
import { getOrdersStorageMode } from '../_lib/ordersStore.js';

export async function POST(request: Request): Promise<Response> {
  try {
    if (!assertSameOrigin(request)) {
      console.error('Admin login blocked due to cross-origin request.');
      return adminJson({ error: 'Cross-origin request rejected.' }, 403);
    }

    if (!isAdminConfigured()) {
      console.error('Admin login attempted while ADMIN_PASSCODE is not configured.');
      return adminJson(
        {
          error:
            'Admin passcode is not configured on this server. Set ADMIN_PASSCODE in environment variables.',
          configured: false,
        },
        503,
      );
    }

    const ip = getClientIp(request);
    const rateCheck = checkLoginRateLimit(ip);
    if (rateCheck.blocked) {
      console.error('Admin login rate-limited for IP:', ip);
      return adminJson(
        {
          error: `Too many failed attempts. Try again in ${Math.ceil(rateCheck.retryAfterSeconds / 60)} minute(s).`,
        },
        429,
        { 'Retry-After': String(rateCheck.retryAfterSeconds) },
      );
    }

    const body = (await request.json().catch(() => ({}))) as { readonly passcode?: unknown };
    const candidate = typeof body.passcode === 'string' ? body.passcode : '';

    if (!candidate || !verifyPasscode(candidate)) {
      recordFailedLogin(ip);
      return adminJson({ error: 'Invalid passcode.' }, 401);
    }

    clearFailedLogins(ip);
    const cookie = createSessionCookie(request);

    return adminJson(
      {
        authenticated: true,
        storageMode: getOrdersStorageMode(),
      },
      200,
      { 'Set-Cookie': cookie },
    );
  } catch (error) {
    console.error('Admin login error:', error);
    return adminJson({ error: 'Authentication error.' }, 500);
  }
}
