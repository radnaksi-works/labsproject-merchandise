import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'wisperia_admin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60;
const RATE_LIMIT_MAX_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const CHECKOUT_MAX_ATTEMPTS = 15;
const CHECKOUT_WINDOW_MS = 10 * 60 * 1000;
const STATUS_MAX_ATTEMPTS = 40;
const STATUS_WINDOW_MS = 10 * 60 * 1000;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const failedAttemptsByIp = new Map<string, RateLimitEntry>();
const checkoutAttemptsByIp = new Map<string, RateLimitEntry>();
const statusAttemptsByIp = new Map<string, RateLimitEntry>();

export const ADMIN_SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
  Pragma: 'no-cache',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
};

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value) as unknown;
  return proto === Object.prototype || proto === null;
}

export function adminJson(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  return Response.json(data, {
    status,
    headers: {
      ...ADMIN_SECURITY_HEADERS,
      ...(extraHeaders ?? {}),
    },
  });
}

function getConfiguredPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() ?? '';
}

function getSigningSecret(): string {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim() ?? '';
  if (explicit.length >= 16) {
    return explicit;
  }
  const passcode = getConfiguredPasscode();
  if (!passcode) {
    return '';
  }
  return createHash('sha256').update(`wisperia-session:${passcode}`).digest('hex');
}

export function isAdminConfigured(): boolean {
  return getConfiguredPasscode().length >= 6;
}

export function verifyPasscode(candidate: string): boolean {
  const expected = getConfiguredPasscode();
  if (!expected || expected.length < 6) {
    return false;
  }
  const candidateDigest = createHash('sha256').update(candidate, 'utf8').digest();
  const expectedDigest = createHash('sha256').update(expected, 'utf8').digest();
  return timingSafeEqual(candidateDigest, expectedDigest);
}

export function getClientIp(request: Request): string {
  const vercelForwarded = request.headers.get('x-vercel-forwarded-for');
  if (vercelForwarded) {
    const first = vercelForwarded.split(',')[0]?.trim();
    if (first) {
      return first;
    }
  }
  if (process.env.VERCEL) {
    return 'unknown';
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp;
  }
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) {
      return first;
    }
  }
  return 'local';
}

export function reserveLoginAttempt(ip: string): {
  readonly blocked: boolean;
  readonly retryAfterSeconds: number;
} {
  const now = Date.now();
  const entry = failedAttemptsByIp.get(ip);
  if (!entry || now >= entry.resetAt) {
    failedAttemptsByIp.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { blocked: false, retryAfterSeconds: 0 };
  }
  if (entry.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return {
      blocked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  entry.count += 1;
  return { blocked: false, retryAfterSeconds: 0 };
}

export function clearFailedLogins(ip: string): void {
  failedAttemptsByIp.delete(ip);
}

export function consumeCheckoutRateLimit(ip: string): {
  readonly blocked: boolean;
  readonly retryAfterSeconds: number;
} {
  const now = Date.now();
  const entry = checkoutAttemptsByIp.get(ip);
  if (!entry || now >= entry.resetAt) {
    checkoutAttemptsByIp.set(ip, { count: 1, resetAt: now + CHECKOUT_WINDOW_MS });
    return { blocked: false, retryAfterSeconds: 0 };
  }
  if (entry.count >= CHECKOUT_MAX_ATTEMPTS) {
    return {
      blocked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  entry.count += 1;
  return { blocked: false, retryAfterSeconds: 0 };
}

export function consumeStatusRateLimit(ip: string): {
  readonly blocked: boolean;
  readonly retryAfterSeconds: number;
} {
  const now = Date.now();
  const entry = statusAttemptsByIp.get(ip);
  if (!entry || now >= entry.resetAt) {
    statusAttemptsByIp.set(ip, { count: 1, resetAt: now + STATUS_WINDOW_MS });
    return { blocked: false, retryAfterSeconds: 0 };
  }
  if (entry.count >= STATUS_MAX_ATTEMPTS) {
    return {
      blocked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  entry.count += 1;
  return { blocked: false, retryAfterSeconds: 0 };
}

export function assertSameOrigin(request: Request): boolean {
  const fetchSite = request.headers.get('sec-fetch-site')?.toLowerCase();
  if (fetchSite === 'cross-site') {
    return false;
  }

  const origin = request.headers.get('origin');
  if (!origin) {
    return false;
  }

  try {
    const originUrl = new URL(origin);
    if (originUrl.protocol !== 'http:' && originUrl.protocol !== 'https:') {
      return false;
    }
    const requestHost = new URL(request.url).host;
    const hostHeader = request.headers.get('host')?.trim();
    const expectedHost = hostHeader || requestHost;
    return (
      originUrl.host.toLowerCase() === expectedHost.toLowerCase() &&
      originUrl.host.toLowerCase() === requestHost.toLowerCase()
    );
  } catch {
    return false;
  }
}

function signPayload(payloadB64: string, secret: string): string {
  return createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

export function createSessionCookie(request: Request): string {
  const secret = getSigningSecret();
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = JSON.stringify({ role: 'bph-admin', exp });
  const payloadB64 = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = signPayload(payloadB64, secret);
  const token = `${payloadB64}.${sig}`;

  const proto =
    request.headers.get('x-forwarded-proto') ?? new URL(request.url).protocol.replace(':', '');
  const isSecure = proto === 'https' || process.env.NODE_ENV === 'production';

  const parts = [
    `${COOKIE_NAME}=${token}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/api/admin',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isSecure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function createClearSessionCookie(request: Request): string {
  const proto =
    request.headers.get('x-forwarded-proto') ?? new URL(request.url).protocol.replace(':', '');
  const isSecure = proto === 'https' || process.env.NODE_ENV === 'production';
  const parts = [
    `${COOKIE_NAME}=`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/api/admin',
    'Max-Age=0',
  ];
  if (isSecure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

function readSessionTokenFromCookie(request: Request): string | null {
  const cookieHeader = request.headers.get('cookie');
  if (!cookieHeader) {
    return null;
  }
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx < 0) {
      continue;
    }
    const name = pair.slice(0, idx).trim();
    if (name === COOKIE_NAME) {
      return pair.slice(idx + 1).trim();
    }
  }
  return null;
}

export function verifyAdminSession(request: Request): boolean {
  const secret = getSigningSecret();
  if (!secret) {
    return false;
  }
  const token = readSessionTokenFromCookie(request);
  if (!token) {
    return false;
  }
  const dotIndex = token.indexOf('.');
  if (dotIndex <= 0 || dotIndex === token.length - 1) {
    return false;
  }
  const payloadB64 = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);
  const expectedSig = signPayload(payloadB64, secret);

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  if (!timingSafeEqual(providedBuf, expectedBuf)) {
    return false;
  }

  try {
    const decoded: unknown = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    );
    if (!isPlainObject(decoded)) {
      return false;
    }
    if (decoded.role !== 'bph-admin') {
      return false;
    }
    if (typeof decoded.exp !== 'number' || decoded.exp <= Math.floor(Date.now() / 1000)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
