import { getStorefrontConfig } from '../_lib/storefrontStore.js';

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const fresh = url.searchParams.get('fresh') === '1';
    const config = await getStorefrontConfig();

    return Response.json(
      { config },
      {
        status: 200,
        headers: {
          'Cache-Control': fresh
            ? 'no-store, no-cache, must-revalidate'
            : 'public, max-age=0, s-maxage=5, must-revalidate',
          'X-Content-Type-Options': 'nosniff',
        },
      },
    );
  } catch (error) {
    console.error('Storefront config GET error:', error);
    return Response.json(
      { error: 'Unable to load storefront configuration.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
