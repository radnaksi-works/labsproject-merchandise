import { ArrowLeft, Check, Copy, QrCode, Smartphone, Wallet } from 'lucide-react';
import { useState } from 'react';
import { formatIdr } from '../../lib/currency';
import { useCart } from '../../state/cart';
import type {
  CheckoutCustomer,
  MidtransChannel,
  MidtransMode,
  MidtransVaBank,
} from '../../types/cart';
import type { IdrAmount } from '../../types/catalog';

interface MidtransPaymentViewProps {
  readonly orderCode: string;
  readonly totalIdr: IdrAmount;
  readonly customer: CheckoutCustomer;
  readonly mode: MidtransMode;
  readonly channel: MidtransChannel;
  readonly vaBank: MidtransVaBank;
}

interface VaBankConfig {
  readonly id: MidtransVaBank;
  readonly label: string;
  readonly prefix: string;
  readonly companyCode?: string;
}

const VA_BANK_BY_ID: Record<MidtransVaBank, VaBankConfig> = {
  mandiri: { id: 'mandiri', label: 'Mandiri', prefix: '70012', companyCode: '70012' },
  bni: { id: 'bni', label: 'BNI VA', prefix: '98801' },
  bri: { id: 'bri', label: 'BRI VA', prefix: '26215' },
  permata: { id: 'permata', label: 'Permata', prefix: '85780' },
};

const VA_BANKS: readonly VaBankConfig[] = [
  VA_BANK_BY_ID.mandiri,
  VA_BANK_BY_ID.bni,
  VA_BANK_BY_ID.bri,
  VA_BANK_BY_ID.permata,
];

function MidtransQrisSvg() {
  const cells: Array<{ x: number; y: number }> = [];
  const size = 15;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inCorner =
        (r < 4 && c < 4) || (r < 4 && c >= size - 4) || (r >= size - 4 && c < 4);
      if (inCorner) {
        continue;
      }
      if ((r * 7 + c * 11 + r * c) % 3 === 0) {
        cells.push({ x: c, y: r });
      }
    }
  }

  return (
    <svg
      viewBox="0 0 150 150"
      className="h-36 w-36 border border-[#1A2C5E] bg-[#FFFFFF] p-2"
      role="img"
      aria-label="Midtrans sandbox QRIS preview code"
    >
      <rect x="0" y="0" width="38" height="38" fill="#1A2C5E" />
      <rect x="6" y="6" width="26" height="26" fill="#FFFFFF" />
      <rect x="12" y="12" width="14" height="14" fill="#1A2C5E" />

      <rect x="112" y="0" width="38" height="38" fill="#1A2C5E" />
      <rect x="118" y="6" width="26" height="26" fill="#FFFFFF" />
      <rect x="124" y="12" width="14" height="14" fill="#1A2C5E" />

      <rect x="0" y="112" width="38" height="38" fill="#1A2C5E" />
      <rect x="6" y="118" width="26" height="26" fill="#FFFFFF" />
      <rect x="12" y="124" width="14" height="14" fill="#1A2C5E" />

      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x * 10}
          y={cell.y * 10}
          width="8"
          height="8"
          fill="#1A2C5E"
        />
      ))}
    </svg>
  );
}

