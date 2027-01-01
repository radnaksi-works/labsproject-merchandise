import { adminJson, assertSameOrigin, createClearSessionCookie } from '../_lib/adminAuth.js';

export async function POST(request: Request): Promise<Response> {
  try {
    if (!assertSameOrigin(request)) {
      console.error('Admin logout blocked due to cross-origin request.');
      return adminJson({ error: 'Cross-origin request rejected.' }, 403);
    }

    return adminJson({ authenticated: false }, 200, {
      'Set-Cookie': createClearSessionCookie(request),
    });
  } catch (error) {
    console.error('Admin logout error:', error);
    return adminJson({ error: 'Logout error.' }, 500);
  }
}
