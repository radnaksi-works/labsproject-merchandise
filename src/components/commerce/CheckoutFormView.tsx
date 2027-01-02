import { ArrowLeft, ArrowUpRight, ShieldCheck, Store, Truck } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { formatIdr } from '../../lib/currency';
import { loadMidtransSnapScript, requestMidtransCheckout } from '../../lib/midtrans';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';
import type { CheckoutCustomer, FulfillmentMethod } from '../../types/cart';

interface CheckoutFormViewProps {
  readonly initialCustomer?: CheckoutCustomer;
}

type InvalidField = 'name' | 'email' | 'phone' | null;

function isValidEmail(email: string): boolean {
  if (email.length < 5 || email.length > 120) {
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return false;
  }
  if (
    email.includes('..') ||
    email.startsWith('.') ||
    email.includes('.@') ||
    email.includes('@.')
  ) {
    return false;
  }
  return true;
}

function isValidPhone(phone: string): boolean {
  if (!/^[+(\d][\d\s()-]{7,23}$/.test(phone)) {
    return false;
  }
  const digitCount = phone.replace(/\D/g, '').length;
  return digitCount >= 9 && digitCount <= 15;
}

export function CheckoutFormView({ initialCustomer }: CheckoutFormViewProps) {
  const {
    state,
    subtotalIdr,
    totalCount,
    returnToBag,
    openMidtransPayment,
    completeOrder,
  } = useCart();
  const { openCart } = useOverlay();

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const submittingRef = useRef(false);

  const [fullName, setFullName] = useState(initialCustomer?.fullName ?? '');
  const [email, setEmail] = useState(initialCustomer?.email ?? '');
  const [phone, setPhone] = useState(initialCustomer?.phone ?? '');
  const [instagram, setInstagram] = useState(initialCustomer?.instagram ?? '');
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>(
    initialCustomer?.fulfillment ?? 'pickup',
  );
  const [pickupNote, setPickupNote] = useState(initialCustomer?.pickupNote ?? '');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<InvalidField>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const focusInvalidInput = (field: Exclude<InvalidField, null>) => {
    setInvalidField(field);
    const target =
      field === 'name'
        ? nameInputRef.current
        : field === 'email'
          ? emailInputRef.current
          : phoneInputRef.current;
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.focus();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) {
      return;
    }
    setErrorMessage(null);
    setInvalidField(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedIg = instagram.trim();
    const trimmedNote = pickupNote.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setErrorMessage('Please enter your full name (2 to 80 characters).');
      focusInvalidInput('name');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      focusInvalidInput('email');
      return;
    }
    if (!isValidPhone(trimmedPhone)) {
      setErrorMessage('Please enter a valid active phone number (digits only, 9 to 15 digits).');
      focusInvalidInput('phone');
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

    const submittedItems = [...state.lines];
    const submittedTotal = subtotalIdr;

    submittingRef.current = true;
    setIsSubmitting(true);
    let snapOpened = false;

    try {
      const result = await requestMidtransCheckout(customer, submittedItems);

      if (result.mode === 'error') {
        setErrorMessage(result.message);
        return;
      }

      if (result.mode === 'midtrans-live') {
        try {
          const snap = await loadMidtransSnapScript(result.clientKey, result.isProduction);
          try {
            snap.hide?.();
          } catch {
            undefined;
          }
          snapOpened = true;
          snap.pay(result.token, {
            onSuccess: (snapResult) => {
              submittingRef.current = false;
              setIsSubmitting(false);
              const label = snapResult.payment_type
                ? `Midtrans (${snapResult.payment_type.toUpperCase()})`
                : 'Midtrans';
              completeOrder(
                result.orderCode,
                customer,
                label,
                'midtrans-live',
                submittedItems,
                submittedTotal,
              );
              openCart();
            },
            onPending: () => {
              submittingRef.current = false;
              setIsSubmitting(false);
              openMidtransPayment(
                result.orderCode,
                customer,
                'midtrans-live',
                submittedItems,
                submittedTotal,
                result.redirectUrl,
              );
              openCart();
            },
            onError: () => {
              submittingRef.current = false;
              setIsSubmitting(false);
              setErrorMessage('Midtrans payment could not be completed. Please try again.');
            },
            onClose: () => {
              submittingRef.current = false;
              setIsSubmitting(false);
            },
          });
          return;
        } catch {
          snapOpened = false;
          if (result.redirectUrl) {
            openMidtransPayment(
              result.orderCode,
              customer,
              'midtrans-live',
              submittedItems,
              submittedTotal,
              result.redirectUrl,
            );
            openCart();
            return;
          }
          setErrorMessage('Midtrans popup could not open. Please try again.');
          return;
        }
      }

      openMidtransPayment(
        result.orderCode,
        customer,
        'midtrans-preview',
        submittedItems,
        submittedTotal,
      );
    } catch {
      snapOpened = false;
      setErrorMessage('Midtrans checkout could not load. Please refresh and try again.');
    } finally {
      if (!snapOpened) {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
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
        <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
          Step 1 of 2 · Buyer &amp; pickup details
        </p>
        <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
          Enter your details for PO 1 order tracking and Midtrans receipt confirmation.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1">
          <label
            htmlFor="checkout-name"
            className="block text-xs font-medium text-[#1A2C5E]"
          >
            Full name *
          </label>
          <input
            ref={nameInputRef}
            id="checkout-name"
            type="text"
            required
            maxLength={80}
            autoComplete="name"
            aria-invalid={invalidField === 'name'}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (invalidField === 'name') {
                setInvalidField(null);
                setErrorMessage(null);
              }
            }}
            placeholder="Raka Pratama"
            className={`h-10 w-full border px-3 text-sm text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:border-[#1A2C5E] ${
              invalidField === 'name'
                ? 'border-[#1A2C5E] bg-[#FBE773]/30'
                : 'border-[var(--color-border-hover)] bg-[#FFFFFF]'
            }`}
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="checkout-email"
            className="block text-xs font-medium text-[#1A2C5E]"
          >
            Email address *
          </label>
          <input
            ref={emailInputRef}
            id="checkout-email"
            type="email"
            required
            maxLength={120}
            autoComplete="email"
            aria-invalid={invalidField === 'email'}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (invalidField === 'email') {
                setInvalidField(null);
                setErrorMessage(null);
              }
            }}
            placeholder="raka@email.com"
            className={`h-10 w-full border px-3 text-sm text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:border-[#1A2C5E] ${
              invalidField === 'email'
                ? 'border-[#1A2C5E] bg-[#FBE773]/30'
                : 'border-[var(--color-border-hover)] bg-[#FFFFFF]'
            }`}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor="checkout-phone"
              className="block text-xs font-medium text-[#1A2C5E]"
            >
              Phone number *
            </label>
            <input
              ref={phoneInputRef}
              id="checkout-phone"
              type="tel"
              required
              maxLength={24}
              autoComplete="tel"
              aria-invalid={invalidField === 'phone'}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (invalidField === 'phone') {
                  setInvalidField(null);
                  setErrorMessage(null);
                }
              }}
              placeholder="081234567890"
              className={`font-mono-meta h-10 w-full border px-3 text-sm text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:border-[#1A2C5E] ${
                invalidField === 'phone'
                  ? 'border-[#1A2C5E] bg-[#FBE773]/30'
                  : 'border-[var(--color-border-hover)] bg-[#FFFFFF]'
              }`}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="checkout-ig"
              className="block text-xs font-medium text-[#1A2C5E]"
            >
              Instagram (optional)
            </label>
            <input
              id="checkout-ig"
              type="text"
              maxLength={40}
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="@username"
              className="h-10 w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] px-3 text-sm text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:border-[#1A2C5E]"
            />
          </div>
        </div>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-xs font-medium text-[#1A2C5E]">
          Fulfillment · Rp 0 at checkout
        </legend>

        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            aria-pressed={fulfillment === 'pickup'}
            onClick={() => setFulfillment('pickup')}
            className={`flex items-start gap-3 border p-4 text-left transition-colors duration-150 ${
              fulfillment === 'pickup'
                ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
            }`}
          >
            <Store className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium">Self-pickup (school or venue)</span>
                <span className="font-mono-meta text-xs font-medium">Rp 0</span>
              </div>
              <p
                className={`text-xs leading-relaxed ${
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
            className={`flex items-start gap-3 border p-4 text-left transition-colors duration-150 ${
              fulfillment === 'buyer-courier'
                ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
            }`}
          >
            <Truck className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium">Self-booked courier</span>
                <span className="font-mono-meta text-xs font-medium">Rp 0</span>
              </div>
              <p
                className={`text-xs leading-relaxed ${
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
            className="block text-xs text-[var(--color-ink-muted)]"
          >
            {fulfillment === 'pickup'
              ? 'Class, batch, or affiliation (optional)'
              : 'Delivery area or courier note (optional)'}
          </label>
          <input
            id="checkout-note"
            type="text"
            maxLength={120}
            value={pickupNote}
            onChange={(e) => setPickupNote(e.target.value)}
            placeholder={
              fulfillment === 'pickup'
                ? 'XI MIPA 2 / Alumni / Public'
                : 'South Jakarta, GoSend'
            }
            className="h-9 w-full border border-[var(--color-border)] bg-[#F4F4F2] px-3 text-xs text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:border-[#1A2C5E] focus:bg-[#FFFFFF]"
          />
        </div>
      </fieldset>

      <div className="space-y-2 border border-[var(--color-border)] bg-[#F4F4F2] p-4">
        <div className="font-mono-meta flex justify-between text-xs text-[var(--color-ink-muted)]">
          <span>Merchandise ({totalCount} {totalCount === 1 ? 'item' : 'items'})</span>
          <span>{formatIdr(subtotalIdr)}</span>
        </div>
        <div className="font-mono-meta flex justify-between text-xs text-[var(--color-ink-muted)]">
          <span>{fulfillment === 'pickup' ? 'Self-pickup' : 'Self-booked courier'}</span>
          <span>Rp 0</span>
        </div>
        <div className="flex items-baseline justify-between border-t border-[var(--color-border)] pt-2">
          <span className="text-xs font-medium text-[#1A2C5E]">Total due</span>
          <span className="font-mono-meta text-lg font-semibold text-[#1A2C5E]">
            {formatIdr(subtotalIdr)}
          </span>
        </div>
      </div>

      <div className="mt-auto space-y-3 pt-1">
        {errorMessage ? (
          <div
            role="alert"
            className="border border-[#1A2C5E] bg-[#FBE773] px-4 py-3 text-xs font-medium text-[#1A2C5E]"
          >
            {errorMessage}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-12 w-full items-center justify-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E] disabled:opacity-60"
        >
          <span>{isSubmitting ? 'Connecting to Midtrans' : 'Pay with Midtrans'}</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <div className="flex items-center justify-center gap-2 text-xs text-[var(--color-ink-muted)]">
          <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>QRIS · Mandiri / BNI / BRI / Permata VA · GoPay</span>
        </div>

        <button
          type="button"
          onClick={returnToBag}
          className="inline-flex w-full items-center justify-center gap-2 py-2 text-xs text-[var(--color-ink-muted)] underline underline-offset-4 hover:text-[#1A2C5E]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>Back to bag</span>
        </button>
      </div>
    </form>
  );
}
