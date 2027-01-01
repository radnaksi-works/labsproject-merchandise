import { ArrowLeft, ArrowUpRight, ShieldCheck, Store, Truck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatIdr } from '../../lib/currency';
import { loadMidtransSnapScript, requestMidtransCheckout } from '../../lib/midtrans';
import { generateOrderCode, useCart } from '../../state/cart';
import type { CheckoutCustomer, FulfillmentMethod } from '../../types/cart';

export function CheckoutFormView() {
  const {
    state,
    subtotalIdr,
    totalCount,
    returnToBag,
    openMidtransPayment,
    completeOrder,
  } = useCart();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [instagram, setInstagram] = useState('');
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('pickup');
  const [pickupNote, setPickupNote] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedIg = instagram.trim();
    const trimmedNote = pickupNote.trim();

    if (trimmedName.length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (trimmedPhone.replace(/\D/g, '').length < 9) {
      setErrorMessage('Please enter a valid active phone number.');
      return;
    }

    const customer: CheckoutCustomer = {
      fullName: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      instagram: trimmedIg,
      fulfillment,
      pickupNote: trimmedNote,
    };

    const orderCode = generateOrderCode();
    setIsSubmitting(true);

    try {
      const result = await requestMidtransCheckout(orderCode, customer, state.lines);

      if (result.mode === 'midtrans-live') {
        const snap = await loadMidtransSnapScript(result.clientKey, result.isProduction);
        snap.pay(result.token, {
          onSuccess: (snapResult) => {
            const label = snapResult.payment_type
              ? `Midtrans (${snapResult.payment_type.toUpperCase()})`
              : 'Midtrans';
            completeOrder(result.orderCode, customer, label, 'midtrans-live');
          },
          onPending: () => {
            openMidtransPayment(result.orderCode, customer, 'midtrans-live');
          },
          onError: () => {
            setErrorMessage('Midtrans payment could not be completed. Please try again.');
          },
        });
        return;
      }

      openMidtransPayment(result.orderCode, customer, 'midtrans-preview');
    } catch {
      openMidtransPayment(orderCode, customer, 'midtrans-preview');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
      className="flex flex-1 flex-col gap-5 overflow-y-auto bg-[#FFFFFF] p-5 text-[#1A2C5E]"
      noValidate
    >
      <div className="space-y-1">
        <p className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
          Step 1 of 2 · Buyer &amp; Pickup Details
        </p>
        <p className="text-xs font-light leading-relaxed text-[var(--color-ink-muted)]">
          Enter your details for PO 1 order tracking and Midtrans receipt confirmation.
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="border border-[#1A2C5E] bg-[#FBE773] px-3.5 py-2.5 text-xs font-medium text-[#1A2C5E]"
        >
          {errorMessage}
        </div>
      ) : null}

      <div className="space-y-3.5">
        <div className="space-y-1">
          <label
            htmlFor="checkout-name"
            className="font-mono-meta block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]"
          >
            Full Name *
          </label>
          <input
            id="checkout-name"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Raka Pratama"
            className="w-full border border-[#1A2C5E] bg-[#FFFFFF] px-3 py-2.5 text-sm text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:bg-[#F4F4F2] focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="checkout-email"
            className="font-mono-meta block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]"
          >
            Email Address *
          </label>
          <input
            id="checkout-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="raka@email.com"
            className="w-full border border-[#1A2C5E] bg-[#FFFFFF] px-3 py-2.5 text-sm text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:bg-[#F4F4F2] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor="checkout-phone"
              className="font-mono-meta block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]"
            >
              Phone Number *
            </label>
            <input
              id="checkout-phone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="081234567890"
              className="font-mono-meta w-full border border-[#1A2C5E] bg-[#FFFFFF] px-3 py-2.5 text-sm text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:bg-[#F4F4F2] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="checkout-ig"
              className="font-mono-meta block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]"
            >
              Instagram (Optional)
            </label>
            <input
              id="checkout-ig"
              type="text"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="@username"
              className="w-full border border-[#1A2C5E] bg-[#FFFFFF] px-3 py-2.5 text-sm text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:bg-[#F4F4F2] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="font-mono-meta text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]">
          Fulfillment Option · Rp 0 at Checkout
        </legend>

        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            aria-pressed={fulfillment === 'pickup'}
            onClick={() => setFulfillment('pickup')}
            className={`flex items-start gap-3 border border-[#1A2C5E] p-3.5 text-left transition-colors ${
              fulfillment === 'pickup'
                ? 'bg-[#1A2C5E] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
            }`}
          >
            <Store className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                  Self-Pickup (School / Venue)
                </span>
                <span className="font-mono-meta text-xs font-semibold">Rp 0</span>
              </div>
              <p
                className={`text-xs font-light leading-relaxed ${
                  fulfillment === 'pickup' ? 'text-[#FFFFFF]/80' : 'text-[var(--color-ink-muted)]'
                }`}
              >
                Collect directly at the LABSPROJECT 2027 pickup desk once PO 1 is ready.
              </p>
            </div>
          </button>

          <button
            type="button"
            aria-pressed={fulfillment === 'buyer-courier'}
            onClick={() => setFulfillment('buyer-courier')}
            className={`flex items-start gap-3 border border-[#1A2C5E] p-3.5 text-left transition-colors ${
              fulfillment === 'buyer-courier'
                ? 'bg-[#1A2C5E] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
            }`}
          >
            <Truck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                  Buyer-Arranged Courier
                </span>
                <span className="font-mono-meta text-xs font-semibold">Rp 0</span>
              </div>
              <p
                className={`text-xs font-light leading-relaxed ${
                  fulfillment === 'buyer-courier'
                    ? 'text-[#FFFFFF]/80'
                    : 'text-[var(--color-ink-muted)]'
                }`}
              >
                Book your own GoSend, GrabExpress, or Lalamove using our pickup pin and Order Ref when ready.
              </p>
            </div>
          </button>
        </div>

        <div className="space-y-1 pt-1">
          <label
            htmlFor="checkout-note"
            className="font-mono-meta block text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-ink-muted)]"
          >
            {fulfillment === 'pickup'
              ? 'Class / Batch / Affiliation (Optional)'
              : 'Delivery Area / Courier Note (Optional)'}
          </label>
          <input
            id="checkout-note"
            type="text"
            value={pickupNote}
            onChange={(e) => setPickupNote(e.target.value)}
            placeholder={
              fulfillment === 'pickup'
                ? 'XI MIPA 2 / Alumni / Public'
                : 'e.g. South Jakarta, will book GoSend'
            }
            className="w-full border border-[var(--color-border)] bg-[#F4F4F2] px-3 py-2 text-xs text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:border-[#1A2C5E] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>
      </fieldset>

      <div className="space-y-2 border border-[#1A2C5E] bg-[#F4F4F2] p-4">
        <div className="font-mono-meta flex justify-between text-xs text-[var(--color-ink-muted)]">
          <span>Merchandise ({totalCount} {totalCount === 1 ? 'item' : 'items'})</span>
          <span>{formatIdr(subtotalIdr)}</span>
        </div>
        <div className="font-mono-meta flex justify-between text-xs text-[var(--color-ink-muted)]">
          <span>{fulfillment === 'pickup' ? 'Self-Pickup' : 'Buyer-Arranged Courier'}</span>
          <span>Rp 0</span>
        </div>
        <div className="flex items-baseline justify-between border-t border-[var(--color-border)] pt-2.5">
          <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]">
            Total Due
          </span>
          <span className="font-mono-meta text-lg font-semibold text-[#1A2C5E]">
            {formatIdr(subtotalIdr)}
          </span>
        </div>
      </div>

      <div className="mt-auto space-y-2.5 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E] disabled:opacity-60"
        >
          <span>{isSubmitting ? 'Connecting to Midtrans...' : 'Pay with Midtrans'}</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--color-ink-muted)]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>QRIS · Mandiri / BNI / BRI / Permata VA · GoPay · ShopeePay</span>
        </div>

        <button
          type="button"
          onClick={returnToBag}
          className="font-mono-meta inline-flex w-full items-center justify-center gap-1.5 py-2 text-xs uppercase tracking-[0.1em] text-[var(--color-ink-muted)] underline underline-offset-4 hover:text-[#1A2C5E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Bag</span>
        </button>
      </div>
    </form>
  );
}
