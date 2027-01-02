import type { CartLine, CheckoutCustomer } from '../types/cart';

export type MidtransInitResult =
  | {
      readonly mode: 'midtrans-live';
      readonly orderCode: string;
      readonly token: string;
      readonly redirectUrl: string;
      readonly clientKey: string;
      readonly isProduction: boolean;
    }
  | {
      readonly mode: 'midtrans-preview';
      readonly orderCode: string;
    }
  | {
      readonly mode: 'error';
      readonly message: string;
    };

interface MidtransSnapCallbacks {
  readonly onSuccess?: (result: { readonly payment_type?: string }) => void;
  readonly onPending?: (result: { readonly payment_type?: string }) => void;
  readonly onError?: () => void;
  readonly onClose?: () => void;
}

interface MidtransSnapGlobal {
  readonly pay: (token: string, callbacks: MidtransSnapCallbacks) => void;
  readonly hide?: () => void;
}

declare global {
  interface Window {
    snap?: MidtransSnapGlobal;
  }
}

export async function requestMidtransCheckout(
  customer: CheckoutCustomer,
  items: readonly CartLine[],
): Promise<MidtransInitResult> {
  try {
    const response = await fetch('/api/midtrans/token', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer, items }),
    });

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return {
        mode: 'error',
        message: 'Checkout service returned an unexpected response. Please try again.',
      };
    }

    const data = (await response.json()) as {
      readonly mode?: string;
      readonly orderCode?: string;
      readonly token?: string;
      readonly redirectUrl?: string;
      readonly clientKey?: string;
      readonly isProduction?: boolean;
      readonly error?: string;
    };

    if (!response.ok) {
      return {
        mode: 'error',
        message: data.error ?? 'Unable to start checkout right now. Please try again.',
      };
    }

    if (data.mode === 'midtrans-live' && data.token && data.clientKey && data.orderCode) {
      return {
        mode: 'midtrans-live',
        orderCode: data.orderCode,
        token: data.token,
        redirectUrl: typeof data.redirectUrl === 'string' ? data.redirectUrl : '',
        clientKey: data.clientKey,
        isProduction: Boolean(data.isProduction),
      };
    }

    if (data.mode === 'midtrans-preview' && data.orderCode) {
      return { mode: 'midtrans-preview', orderCode: data.orderCode };
    }

    return {
      mode: 'error',
      message: 'Checkout could not be initialized. Please try again.',
    };
  } catch {
    return {
      mode: 'error',
      message: 'Network error while connecting to checkout. Please try again.',
    };
  }
}

export type OrderStatusCheckResult =
  | {
      readonly ok: true;
      readonly orderCode: string;
      readonly paymentStatus: 'paid' | 'pending' | 'failed';
      readonly paymentMethod: string;
    }
  | {
      readonly ok: false;
      readonly message: string;
    };

export async function fetchMidtransOrderStatus(
  orderCode: string,
): Promise<OrderStatusCheckResult> {
  try {
    const response = await fetch(
      `/api/midtrans/status?orderCode=${encodeURIComponent(orderCode)}`,
      {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      },
    );
    const data = (await response.json().catch(() => ({}))) as {
      readonly orderCode?: string;
      readonly paymentStatus?: string;
      readonly paymentMethod?: string;
      readonly error?: string;
    };

    if (!response.ok) {
      return {
        ok: false,
        message: data.error ?? 'Unable to check payment status right now.',
      };
    }

    if (
      data.orderCode &&
      (data.paymentStatus === 'paid' ||
        data.paymentStatus === 'pending' ||
        data.paymentStatus === 'failed')
    ) {
      return {
        ok: true,
        orderCode: data.orderCode,
        paymentStatus: data.paymentStatus,
        paymentMethod: data.paymentMethod ?? 'Midtrans',
      };
    }

    return { ok: false, message: 'Unexpected payment status response.' };
  } catch {
    return {
      ok: false,
      message: 'Network error while checking payment status. Please try again.',
    };
  }
}

export function loadMidtransSnapScript(
  clientKey: string,
  isProduction: boolean,
): Promise<MidtransSnapGlobal> {
  return new Promise((resolve, reject) => {
    if (window.snap) {
      resolve(window.snap);
      return;
    }

    const scriptId = 'wisperia-midtrans-snap';
    const existing = document.getElementById(scriptId);
    if (existing) {
      existing.remove();
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = isProduction
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', clientKey);
    script.async = true;

    script.onload = () => {
      if (window.snap) {
        resolve(window.snap);
      } else {
        reject(new Error('Midtrans Snap failed to initialize.'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load Midtrans Snap script.'));
    document.head.appendChild(script);
  });
}
