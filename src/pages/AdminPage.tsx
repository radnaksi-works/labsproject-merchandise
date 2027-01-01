import {
  CheckCircle2,
  Download,
  Lock,
  LogOut,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { SeoHead } from '../components/editorial/SeoHead';
import { PRODUCTS } from '../data/products';
import { buildOrdersCsv, type AdminOrder } from '../lib/csvExport';
import { formatIdr } from '../lib/currency';
import { idr, type SizeCode } from '../types/catalog';

type OrderFilter = 'all' | 'paid' | 'pending' | 'needs-pickup' | 'picked-up';

const SIZE_COLUMNS: readonly SizeCode[] = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

export function AdminPage() {
  const [sessionState, setSessionState] = useState<'loading' | 'locked' | 'authenticated'>(
    'loading',
  );
  const [isConfigured, setIsConfigured] = useState(true);
  const [storageMode, setStorageMode] = useState<'supabase' | 'preview'>('preview');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [orders, setOrders] = useState<readonly AdminOrder[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [updatingOrderCode, setUpdatingOrderCode] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<OrderFilter>('all');

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      meta.remove();
    };
  }, []);

  const fetchOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    setOrdersError(null);
    try {
      const response = await fetch('/api/admin/orders', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (response.status === 401) {
        setSessionState('locked');
        setOrders([]);
        return;
      }
      if (!response.ok) {
        throw new Error('Unable to load orders.');
      }
      const data = (await response.json()) as {
        readonly orders?: readonly AdminOrder[];
        readonly storageMode?: 'supabase' | 'preview';
      };
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      if (data.storageMode) {
        setStorageMode(data.storageMode);
      }
    } catch {
      setOrdersError('Failed to fetch orders from server.');
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const response = await fetch('/api/admin/session', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!active) {
          return;
        }
        if (!response.ok) {
          setSessionState('locked');
          return;
        }
        const data = (await response.json()) as {
          readonly configured?: boolean;
          readonly authenticated?: boolean;
          readonly storageMode?: 'supabase' | 'preview';
        };
        setIsConfigured(data.configured !== false);
        if (data.storageMode) {
          setStorageMode(data.storageMode);
        }
        if (data.authenticated) {
          setSessionState('authenticated');
          void fetchOrders();
        } else {
          setSessionState('locked');
        }
      } catch {
        if (active) {
          setSessionState('locked');
        }
      }
    };
    void checkSession();
    return () => {
      active = false;
    };
  }, [fetchOrders]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);
    const trimmed = passcode.trim();
    if (!trimmed) {
      setAuthError('Enter the BPH admin passcode.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: trimmed }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        readonly error?: string;
        readonly configured?: boolean;
        readonly storageMode?: 'supabase' | 'preview';
      };

      if (response.status === 503 || data.configured === false) {
        setIsConfigured(false);
        setAuthError(data.error ?? 'Admin passcode is not configured on the server.');
        return;
      }

      if (!response.ok) {
        setAuthError(data.error ?? 'Authentication failed.');
        return;
      }

      setPasscode('');
      if (data.storageMode) {
        setStorageMode(data.storageMode);
      }
      setSessionState('authenticated');
      await fetchOrders();
    } catch {
      setAuthError('Unable to contact authentication server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } finally {
      setOrders([]);
      setSessionState('locked');
    }
  };

  const handleToggleFulfillment = async (order: AdminOrder) => {
    const nextStatus = order.fulfillmentStatus === 'picked_up' ? 'pending' : 'picked_up';
    setUpdatingOrderCode(order.orderCode);
    setOrdersError(null);
    try {
      const response = await fetch('/api/admin/orders', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode: order.orderCode,
          fulfillmentStatus: nextStatus,
        }),
      });
      if (response.status === 401) {
        setSessionState('locked');
        setOrders([]);
        return;
      }
      if (!response.ok) {
        throw new Error('Update failed');
      }
      const data = (await response.json()) as { readonly order?: AdminOrder };
      if (data.order) {
        const updatedOrder = data.order;
        setOrders((prev) =>
          prev.map((item) => (item.orderCode === updatedOrder.orderCode ? updatedOrder : item)),
        );
      }
    } catch {
      setOrdersError(`Could not update ${order.orderCode}.`);
    } finally {
      setUpdatingOrderCode(null);
    }
  };

  const handleExportCsv = () => {
    const csv = buildOrdersCsv(orders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `wisperia-po1-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const metrics = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
    const paidRevenue = paidOrders.reduce((sum, o) => sum + o.totalIdr, 0);
    const totalPaidPcs = paidOrders.reduce(
      (sum, o) => sum + o.items.reduce((acc, item) => acc + item.quantity, 0),
      0,
    );
    const pickedUpCount = paidOrders.filter((o) => o.fulfillmentStatus === 'picked_up').length;
    return {
      paidRevenueIdr: idr(paidRevenue),
      paidOrderCount: paidOrders.length,
      totalOrderCount: orders.length,
      totalPaidPcs,
      pickedUpCount,
    };
  }, [orders]);

  const productionMatrix = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
    return PRODUCTS.map((product) => {
      const counts: Record<SizeCode, number> = {
        XS: 0,
        S: 0,
        M: 0,
        L: 0,
        XL: 0,
        '2XL': 0,
        '3XL': 0,
      };
      let total = 0;
      for (const order of paidOrders) {
        for (const item of order.items) {
          if (item.productSlug === product.slug && item.size in counts) {
            const sizeKey = item.size as SizeCode;
            counts[sizeKey] += item.quantity;
            total += item.quantity;
          }
        }
      }
      return { product, counts, total };
    });
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (activeFilter === 'paid' && order.paymentStatus !== 'paid') {
        return false;
      }
      if (activeFilter === 'pending' && order.paymentStatus !== 'pending') {
        return false;
      }
      if (
        activeFilter === 'needs-pickup' &&
        (order.paymentStatus !== 'paid' || order.fulfillmentStatus !== 'pending')
      ) {
        return false;
      }
      if (activeFilter === 'picked-up' && order.fulfillmentStatus !== 'picked_up') {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        order.orderCode.toLowerCase().includes(q) ||
        order.fullName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.instagram.toLowerCase().includes(q) ||
        order.pickupNote.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, activeFilter]);

  return (
    <>
      <SeoHead
        title="BPH Admin · WISPERIA Merchandise"
        description="Restricted LABSPROJECT 2027 BPH order tracking and distribution console."
      />

      {sessionState === 'loading' ? (
        <section className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
          <p className="font-mono-meta text-xs uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
            Verifying secure session...
          </p>
        </section>
      ) : sessionState === 'locked' ? (
        <section className="mx-auto max-w-md px-4 py-16 sm:py-24">
          <div className="border border-[#1A2C5E] bg-[#FFFFFF]">
            <div className="flex items-center justify-between border-b border-[#1A2C5E] bg-[#FBE773] px-5 py-4">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#1A2C5E]" aria-hidden="true" />
                <h1 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1A2C5E]">
                  BPH Restricted Access
                </h1>
              </div>
              <span className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-[#1A2C5E]">
                HttpOnly Auth
              </span>
            </div>

            <form
              onSubmit={(event) => {
                void handleLogin(event);
              }}
              className="space-y-5 p-6"
            >
              <div className="space-y-1.5">
                <h2 className="text-xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E]">
                  WISPERIA Order Console
                </h2>
                <p className="text-xs font-light leading-relaxed text-[var(--color-ink-muted)]">
                  Server-verified session required. Passcodes are checked strictly on the server with HttpOnly signed cookies and rate limiting.
                </p>
              </div>

              {!isConfigured ? (
                <div className="border border-[#1A2C5E] bg-[#F4F4F2] p-4 text-xs leading-relaxed text-[#1A2C5E]">
                  <p className="font-mono-meta font-semibold uppercase tracking-[0.12em]">
                    Server Setup Required
                  </p>
                  <p className="mt-1.5 font-light text-[var(--color-ink-muted)]">
                    Set <span className="font-mono-meta font-semibold text-[#1A2C5E]">ADMIN_PASSCODE</span> in Vercel Project Settings → Environment Variables, then redeploy to enable BPH sign-in.
                  </p>
                </div>
              ) : null}

              {authError ? (
                <div
                  role="alert"
                  className="border border-[#1A2C5E] bg-[#FBE773] px-3.5 py-2.5 text-xs font-medium text-[#1A2C5E]"
                >
                  {authError}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-passcode"
                  className="font-mono-meta block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1A2C5E]"
                >
                  BPH Admin Passcode
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  autoComplete="current-password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter server passcode"
                  disabled={!isConfigured || isSubmitting}
                  className="font-mono-meta w-full border border-[#1A2C5E] bg-[#FFFFFF] px-3.5 py-3 text-sm text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:bg-[#F4F4F2] focus:outline-none disabled:opacity-50"
                />
              </div>

              <button
                type="submit"
                disabled={!isConfigured || isSubmitting}
                className="w-full border border-[#1A2C5E] bg-[#1A2C5E] py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E] disabled:opacity-50"
              >
                {isSubmitting ? 'Verifying...' : 'Unlock Dashboard'}
              </button>

              <div className="flex items-center gap-2 border-t border-[var(--color-border)] pt-4 text-[11px] text-[var(--color-ink-muted)]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#1A2C5E]" aria-hidden="true" />
                <span>Protected by HttpOnly HMAC cookies, SameSite=Strict CSRF checks, and 5-attempt lockout.</span>
              </div>
            </form>
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#1A2C5E] pb-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono-meta border border-[#1A2C5E] bg-[#FBE773] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1A2C5E]">
                  {storageMode === 'supabase' ? 'Supabase Live DB' : 'Server Preview Store'}
                </span>
                <span className="font-mono-meta text-xs uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                  PO 1 Order &amp; Distribution Console
                </span>
              </div>
              <h1 className="text-3xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E] sm:text-4xl">
                BPH Admin Dashboard
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  void fetchOrders();
                }}
                disabled={isLoadingOrders}
                className="font-mono-meta inline-flex items-center gap-1.5 border border-[#1A2C5E] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.1em] text-[#1A2C5E] transition-colors hover:bg-[#F4F4F2]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isLoadingOrders ? 'Syncing...' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                disabled={orders.length === 0}
                className="font-mono-meta inline-flex items-center gap-1.5 border border-[#1A2C5E] bg-[#1A2C5E] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void handleLogout();
                }}
                className="font-mono-meta inline-flex items-center gap-1.5 border border-[#1A2C5E] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.1em] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </header>

          {ordersError ? (
            <div
              role="alert"
              className="mb-6 border border-[#1A2C5E] bg-[#FBE773] px-4 py-3 text-xs font-medium text-[#1A2C5E]"
            >
              {ordersError}
            </div>
          ) : null}

          <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[#1A2C5E] bg-[#FFFFFF] p-5">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                Paid Revenue
              </p>
              <p className="font-mono-meta mt-2 text-2xl font-semibold text-[#1A2C5E]">
                {formatIdr(metrics.paidRevenueIdr)}
              </p>
            </div>
            <div className="border border-[#1A2C5E] bg-[#FFFFFF] p-5">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                Paid Orders
              </p>
              <p className="font-mono-meta mt-2 text-2xl font-semibold text-[#1A2C5E]">
                {metrics.paidOrderCount} / {metrics.totalOrderCount}
              </p>
            </div>
            <div className="border border-[#1A2C5E] bg-[#FFFFFF] p-5">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                Paid Garments
              </p>
              <p className="font-mono-meta mt-2 text-2xl font-semibold text-[#1A2C5E]">
                {metrics.totalPaidPcs} pcs
              </p>
            </div>
            <div className="border border-[#1A2C5E] bg-[#FBE773] p-5">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#1A2C5E]">
                Distributed / Picked Up
              </p>
              <p className="font-mono-meta mt-2 text-2xl font-semibold text-[#1A2C5E]">
                {metrics.pickedUpCount} / {metrics.paidOrderCount}
              </p>
            </div>
          </div>

          <section className="mb-12 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-[#1A2C5E]" aria-hidden="true" />
                <h2 className="text-lg font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]">
                  PO 1 Production Size Recap (Paid Orders)
                </h2>
              </div>
              <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                Auto-calculated for vendor order sheet
              </span>
            </div>

            <div className="overflow-x-auto border border-[#1A2C5E]">
              <table className="font-mono-meta w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#1A2C5E] text-[#FFFFFF]">
                    <th className="px-4 py-3 font-semibold uppercase tracking-[0.1em]">Garment</th>
                    {SIZE_COLUMNS.map((size) => (
                      <th key={size} className="px-3 py-3 text-center font-semibold uppercase">
                        {size}
                      </th>
                    ))}
                    <th className="px-4 py-3 text-right font-semibold uppercase">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {productionMatrix.map(({ product, counts, total }) => (
                    <tr
                      key={product.slug}
                      className="border-t border-[var(--color-border)] bg-[#FFFFFF] even:bg-[#F4F4F2]"
                    >
                      <td className="px-4 py-3 font-sans text-xs font-semibold uppercase tracking-[0.04em] text-[#1A2C5E]">
                        {product.name}
                      </td>
                      {SIZE_COLUMNS.map((size) => (
                        <td
                          key={size}
                          className={`px-3 py-3 text-center ${
                            counts[size] > 0 ? 'font-semibold text-[#1A2C5E]' : 'text-[var(--color-ink-muted)]/50'
                          }`}
                        >
                          {counts[size]}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right font-semibold text-[#1A2C5E]">
                        {total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]">
                Order &amp; Pickup Checklist
              </h2>

              <div className="relative w-full sm:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search WSP-27, name, phone..."
                  className="w-full border border-[#1A2C5E] bg-[#FFFFFF] py-2 pl-9 pr-3 text-xs text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/70 focus:bg-[#F4F4F2] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'All Orders' },
                  { id: 'paid', label: 'Paid' },
                  { id: 'pending', label: 'Pending Payment' },
                  { id: 'needs-pickup', label: 'Needs Pickup' },
                  { id: 'picked-up', label: 'Picked Up' },
                ] as const
              ).map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`font-mono-meta border border-[#1A2C5E] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.1em] transition-colors ${
                      active
                        ? 'bg-[#1A2C5E] text-[#FFFFFF]'
                        : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#FBE773]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="overflow-x-auto border border-[#1A2C5E]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="font-mono-meta bg-[#1A2C5E] uppercase tracking-[0.1em] text-[#FFFFFF]">
                    <th className="px-4 py-3 font-semibold">Order Ref</th>
                    <th className="px-4 py-3 font-semibold">Buyer</th>
                    <th className="px-4 py-3 font-semibold">Items</th>
                    <th className="px-4 py-3 font-semibold">Fulfillment</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 text-right font-semibold">Distribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="bg-[#F4F4F2] px-4 py-10 text-center text-xs text-[var(--color-ink-muted)]"
                      >
                        No orders match the current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const isPickedUp = order.fulfillmentStatus === 'picked_up';
                      const isUpdating = updatingOrderCode === order.orderCode;
                      return (
                        <tr key={order.orderCode} className="bg-[#FFFFFF] align-top">
                          <td className="px-4 py-3.5">
                            <div className="font-mono-meta font-semibold text-[#1A2C5E]">
                              {order.orderCode}
                            </div>
                            <div className="font-mono-meta mt-0.5 text-[11px] text-[var(--color-ink-muted)]">
                              {order.createdAt.slice(0, 10)}
                            </div>
                          </td>

                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-[#1A2C5E]">{order.fullName}</div>
                            <div className="font-mono-meta mt-0.5 text-[11px] text-[var(--color-ink-muted)]">
                              {order.phone}
                            </div>
                            {order.instagram ? (
                              <div className="font-mono-meta text-[11px] text-[var(--color-ink-muted)]">
                                {order.instagram}
                              </div>
                            ) : null}
                          </td>

                          <td className="px-4 py-3.5">
                            <ul className="space-y-1">
                              {order.items.map((item) => (
                                <li
                                  key={`${item.productSlug}-${item.size}`}
                                  className="text-xs text-[#1A2C5E]"
                                >
                                  <span className="font-medium">{item.name}</span>{' '}
                                  <span className="font-mono-meta text-[var(--color-ink-muted)]">
                                    ({item.size} × {item.quantity})
                                  </span>
                                </li>
                              ))}
                            </ul>
                            <div className="font-mono-meta mt-1.5 font-semibold text-[#1A2C5E]">
                              {formatIdr(idr(order.totalIdr))}
                            </div>
                          </td>

                          <td className="px-4 py-3.5">
                            <div className="font-medium text-[#1A2C5E]">
                              {order.fulfillment === 'pickup'
                                ? 'Self-Pickup'
                                : 'Buyer-Arranged Courier'}
                            </div>
                            {order.pickupNote ? (
                              <div className="mt-0.5 text-[11px] text-[var(--color-ink-muted)]">
                                {order.pickupNote}
                              </div>
                            ) : null}
                          </td>

                          <td className="px-4 py-3.5">
                            <span
                              className={`font-mono-meta inline-block border border-[#1A2C5E] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                                order.paymentStatus === 'paid'
                                  ? 'bg-[#FBE773] text-[#1A2C5E]'
                                  : 'bg-[#F4F4F2] text-[var(--color-ink-muted)]'
                              }`}
                            >
                              {order.paymentStatus}
                            </span>
                            <div className="font-mono-meta mt-1 text-[11px] text-[var(--color-ink-muted)]">
                              {order.paymentMethod}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 text-right">
                            <button
                              type="button"
                              disabled={isUpdating || order.paymentStatus !== 'paid'}
                              onClick={() => {
                                void handleToggleFulfillment(order);
                              }}
                              className={`font-mono-meta inline-flex items-center gap-1.5 border border-[#1A2C5E] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors disabled:opacity-40 ${
                                isPickedUp
                                  ? 'bg-[#1A2C5E] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#1A2C5E]'
                                  : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#FBE773]'
                              }`}
                            >
                              {isPickedUp ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Picked Up</span>
                                </>
                              ) : (
                                <span>{isUpdating ? 'Saving...' : 'Mark Picked Up'}</span>
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </section>
      )}
    </>
  );
}

export default AdminPage;
