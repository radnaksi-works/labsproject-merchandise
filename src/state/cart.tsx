import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { PRODUCT_BY_SLUG } from '../data/products';
import { loadCartLines, MAX_LINE_QTY, saveCartLines } from '../lib/cartStorage';
import {
  getSafeMidtransRedirectUrl,
  loadPendingOrder,
  savePendingOrder,
} from '../lib/pendingOrderStorage';
import type {
  CartLine,
  CartState,
  CheckoutCustomer,
  MidtransChannel,
  MidtransMode,
  MidtransVaBank,
  PendingOrderRecord,
} from '../types/cart';
import {
  idr,
  type IdrAmount,
  type Product,
  type ProductSlug,
  type SizeCode,
} from '../types/catalog';
import { useStorefront } from './storefront';

type CartAction =
  | { readonly type: 'ADD_ITEM'; readonly productSlug: ProductSlug; readonly size: SizeCode }
  | {
      readonly type: 'UPDATE_QTY';
      readonly productSlug: ProductSlug;
      readonly size: SizeCode;
      readonly quantity: number;
    }
  | {
      readonly type: 'REMOVE_ITEM';
      readonly productSlug: ProductSlug;
      readonly size: SizeCode;
    }
  | { readonly type: 'CLEAR_CART' }
  | { readonly type: 'OPEN_CUSTOMER_FORM'; readonly draftCustomer?: CheckoutCustomer }
  | {
      readonly type: 'OPEN_MIDTRANS_PAYMENT';
      readonly orderCode: string;
      readonly customer: CheckoutCustomer;
      readonly mode: MidtransMode;
      readonly items?: readonly CartLine[];
      readonly totalIdr?: IdrAmount;
      readonly redirectUrl?: string;
    }
  | { readonly type: 'RESUME_PENDING_ORDER' }
  | { readonly type: 'DISMISS_PENDING_ORDER' }
  | { readonly type: 'SET_MIDTRANS_CHANNEL'; readonly channel: MidtransChannel }
  | { readonly type: 'SET_MIDTRANS_VA_BANK'; readonly vaBank: MidtransVaBank }
  | {
      readonly type: 'COMPLETE_ORDER';
      readonly orderCode: string;
      readonly customer: CheckoutCustomer;
      readonly paidViaLabel: string;
      readonly mode: MidtransMode;
      readonly items?: readonly CartLine[];
      readonly totalIdr?: IdrAmount;
    }
  | { readonly type: 'RETURN_TO_BAG' };

function computeSubtotal(
  lines: readonly CartLine[],
  productBySlug: Readonly<Record<string, Product>>,
): IdrAmount {
  const sum = lines.reduce((acc, line) => {
    const prod =
      (Object.prototype.hasOwnProperty.call(productBySlug, line.productSlug)
        ? productBySlug[line.productSlug]
        : undefined) ??
      (Object.prototype.hasOwnProperty.call(PRODUCT_BY_SLUG, line.productSlug)
        ? PRODUCT_BY_SLUG[line.productSlug as keyof typeof PRODUCT_BY_SLUG]
        : undefined);
    return acc + (prod ? prod.retailPriceIdr * line.quantity : 0);
  }, 0);
  return idr(sum);
}

function subtractPaidLines(
  currentLines: readonly CartLine[],
  paidItems: readonly CartLine[],
): CartLine[] {
  const paidQtyByKey = new Map<string, number>();
  for (const item of paidItems) {
    const key = `${item.productSlug}:${item.size}`;
    paidQtyByKey.set(key, (paidQtyByKey.get(key) ?? 0) + item.quantity);
  }

  const remaining: CartLine[] = [];
  for (const line of currentLines) {
    const key = `${line.productSlug}:${line.size}`;
    const paidQty = paidQtyByKey.get(key) ?? 0;
    if (paidQty > 0) {
      const nextQty = line.quantity - paidQty;
      paidQtyByKey.set(key, Math.max(0, paidQty - line.quantity));
      if (nextQty > 0) {
        remaining.push({ ...line, quantity: nextQty });
      }
    } else {
      remaining.push(line);
    }
  }
  return remaining;
}

