import type { CartLine, CheckoutCustomer } from '../types/cart';

export type MidtransInitResult =
  | {
      readonly mode: 'midtrans-live';
      readonly orderCode: string;
      readonly token: string;
      readonly clientKey: string;
      readonly isProduction: boolean;
    }
  | {
      readonly mode: 'midtrans-preview';
      readonly orderCode: string;
    };

interface MidtransSnapCallbacks {
  readonly onSuccess?: (result: { readonly payment_type?: string }) => void;
  readonly onPending?: (result: { readonly payment_type?: string }) => void;
  readonly onError?: () => void;
  readonly onClose?: () => void;
}

interface MidtransSnapGlobal {
  readonly pay: (token: string, callbacks: MidtransSnapCallbacks) => void;
}

declare global {
  interface Window {
    snap?: MidtransSnapGlobal;
  }
}

export async function requestMidtransCheckout(
  orderCode: string,
  customer: CheckoutCustomer,
  items: readonly CartLine[],
): Promise<MidtransInitResult> {
  try {
    const response = await fetch('/api/midtrans/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderCode, customer, items }),
    });

    if (!response.ok) {
      return { mode: 'midtrans-preview', orderCode };
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return { mode: 'midtrans-preview', orderCode };
    }

    const data = (await response.json()) as {
      readonly mode?: string;
      readonly orderCode?: string;
      readonly token?: string;
      readonly clientKey?: string;
      readonly isProduction?: boolean;
    };

    if (data.mode === 'midtrans-live' && data.token && data.clientKey) {
      return {
        mode: 'midtrans-live',
        orderCode: data.orderCode ?? orderCode,
        token: data.token,
        clientKey: data.clientKey,
        isProduction: Boolean(data.isProduction),
      };
    }

    return { mode: 'midtrans-preview', orderCode: data.orderCode ?? orderCode };
  } catch {
    return { mode: 'midtrans-preview', orderCode };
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
