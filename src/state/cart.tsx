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
import type {
  CartLine,
  CartState,
  CheckoutCustomer,
  MidtransChannel,
  MidtransMode,
  MidtransVaBank,
} from '../types/cart';
import { idr, type IdrAmount, type ProductSlug, type SizeCode } from '../types/catalog';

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
  | { readonly type: 'OPEN_CUSTOMER_FORM' }
  | {
      readonly type: 'OPEN_MIDTRANS_PAYMENT';
      readonly orderCode: string;
      readonly customer: CheckoutCustomer;
      readonly mode: MidtransMode;
    }
  | { readonly type: 'SET_MIDTRANS_CHANNEL'; readonly channel: MidtransChannel }
  | { readonly type: 'SET_MIDTRANS_VA_BANK'; readonly vaBank: MidtransVaBank }
  | {
      readonly type: 'COMPLETE_ORDER';
      readonly orderCode: string;
      readonly customer: CheckoutCustomer;
      readonly paidViaLabel: string;
      readonly mode: MidtransMode;
    }
  | { readonly type: 'RETURN_TO_BAG' };

function computeSubtotal(lines: readonly CartLine[]): IdrAmount {
  const sum = lines.reduce(
    (acc, line) => acc + PRODUCT_BY_SLUG[line.productSlug].retailPriceIdr * line.quantity,
    0,
  );
  return idr(sum);
}

export function generateOrderCode(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `WSP-27-${suffix}`;
}

function cartReducer(state: CartState, action: CartAction): CartState {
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
      return { lines: nextLines, checkout: { step: 'bag' } };
    }
    case 'UPDATE_QTY': {
      if (!Number.isFinite(action.quantity)) {
        return state;
      }
      const floored = Math.floor(action.quantity);
      if (floored <= 0) {
        return {
          lines: state.lines.filter(
            (l) => !(l.productSlug === action.productSlug && l.size === action.size),
          ),
          checkout: { step: 'bag' },
        };
      }
      const clamped = Math.min(MAX_LINE_QTY, floored);
      return {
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
        lines: state.lines.filter(
          (l) => !(l.productSlug === action.productSlug && l.size === action.size),
        ),
        checkout: { step: 'bag' },
      };
    }
    case 'CLEAR_CART': {
      return { lines: [], checkout: { step: 'bag' } };
    }
    case 'OPEN_CUSTOMER_FORM': {
      if (state.lines.length === 0) {
        return state;
      }
      return {
        ...state,
        checkout: { step: 'customer-form' },
      };
    }
    case 'OPEN_MIDTRANS_PAYMENT': {
      if (state.lines.length === 0) {
        return state;
      }
      return {
        ...state,
        checkout: {
          step: 'midtrans-payment',
          orderCode: action.orderCode,
          totalIdr: computeSubtotal(state.lines),
          customer: action.customer,
          mode: action.mode,
          channel: 'qris',
          vaBank: 'mandiri',
        },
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
      const totalIdr =
        state.checkout.step === 'midtrans-payment'
          ? state.checkout.totalIdr
          : computeSubtotal(state.lines);
      return {
        lines: [],
        checkout: {
          step: 'confirmed',
          orderCode: action.orderCode,
          totalIdr,
          customer: action.customer,
          paidViaLabel: action.paidViaLabel,
          mode: action.mode,
          items: state.lines,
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
}

interface CartContextValue {
  readonly state: CartState;
  readonly subtotalIdr: IdrAmount;
  readonly totalCount: number;
  readonly addItem: (productSlug: ProductSlug, size: SizeCode) => void;
  readonly updateQty: (productSlug: ProductSlug, size: SizeCode, quantity: number) => void;
  readonly removeItem: (productSlug: ProductSlug, size: SizeCode) => void;
  readonly clearCart: () => void;
  readonly openCustomerForm: () => void;
  readonly openMidtransPayment: (
    orderCode: string,
    customer: CheckoutCustomer,
    mode: MidtransMode,
  ) => void;
  readonly setMidtransChannel: (channel: MidtransChannel) => void;
  readonly setMidtransVaBank: (vaBank: MidtransVaBank) => void;
  readonly completeOrder: (
    orderCode: string,
    customer: CheckoutCustomer,
    paidViaLabel: string,
    mode: MidtransMode,
  ) => void;
  readonly returnToBag: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function initCartState(): CartState {
  return {
    lines: loadCartLines(),
    checkout: { step: 'bag' },
  };
}

export function CartProvider({ children }: { readonly children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, initCartState);

  useEffect(() => {
    saveCartLines(state.lines);
  }, [state.lines]);

  const subtotalIdr = useMemo(() => computeSubtotal(state.lines), [state.lines]);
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
  const openCustomerForm = useCallback(() => dispatch({ type: 'OPEN_CUSTOMER_FORM' }), []);
  const openMidtransPayment = useCallback(
    (orderCode: string, customer: CheckoutCustomer, mode: MidtransMode) =>
      dispatch({ type: 'OPEN_MIDTRANS_PAYMENT', orderCode, customer, mode }),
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
    ) => dispatch({ type: 'COMPLETE_ORDER', orderCode, customer, paidViaLabel, mode }),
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
