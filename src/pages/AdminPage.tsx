import {
  CheckCircle2,
  Download,
  Lock,
  LogOut,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { StorefrontEditorTab } from '../components/admin/StorefrontEditorTab';
import { SeoHead } from '../components/editorial/SeoHead';
import { buildOrdersCsv, type AdminOrder } from '../lib/csvExport';
import { formatIdr } from '../lib/currency';
import { useStorefront } from '../state/storefront';
import { idr, type SizeCode } from '../types/catalog';

type OrderFilter = 'all' | 'paid' | 'pending' | 'needs-pickup' | 'picked-up';
type AdminTab = 'orders' | 'editor';

const SIZE_COLUMNS: readonly SizeCode[] = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

export function AdminPage() {
  const { allProducts } = useStorefront();
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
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

  const handleSessionExpired = useCallback(() => {
    setOrders([]);
    setSessionState('locked');
  }, []);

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
    return allProducts.map((product) => {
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
          if (
            item.productSlug === product.slug &&
            Object.prototype.hasOwnProperty.call(counts, item.size)
          ) {
            const sizeKey = item.size as SizeCode;
            counts[sizeKey] += item.quantity;
            total += item.quantity;
          }
        }
      }
      return { product, counts, total };
    });
  }, [orders, allProducts]);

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
          <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
            Checking session
          </p>
        </section>
      ) : sessionState === 'locked' ? (
        <section className="mx-auto max-w-md px-4 py-16 sm:py-24">
          <div className="border border-[var(--color-border-hover)] bg-[#FFFFFF]">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[#F4F4F2] px-6 py-4">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[var(--color-ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
                <h1 className="text-xs font-medium text-[#1A2C5E]">
                  BPH restricted access
                </h1>
              </div>
              <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                HttpOnly auth
              </span>
            </div>

            <form
              onSubmit={(event) => {
                void handleLogin(event);
              }}
              className="space-y-5 p-6"
            >
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-[#1A2C5E]">
                  WISPERIA order console
                </h2>
                <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  Server-verified session required. Passcodes are checked strictly on the server with HttpOnly signed cookies and rate limiting.
                </p>
              </div>

              {!isConfigured ? (
                <div className="border border-[var(--color-border)] bg-[#F4F4F2] p-4 text-xs leading-relaxed text-[#1A2C5E]">
                  <p className="font-mono-meta font-medium">Server setup required</p>
                  <p className="mt-1 text-[var(--color-ink-muted)]">
                    Set <span className="font-mono-meta font-medium text-[#1A2C5E]">ADMIN_PASSCODE</span> in Vercel Project Settings → Environment Variables, then redeploy to enable BPH sign-in.
                  </p>
                </div>
              ) : null}

              {authError ? (
                <div
                  role="alert"
                  className="border border-[#1A2C5E] bg-[#FBE773] px-4 py-3 text-xs font-medium text-[#1A2C5E]"
                >
                  {authError}
                </div>
              ) : null}

              <div className="space-y-1">
                <label
                  htmlFor="admin-passcode"
                  className="block text-xs font-medium text-[#1A2C5E]"
                >
                  BPH admin passcode
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  autoComplete="current-password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode"
                  disabled={!isConfigured || isSubmitting}
                  className="font-mono-meta h-11 w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] px-4 text-sm text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/60 focus:border-[#1A2C5E] disabled:opacity-50"
                />
              </div>

              <button
                type="submit"
                disabled={!isConfigured || isSubmitting}
                className="h-11 w-full border border-[#1A2C5E] bg-[#1A2C5E] text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E] disabled:opacity-50"
              >
                {isSubmitting ? 'Verifying' : 'Unlock dashboard'}
              </button>

              <div className="flex items-center gap-2 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-ink-muted)]">
                <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>HttpOnly HMAC session cookie, SameSite=Strict CSRF checks, and login rate limiting</span>
              </div>
            </form>
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-6">
            <div className="space-y-1">
              <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                {storageMode === 'supabase' ? 'Supabase live DB' : 'Server preview store'} · PO 1 console
              </p>
              <h1 className="text-3xl font-semibold tracking-[-0.02em] text-[#1A2C5E]">
                BPH order dashboard
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeTab === 'orders' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      void fetchOrders();
                    }}
                    disabled={isLoadingOrders}
                    className="inline-flex h-9 items-center gap-2 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-4 text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#F4F4F2]"
                  >
                    <RefreshCw className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>{isLoadingOrders ? 'Syncing' : 'Refresh'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={orders.length === 0}
                    className="inline-flex h-9 items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-4 text-xs font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E] disabled:opacity-50"
                  >
                    <Download className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                </>
              ) : null}

              <button
                type="button"
                onClick={() => {
                  void handleLogout();
                }}
                className="inline-flex h-9 items-center gap-2 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-4 text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
              >
                <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </header>

          <div
            className="mb-8 inline-flex border border-[#1A2C5E]"
            role="tablist"
            aria-label="Admin dashboard sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              onClick={() => setActiveTab('orders')}
              className={`inline-flex h-10 items-center gap-2 px-5 text-xs font-medium transition-colors duration-150 ${
                activeTab === 'orders'
                  ? 'bg-[#1A2C5E] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
              }`}
            >
              <Package className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Orders &amp; Production</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'editor'}
              onClick={() => setActiveTab('editor')}
              className={`inline-flex h-10 items-center gap-2 border-l border-[#1A2C5E] px-5 text-xs font-medium transition-colors duration-150 ${
                activeTab === 'editor'
                  ? 'bg-[#1A2C5E] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Storefront Editor</span>
            </button>
          </div>

          {activeTab === 'editor' ? (
            <StorefrontEditorTab onSessionExpired={handleSessionExpired} />
          ) : (
            <>

          {ordersError ? (
            <div
              role="alert"
              className="mb-6 border border-[#1A2C5E] bg-[#FBE773] px-4 py-3 text-xs font-medium text-[#1A2C5E]"
            >
              {ordersError}
            </div>
          ) : null}

          <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[var(--color-border)] bg-[#FFFFFF] p-5">
              <p className="text-xs text-[var(--color-ink-muted)]">Paid revenue</p>
              <p className="font-mono-meta mt-2 text-2xl font-semibold text-[#1A2C5E]">
                {formatIdr(metrics.paidRevenueIdr)}
              </p>
            </div>
            <div className="border border-[var(--color-border)] bg-[#FFFFFF] p-5">
              <p className="text-xs text-[var(--color-ink-muted)]">Paid orders</p>
              <p className="font-mono-meta mt-2 text-2xl font-semibold text-[#1A2C5E]">
                {metrics.paidOrderCount} / {metrics.totalOrderCount}
              </p>
            </div>
            <div className="border border-[var(--color-border)] bg-[#FFFFFF] p-5">
              <p className="text-xs text-[var(--color-ink-muted)]">Paid garments</p>
              <p className="font-mono-meta mt-2 text-2xl font-semibold text-[#1A2C5E]">
                {metrics.totalPaidPcs} pcs
              </p>
            </div>
            <div className="border border-[var(--color-border)] bg-[#F4F4F2] p-5">
              <p className="text-xs text-[var(--color-ink-muted)]">Distributed</p>
              <p className="font-mono-meta mt-2 text-2xl font-semibold text-[#1A2C5E]">
                {metrics.pickedUpCount} / {metrics.paidOrderCount}
              </p>
            </div>
          </div>

          <section className="mb-12 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-[var(--color-ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
                <h2 className="text-lg font-semibold text-[#1A2C5E]">
                  PO 1 production size recap (paid orders)
                </h2>
              </div>
              <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                Auto-calculated for vendor sheet
              </span>
            </div>

            <div className="overflow-x-auto border border-[var(--color-border)]">
              <table className="font-mono-meta w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#1A2C5E] text-[#FFFFFF]">
                    <th className="px-4 py-3 font-medium">Garment</th>
                    {SIZE_COLUMNS.map((size) => (
                      <th key={size} className="px-3 py-3 text-center font-medium">
                        {size}
                      </th>
                    ))}
                    <th className="px-4 py-3 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {productionMatrix.map(({ product, counts, total }) => (
                    <tr
                      key={product.slug}
                      className="border-t border-[var(--color-border)] bg-[#FFFFFF] even:bg-[#F4F4F2]"
                    >
                      <td className="px-4 py-3 font-sans text-xs font-medium text-[#1A2C5E]">
                        {product.name}
                      </td>
                      {SIZE_COLUMNS.map((size) => (
                        <td
                          key={size}
                          className={`px-3 py-3 text-center ${
                            counts[size] > 0
                              ? 'font-semibold text-[#1A2C5E]'
                              : 'text-[var(--color-ink-muted)]/50'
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
              <h2 className="text-lg font-semibold text-[#1A2C5E]">
                Order &amp; pickup checklist
              </h2>

              <div className="relative w-full sm:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search order ref or buyer"
                  className="h-9 w-full border border-[var(--color-border-hover)] bg-[#FFFFFF] pl-9 pr-3 text-xs text-[#1A2C5E] placeholder:text-[var(--color-ink-muted)]/70 focus:border-[#1A2C5E]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'All orders' },
                  { id: 'paid', label: 'Paid' },
                  { id: 'pending', label: 'Pending payment' },
                  { id: 'needs-pickup', label: 'Needs pickup' },
                  { id: 'picked-up', label: 'Picked up' },
                ] as const
              ).map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`h-8 border px-3 text-xs font-medium transition-colors duration-150 ${
                      active
                        ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                        : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="overflow-x-auto border border-[var(--color-border)]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#1A2C5E] text-[#FFFFFF]">
                    <th className="px-4 py-3 font-medium">Order ref</th>
                    <th className="px-4 py-3 font-medium">Buyer</th>
                    <th className="px-4 py-3 font-medium">Items</th>
                    <th className="px-4 py-3 font-medium">Fulfillment</th>
                    <th className="px-4 py-3 font-medium">Payment</th>
                    <th className="px-4 py-3 text-right font-medium">Distribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="bg-[#F4F4F2] px-4 py-10 text-center text-xs text-[var(--color-ink-muted)]"
                      >
                        No orders match this filter
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const isPickedUp = order.fulfillmentStatus === 'picked_up';
                      const isUpdating = updatingOrderCode === order.orderCode;
                      return (
                        <tr key={order.orderCode} className="bg-[#FFFFFF] align-top">
                          <td className="px-4 py-4">
                            <div className="font-mono-meta font-semibold text-[#1A2C5E]">
                              {order.orderCode}
                            </div>
                            <div className="font-mono-meta mt-1 text-xs text-[var(--color-ink-muted)]">
                              {order.createdAt.slice(0, 10)}
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <div className="font-medium text-[#1A2C5E]">{order.fullName}</div>
                            <div className="font-mono-meta mt-1 text-xs text-[var(--color-ink-muted)]">
                              {order.phone}
                            </div>
                            {order.instagram ? (
                              <div className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                                {order.instagram}
                              </div>
                            ) : null}
                          </td>

                          <td className="px-4 py-4">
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
                            <div className="font-mono-meta mt-2 font-semibold text-[#1A2C5E]">
                              {formatIdr(idr(order.totalIdr))}
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <div className="font-medium text-[#1A2C5E]">
                              {order.fulfillment === 'pickup'
                                ? 'Self-pickup'
                                : 'Self-booked courier'}
                            </div>
                            {order.pickupNote ? (
                              <div className="mt-1 text-xs text-[var(--color-ink-muted)]">
                                {order.pickupNote}
                              </div>
                            ) : null}
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`font-mono-meta inline-block border px-2 py-0.5 text-xs font-medium capitalize ${
                                order.paymentStatus === 'paid'
                                  ? 'border-[#1A2C5E] bg-[#FBE773] text-[#1A2C5E]'
                                  : 'border-[var(--color-border)] bg-[#F4F4F2] text-[var(--color-ink-muted)]'
                              }`}
                            >
                              {order.paymentStatus}
                            </span>
                            <div className="font-mono-meta mt-1 text-xs text-[var(--color-ink-muted)]">
                              {order.paymentMethod}
                            </div>
                          </td>

                          <td className="px-4 py-4 text-right">
                            <button
                              type="button"
                              disabled={isUpdating || order.paymentStatus !== 'paid'}
                              onClick={() => {
                                void handleToggleFulfillment(order);
                              }}
                              className={`inline-flex h-8 items-center gap-2 border px-3 text-xs font-medium transition-colors duration-150 disabled:opacity-40 ${
                                isPickedUp
                                  ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#1A2C5E]'
                                  : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E] hover:bg-[#FBE773]'
                              }`}
                            >
                              {isPickedUp ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                                  <span>Picked up</span>
                                </>
                              ) : (
                                <span>{isUpdating ? 'Saving' : 'Mark picked up'}</span>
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
            </>
          )}
        </section>
      )}
    </>
  );
}

export default AdminPage;