export function MidtransPaymentView({
  orderCode,
  totalIdr,
  customer,
  mode,
  channel,
  vaBank,
}: MidtransPaymentViewProps) {
  const { setMidtransChannel, setMidtransVaBank, completeOrder, openCustomerForm } = useCart();
  const [selectedWallet, setSelectedWallet] = useState<'GoPay' | 'ShopeePay'>('GoPay');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const activeBank = VA_BANK_BY_ID[vaBank];
  const numericOrderSuffix = orderCode.replace(/\D/g, '').padEnd(8, '0').slice(-8);
  const mockVaNumber = `${activeBank.prefix} ${numericOrderSuffix.slice(0, 4)} ${numericOrderSuffix.slice(4, 8)}`;

  const handleCopyVa = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(mockVaNumber.replace(/\s+/g, ''));
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
    window.setTimeout(() => setCopyStatus('idle'), 1800);
  };

  const handleSimulateSuccess = () => {
    const label =
      channel === 'qris'
        ? 'Midtrans QRIS'
        : channel === 'va'
          ? `Midtrans ${activeBank.label}`
          : `Midtrans ${selectedWallet}`;
    completeOrder(orderCode, customer, label, mode);
  };

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto bg-[#FFFFFF] p-5 text-[#1A2C5E]">
      <div className="border border-[#1A2C5E] bg-[#FBE773] p-3.5 text-[#1A2C5E]">
        <p className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.16em]">
          Midtrans Snap · Sandbox Preview
        </p>
        <p className="mt-1 text-xs leading-relaxed">
          Interactive Midtrans checkout preview for BPH and OTM review. No real funds are charged until live Midtrans keys are added in Vercel.
        </p>
      </div>

      <div className="space-y-2 border-b border-[var(--color-border)] pb-4">
        <div className="font-mono-meta flex items-center justify-between text-xs">
          <span className="text-[var(--color-ink-muted)]">Order Ref</span>
          <span className="font-semibold text-[#1A2C5E]">{orderCode}</span>
        </div>
        <div className="font-mono-meta flex items-center justify-between text-xs">
          <span className="text-[var(--color-ink-muted)]">Buyer</span>
          <span className="truncate font-medium text-[#1A2C5E]">{customer.fullName}</span>
        </div>
        <div className="font-mono-meta flex items-center justify-between text-xs">
          <span className="text-[var(--color-ink-muted)]">Fulfillment</span>
          <span className="font-medium text-[#1A2C5E]">
            {customer.fulfillment === 'pickup' ? 'Self-Pickup' : 'Buyer-Arranged Courier'}
          </span>
        </div>
        <div className="flex items-baseline justify-between pt-2">
          <span className="font-mono-meta text-xs uppercase text-[var(--color-ink-muted)]">
            Total Due
          </span>
          <span className="font-mono-meta text-2xl font-semibold text-[#1A2C5E]">
            {formatIdr(totalIdr)}
          </span>
        </div>
      </div>

      <div
        className="grid grid-cols-3 border border-[#1A2C5E]"
        role="group"
        aria-label="Midtrans payment channel"
      >
        <button
          type="button"
          aria-pressed={channel === 'qris'}
          onClick={() => setMidtransChannel('qris')}
          className={`font-mono-meta inline-flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors ${
            channel === 'qris'
              ? 'bg-[#1A2C5E] text-[#FFFFFF]'
              : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
          }`}
        >
          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
          <span>QRIS</span>
        </button>
        <button
          type="button"
          aria-pressed={channel === 'va'}
          onClick={() => setMidtransChannel('va')}
          className={`font-mono-meta inline-flex items-center justify-center gap-1.5 border-l border-[#1A2C5E] py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors ${
            channel === 'va'
              ? 'bg-[#1A2C5E] text-[#FFFFFF]'
              : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
          }`}
        >
          <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Bank VA</span>
        </button>
        <button
          type="button"
          aria-pressed={channel === 'ewallet'}
          onClick={() => setMidtransChannel('ewallet')}
          className={`font-mono-meta inline-flex items-center justify-center gap-1.5 border-l border-[#1A2C5E] py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors ${
            channel === 'ewallet'
              ? 'bg-[#1A2C5E] text-[#FFFFFF]'
              : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
          <span>E-Wallet</span>
        </button>
      </div>

      {channel === 'qris' ? (
        <div className="flex flex-col items-center gap-3 border border-[#1A2C5E] bg-[#F4F4F2] p-5 text-center">
          <div className="space-y-1">
            <span className="font-mono-meta inline-block border border-[#1A2C5E] bg-[#FBE773] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1A2C5E]">
              Recommended · Instant Verification
            </span>
            <p className="font-mono-meta text-xs font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]">
              LABSPROJECT 2027 WISPERIA
            </p>
          </div>
          <MidtransQrisSvg />
          <p className="max-w-xs text-xs font-light leading-relaxed text-[var(--color-ink-muted)]">
            Scan using BCA mobile, myBCA, GoPay, OVO, DANA, or Livin&apos;. Payment confirms automatically through Midtrans.
          </p>
        </div>
      ) : channel === 'va' ? (
        <div className="space-y-3.5 border border-[#1A2C5E] bg-[#F4F4F2] p-4">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {VA_BANKS.map((bank) => {
              const active = bank.id === activeBank.id;
              return (
                <button
                  key={bank.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMidtransVaBank(bank.id)}
                  className={`font-mono-meta border border-[#1A2C5E] py-1.5 text-[11px] font-semibold uppercase transition-colors ${
                    active
                      ? 'bg-[#1A2C5E] text-[#FFFFFF]'
                      : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#FBE773]'
                  }`}
                >
                  {bank.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-2 border border-[var(--color-border)] bg-[#FFFFFF] p-3.5">
            <span className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
              {activeBank.label} Virtual Account (Sandbox)
            </span>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-meta text-base font-semibold tracking-wider text-[#1A2C5E]">
                {mockVaNumber}
              </span>
              <button
                type="button"
                onClick={() => {
                  void handleCopyVa();
                }}
                className="font-mono-meta inline-flex items-center gap-1 border border-[#1A2C5E] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium uppercase text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : copyStatus === 'failed' ? (
                  <span>Failed</span>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            {activeBank.companyCode ? (
              <p className="font-mono-meta text-[11px] text-[var(--color-ink-muted)]">
                Biller Code: {activeBank.companyCode}
              </p>
            ) : null}
          </div>

          <p className="text-xs font-light leading-relaxed text-[var(--color-ink-muted)]">
            BCA mobile and myBCA users can pay directly via the QRIS tab or transfer via BI-FAST.
          </p>
        </div>
      ) : (
        <div className="space-y-3 border border-[#1A2C5E] bg-[#F4F4F2] p-4">
          <div className="grid grid-cols-2 gap-2">
            {(['GoPay', 'ShopeePay'] as const).map((wallet) => {
              const active = selectedWallet === wallet;
              return (
                <button
                  key={wallet}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedWallet(wallet)}
                  className={`font-mono-meta border border-[#1A2C5E] py-2.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? 'bg-[#1A2C5E] text-[#FFFFFF]'
                      : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#FBE773]'
                  }`}
                >
                  {wallet}
                </button>
              );
            })}
          </div>
          <p className="text-xs font-light leading-relaxed text-[var(--color-ink-muted)]">
            In live Midtrans Snap, selecting {selectedWallet} opens an instant app redirect or scannable QR code with automatic settlement.
          </p>
        </div>
      )}

      <div className="mt-auto space-y-2.5 pt-2">
        <button
          type="button"
          onClick={handleSimulateSuccess}
          className="w-full border border-[#1A2C5E] bg-[#1A2C5E] py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E]"
        >
          Simulate Paid via Midtrans ↗
        </button>

        <button
          type="button"
          onClick={openCustomerForm}
          className="font-mono-meta inline-flex w-full items-center justify-center gap-1.5 border border-[#1A2C5E] bg-[#FFFFFF] py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#1A2C5E] transition-colors hover:bg-[#F4F4F2]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit Buyer Details</span>
        </button>
      </div>
    </div>
  );
}
