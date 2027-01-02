import type { StoredOrder } from './ordersStore.js';

const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const DEFAULT_FROM_EMAIL = 'WISPERIA LABSPROJECT 2027 <onboarding@resend.dev>';

export interface EmailSendResult {
  readonly status: 'sent' | 'skipped' | 'failed';
  readonly id?: string;
  readonly reason?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatIdrPlain(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

function buildOrderEmailHtml(order: StoredOrder): string {
  const safeOrderCode = escapeHtml(order.orderCode);
  const safeName = escapeHtml(order.fullName);
  const safePhone = escapeHtml(order.phone);
  const safeEmail = escapeHtml(order.email);
  const safeInstagram = order.instagram ? escapeHtml(order.instagram) : '';
  const safePickupNote = order.pickupNote ? escapeHtml(order.pickupNote) : '';
  const safePaymentMethod = escapeHtml(order.paymentMethod);
  const fulfillmentLabel =
    order.fulfillment === 'pickup'
      ? 'Self-pickup (school or venue)'
      : 'Self-booked courier (GoSend / GrabExpress / Lalamove)';
  const fulfillmentGuidance =
    order.fulfillment === 'pickup'
      ? 'Show your Order Ref at the LABSPROJECT 2027 pickup desk once PO 1 distribution opens. We will announce pickup dates on Instagram @labs.project.'
      : 'Once PO 1 is ready, our committee will announce the pickup window and school pin via Instagram @labs.project so you can book your courier with this Order Ref.';

  const itemRows = order.items
    .map((item) => {
      const lineTotal = formatIdrPlain(item.unitPriceIdr * item.quantity);
      return `<tr>
        <td style="padding:12px 14px;border-bottom:1px solid #E5E7EB;font-size:14px;color:#1A2C5E;font-weight:500;">${escapeHtml(item.name)}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #E5E7EB;font-size:13px;color:#4B5563;font-family:'IBM Plex Mono',Consolas,monospace;text-align:center;">${escapeHtml(item.size)}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #E5E7EB;font-size:13px;color:#4B5563;font-family:'IBM Plex Mono',Consolas,monospace;text-align:center;">${item.quantity}</td>
        <td style="padding:12px 14px;border-bottom:1px solid #E5E7EB;font-size:13px;color:#1A2C5E;font-family:'IBM Plex Mono',Consolas,monospace;font-weight:600;text-align:right;white-space:nowrap;">${lineTotal}</td>
      </tr>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Order Confirmed · ${safeOrderCode}</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#F4F4F2;font-family:Outfit,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1A2C5E;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#FFFFFF;border:1px solid #1A2C5E;">
    <tr>
      <td style="background-color:#1A2C5E;padding:24px 28px;color:#FFFFFF;">
        <div style="font-family:'IBM Plex Mono',Consolas,monospace;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#FBE773;">LABSPROJECT 2027 · PO 1 APPAREL</div>
        <div style="margin-top:6px;font-size:22px;font-weight:600;letter-spacing:0.06em;">WISPERIA</div>
      </td>
    </tr>
    <tr>
      <td style="background-color:#FBE773;padding:18px 28px;border-bottom:1px solid #1A2C5E;">
        <div style="font-family:'IBM Plex Mono',Consolas,monospace;font-size:12px;font-weight:600;color:#1A2C5E;">Payment confirmed</div>
        <div style="margin-top:4px;font-size:14px;line-height:1.5;color:#1A2C5E;">
          Hi ${safeName}, thank you for supporting LABSPROJECT 2027. Your PO 1 order is confirmed and recorded. Keep your Order Ref below for pickup or courier verification.
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F4F4F2;border:1px solid #E5E7EB;margin-bottom:22px;">
          <tr>
            <td style="padding:14px 16px;font-family:'IBM Plex Mono',Consolas,monospace;font-size:12px;color:#4B5563;">Order Ref</td>
            <td style="padding:14px 16px;font-family:'IBM Plex Mono',Consolas,monospace;font-size:14px;font-weight:600;color:#1A2C5E;text-align:right;">${safeOrderCode}</td>
          </tr>
          <tr>
            <td style="padding:8px 16px;font-size:13px;color:#4B5563;border-top:1px solid #E5E7EB;">Payment</td>
            <td style="padding:8px 16px;font-family:'IBM Plex Mono',Consolas,monospace;font-size:13px;color:#1A2C5E;text-align:right;border-top:1px solid #E5E7EB;">${safePaymentMethod} · PAID</td>
          </tr>
          <tr>
            <td style="padding:8px 16px;font-size:13px;color:#4B5563;border-top:1px solid #E5E7EB;">Buyer</td>
            <td style="padding:8px 16px;font-size:13px;color:#1A2C5E;text-align:right;border-top:1px solid #E5E7EB;">${safeName} (${safePhone})</td>
          </tr>
          ${
            safeInstagram
              ? `<tr>
            <td style="padding:8px 16px;font-size:13px;color:#4B5563;border-top:1px solid #E5E7EB;">Instagram</td>
            <td style="padding:8px 16px;font-family:'IBM Plex Mono',Consolas,monospace;font-size:13px;color:#1A2C5E;text-align:right;border-top:1px solid #E5E7EB;">${safeInstagram}</td>
          </tr>`
              : ''
          }
          <tr>
            <td style="padding:8px 16px;font-size:13px;color:#4B5563;border-top:1px solid #E5E7EB;">Fulfillment</td>
            <td style="padding:8px 16px;font-size:13px;color:#1A2C5E;text-align:right;border-top:1px solid #E5E7EB;">${fulfillmentLabel}</td>
          </tr>
          ${
            safePickupNote
              ? `<tr>
            <td style="padding:8px 16px;font-size:13px;color:#4B5563;border-top:1px solid #E5E7EB;">Note</td>
            <td style="padding:8px 16px;font-size:13px;color:#1A2C5E;text-align:right;border-top:1px solid #E5E7EB;">${safePickupNote}</td>
          </tr>`
              : ''
          }
        </table>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #1A2C5E;border-collapse:collapse;">
          <thead>
            <tr style="background-color:#1A2C5E;color:#FFFFFF;">
              <th style="padding:10px 14px;font-size:12px;font-weight:500;text-align:left;">Garment</th>
              <th style="padding:10px 10px;font-size:12px;font-weight:500;text-align:center;">Size</th>
              <th style="padding:10px 10px;font-size:12px;font-weight:500;text-align:center;">Qty</th>
              <th style="padding:10px 14px;font-size:12px;font-weight:500;text-align:right;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${itemRows}
            <tr style="background-color:#F4F4F2;">
              <td colspan="3" style="padding:14px;font-size:13px;font-weight:600;color:#1A2C5E;">Total paid (IDR)</td>
              <td style="padding:14px;font-family:'IBM Plex Mono',Consolas,monospace;font-size:16px;font-weight:600;color:#1A2C5E;text-align:right;white-space:nowrap;">${formatIdrPlain(order.totalIdr)}</td>
            </tr>
          </tbody>
        </table>

        <div style="margin-top:22px;padding:16px;background-color:#F4F4F2;border-left:3px solid #1A2C5E;font-size:13px;line-height:1.6;color:#1A2C5E;">
          <strong>Next step:</strong> ${fulfillmentGuidance}
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 28px;border-top:1px solid #E5E7EB;background-color:#FFFFFF;font-size:12px;line-height:1.6;color:#4B5563;">
        Sent to ${safeEmail} · Official receipt for LABSPROJECT 2027 WISPERIA PO 1.<br />
        Updates &amp; support: <a href="https://instagram.com/labs.project" style="color:#1A2C5E;font-weight:600;">Instagram @labs.project</a> · <a href="https://www.tiktok.com/@labsproject" style="color:#1A2C5E;font-weight:600;">TikTok @labsproject</a>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildOrderEmailText(order: StoredOrder): string {
  const fulfillmentLabel =
    order.fulfillment === 'pickup'
      ? 'Self-pickup (school or venue)'
      : 'Self-booked courier (GoSend / GrabExpress / Lalamove)';
  const itemsText = order.items
    .map(
      (item) =>
        `- ${item.name} (${item.size}) x${item.quantity} — ${formatIdrPlain(item.unitPriceIdr * item.quantity)}`,
    )
    .join('\n');

  const lines = [
    'WISPERIA · LABSPROJECT 2027 — Payment Confirmed',
    '',
    `Hi ${order.fullName},`,
    'Your WISPERIA PO 1 order is confirmed and recorded. Keep your Order Ref below for pickup or courier verification.',
    '',
    `Order Ref: ${order.orderCode}`,
    `Payment: ${order.paymentMethod} (PAID)`,
    `Total Paid: ${formatIdrPlain(order.totalIdr)}`,
    `Fulfillment: ${fulfillmentLabel}`,
    order.pickupNote ? `Note: ${order.pickupNote}` : null,
    '',
    'Items Ordered:',
    itemsText,
    '',
    order.fulfillment === 'pickup'
      ? 'Next step: Show your Order Ref at the LABSPROJECT 2027 pickup desk once PO 1 distribution opens.'
      : 'Next step: Once PO 1 is ready, our committee will announce the pickup window and school pin via @labs.project so you can book your courier with this Order Ref.',
    '',
    'Follow updates on Instagram @labs.project and TikTok @labsproject.',
  ];

  return lines.filter((line): line is string => line !== null).join('\n');
}

export async function sendOrderConfirmationEmail(
  order: StoredOrder,
): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? '';
  if (!apiKey) {
    return { status: 'skipped', reason: 'RESEND_API_KEY not configured' };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const replyTo = process.env.RESEND_REPLY_TO?.trim() || '';

  const payload: Record<string, unknown> = {
    from,
    to: [order.email],
    subject: `Order Confirmed · ${order.orderCode} — WISPERIA PO 1`,
    html: buildOrderEmailHtml(order),
    text: buildOrderEmailText(order),
  };

  if (replyTo) {
    payload.reply_to = replyTo;
  }

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `wisperia-order-paid-${order.orderCode}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      console.error('Resend email send failed:', response.status, errorText);
      return { status: 'failed', reason: `HTTP ${response.status}` };
    }

    const data = (await response.json().catch(() => ({}))) as { readonly id?: string };
    return { status: 'sent', id: data.id };
  } catch (error) {
    console.error('Resend email network error:', error);
    return { status: 'failed', reason: 'network_error' };
  }
}