function createCartReducer(productBySlug: Readonly<Record<string, Product>>) {
  return function cartReducer(state: CartState, action: CartAction): CartState {
    switch (action.type) {
      case 'ADD_ITEM': {
        const idx = state.lines.findIndex(
          (l) => l.productSlug === action.productSlug && l.size === action.size,
        );
        const nextLines =
          idx >= 0
            ? state.lines.map((line, i) =>
                i === idx
                  ? { ...line, quantity: Math.min(MAX_LINE_QTY, line.quantity + 1) }
                  : line,
              )
            : [
                ...state.lines,
                { productSlug: action.productSlug, size: action.size, quantity: 1 },
              ];
        return { ...state, lines: nextLines, checkout: { step: 'bag' } };
      }
      case 'UPDATE_QTY': {
        if (!Number.isFinite(action.quantity)) {
          return state;
        }
        const floored = Math.floor(action.quantity);
        if (floored <= 0) {
          return {
            ...state,
            lines: state.lines.filter(
              (l) => !(l.productSlug === action.productSlug && l.size === action.size),
            ),
            checkout: { step: 'bag' },
          };
        }
        const clamped = Math.min(MAX_LINE_QTY, floored);
        return {
          ...state,
          lines: state.lines.map((l) =>
            l.productSlug === action.productSlug && l.size === action.size
              ? { ...l, quantity: clamped }
              : l,
          ),
          checkout: { step: 'bag' },
        };
      }
      case 'REMOVE_ITEM': {
        return {
          ...state,
          lines: state.lines.filter(
            (l) => !(l.productSlug === action.productSlug && l.size === action.size),
          ),
          checkout: { step: 'bag' },
        };
      }
      case 'CLEAR_CART': {
        return { ...state, lines: [], checkout: { step: 'bag' } };
      }
      case 'OPEN_CUSTOMER_FORM': {
        if (state.lines.length === 0) {
          return state;
        }
        const preservedCustomer =
          action.draftCustomer ??
          (state.checkout.step === 'midtrans-payment'
            ? state.checkout.customer
            : state.checkout.step === 'customer-form'
              ? state.checkout.draftCustomer
              : undefined);
        return {
          ...state,
          checkout: preservedCustomer
            ? { step: 'customer-form', draftCustomer: preservedCustomer }
            : { step: 'customer-form' },
        };
      }
      case 'OPEN_MIDTRANS_PAYMENT': {
        const snapshotItems = action.items ?? state.lines;
        if (snapshotItems.length === 0) {
          return state;
        }
        const snapshotTotal =
          action.totalIdr ?? computeSubtotal(snapshotItems, productBySlug);
        const nextLines =
          action.mode === 'midtrans-live'
            ? subtractPaidLines(state.lines, snapshotItems)
            : state.lines;
        const safeRedirect = getSafeMidtransRedirectUrl(action.redirectUrl) ?? '';
        const nextPendingOrder: PendingOrderRecord | null =
          action.mode === 'midtrans-live'
            ? {
                orderCode: action.orderCode,
                createdAt: Date.now(),
                totalIdr: snapshotTotal,
                customer: action.customer,
                items: snapshotItems,
                redirectUrl: safeRedirect,
              }
            : state.pendingOrder;
        return {
          lines: nextLines,
          pendingOrder: nextPendingOrder,
          checkout: {
            step: 'midtrans-payment',
            orderCode: action.orderCode,
            totalIdr: snapshotTotal,
            customer: action.customer,
            mode: action.mode,
            channel: 'qris',
            vaBank: 'mandiri',
            items: snapshotItems,
            redirectUrl: safeRedirect,
          },
        };
      }
      case 'RESUME_PENDING_ORDER': {
        if (!state.pendingOrder) {
          return state;
        }
        return {
          ...state,
          checkout: {
            step: 'midtrans-payment',
            orderCode: state.pendingOrder.orderCode,
            totalIdr: state.pendingOrder.totalIdr,
            customer: state.pendingOrder.customer,
            mode: 'midtrans-live',
            channel: 'qris',
            vaBank: 'mandiri',
            items: state.pendingOrder.items,
            redirectUrl: state.pendingOrder.redirectUrl,
          },
        };
      }
      case 'DISMISS_PENDING_ORDER': {
        return {
          ...state,
          pendingOrder: null,
          checkout:
            state.checkout.step === 'midtrans-payment' ? { step: 'bag' } : state.checkout,
        };
      }
      case 'SET_MIDTRANS_CHANNEL': {
        if (state.checkout.step !== 'midtrans-payment') {
          return state;
        }
        return {
          ...state,
          checkout: { ...state.checkout, channel: action.channel },
        };
      }
      case 'SET_MIDTRANS_VA_BANK': {
        if (state.checkout.step !== 'midtrans-payment') {
          return state;
        }
        return {
          ...state,
          checkout: { ...state.checkout, vaBank: action.vaBank },
        };
      }
      case 'COMPLETE_ORDER': {
        const paidItems =
          action.items ??
          (state.checkout.step === 'midtrans-payment' ? state.checkout.items : state.lines);
        const totalIdr =
          action.totalIdr ??
          (state.checkout.step === 'midtrans-payment'
            ? state.checkout.totalIdr
            : computeSubtotal(paidItems, productBySlug));
        const nextPendingOrder =
          state.pendingOrder && state.pendingOrder.orderCode === action.orderCode
            ? null
            : state.pendingOrder;
        return {
          lines: subtractPaidLines(state.lines, paidItems),
          pendingOrder: nextPendingOrder,
          checkout: {
            step: 'confirmed',
            orderCode: action.orderCode,
            totalIdr,
            customer: action.customer,
            paidViaLabel: action.paidViaLabel,
            mode: action.mode,
            items: paidItems,
          },
        };
      }
      case 'RETURN_TO_BAG': {
        if (state.checkout.step === 'bag') {
          return state;
        }
        return { ...state, checkout: { step: 'bag' } };
      }
      default: {
        const _exhaustive: never = action;
        return _exhaustive;
      }
    }
  };
}

interface CartContextValue {
  readonly state: CartState;
  readonly subtotalIdr: IdrAmount;
  readonly totalCount: number;
  readonly addItem: (productSlug: ProductSlug, size: SizeCode) => void;
  readonly updateQty: (productSlug: ProductSlug, size: SizeCode, quantity: number) => void;
  readonly removeItem: (productSlug: ProductSlug, size: SizeCode) => void;
  readonly clearCart: () => void;
  readonly openCustomerForm: (draftCustomer?: CheckoutCustomer) => void;
  readonly openMidtransPayment: (
    orderCode: string,
    customer: CheckoutCustomer,
    mode: MidtransMode,
    items?: readonly CartLine[],
    totalIdr?: IdrAmount,
    redirectUrl?: string,
  ) => void;
  readonly resumePendingOrder: () => void;
  readonly dismissPendingOrder: () => void;
  readonly setMidtransChannel: (channel: MidtransChannel) => void;
  readonly setMidtransVaBank: (vaBank: MidtransVaBank) => void;
  readonly completeOrder: (
    orderCode: string,
    customer: CheckoutCustomer,
    paidViaLabel: string,
    mode: MidtransMode,
    items?: readonly CartLine[],
    totalIdr?: IdrAmount,
  ) => void;
  readonly returnToBag: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { readonly children: ReactNode }) {
  const { productBySlug } = useStorefront();
  const reducer = useMemo(() => createCartReducer(productBySlug), [productBySlug]);
  const [state, dispatch] = useReducer(reducer, productBySlug, (map): CartState => ({
    lines: loadCartLines(map),
    checkout: { step: 'bag' },
    pendingOrder: loadPendingOrder(map),
  }));

  useEffect(() => {
    saveCartLines(state.lines);
  }, [state.lines]);

  useEffect(() => {
    savePendingOrder(state.pendingOrder);
  }, [state.pendingOrder]);

  const subtotalIdr = useMemo(
    () => computeSubtotal(state.lines, productBySlug),
    [state.lines, productBySlug],
  );
  const totalCount = useMemo(
    () => state.lines.reduce((acc, line) => acc + line.quantity, 0),
    [state.lines],
  );

  const addItem = useCallback((productSlug: ProductSlug, size: SizeCode) => {
    dispatch({ type: 'ADD_ITEM', productSlug, size });
  }, []);

  const updateQty = useCallback(
    (productSlug: ProductSlug, size: SizeCode, quantity: number) => {
      dispatch({ type: 'UPDATE_QTY', productSlug, size, quantity });
    },
    [],
  );

  const removeItem = useCallback((productSlug: ProductSlug, size: SizeCode) => {
    dispatch({ type: 'REMOVE_ITEM', productSlug, size });
  }, []);

  const clearCart = useCallback(() => dispatch({ type: 'CLEAR_CART' }), []);
  const openCustomerForm = useCallback(
    (draftCustomer?: CheckoutCustomer) =>
      dispatch({ type: 'OPEN_CUSTOMER_FORM', draftCustomer }),
    [],
  );
  const openMidtransPayment = useCallback(
    (
      orderCode: string,
      customer: CheckoutCustomer,
      mode: MidtransMode,
      items?: readonly CartLine[],
      totalIdr?: IdrAmount,
      redirectUrl?: string,
    ) =>
      dispatch({
        type: 'OPEN_MIDTRANS_PAYMENT',
        orderCode,
        customer,
        mode,
        items,
        totalIdr,
        redirectUrl,
      }),
    [],
  );
  const resumePendingOrder = useCallback(
    () => dispatch({ type: 'RESUME_PENDING_ORDER' }),
    [],
  );
  const dismissPendingOrder = useCallback(
    () => dispatch({ type: 'DISMISS_PENDING_ORDER' }),
    [],
  );
  const setMidtransChannel = useCallback(
    (channel: MidtransChannel) => dispatch({ type: 'SET_MIDTRANS_CHANNEL', channel }),
    [],
  );
  const setMidtransVaBank = useCallback(
    (vaBank: MidtransVaBank) => dispatch({ type: 'SET_MIDTRANS_VA_BANK', vaBank }),
    [],
  );
  const completeOrder = useCallback(
    (
      orderCode: string,
      customer: CheckoutCustomer,
      paidViaLabel: string,
      mode: MidtransMode,
      items?: readonly CartLine[],
      totalIdr?: IdrAmount,
    ) =>
      dispatch({
        type: 'COMPLETE_ORDER',
        orderCode,
        customer,
        paidViaLabel,
        mode,
        items,
        totalIdr,
      }),
    [],
  );
  const returnToBag = useCallback(() => dispatch({ type: 'RETURN_TO_BAG' }), []);

  const value = useMemo<CartContextValue>(
    () => ({
      state,
      subtotalIdr,
      totalCount,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      openCustomerForm,
      openMidtransPayment,
      resumePendingOrder,
      dismissPendingOrder,
      setMidtransChannel,
      setMidtransVaBank,
      completeOrder,
      returnToBag,
    }),
    [
      state,
      subtotalIdr,
      totalCount,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      openCustomerForm,
      openMidtransPayment,
      resumePendingOrder,
      dismissPendingOrder,
      setMidtransChannel,
      setMidtransVaBank,
      completeOrder,
      returnToBag,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
