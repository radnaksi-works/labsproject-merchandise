import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import type { ProductSlug } from '../types/catalog';
import type { ActiveOverlay } from '../types/overlay';
import { useCart } from './cart';
import { useStorefront } from './storefront';

interface OverlayContextValue {
  readonly overlay: ActiveOverlay;
  readonly openMobileNav: () => void;
  readonly openCart: () => void;
  readonly openProduct: (slug: ProductSlug) => void;
  readonly closeOverlay: () => void;
}

const OverlayContext = createContext<OverlayContextValue | null>(null);

export function OverlayProvider({ children }: { readonly children: ReactNode }) {
  const { pathname } = useLocation();
  const { isProductSlug } = useStorefront();
  const { returnToBag } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const [overlay, setOverlay] = useState<ActiveOverlay>(() => {
    const item = searchParams.get('item');
    if (item && isProductSlug(item)) {
      return { kind: 'product', productSlug: item };
    }
    return { kind: 'none' };
  });

  const overlayKindRef = useRef(overlay.kind);
  overlayKindRef.current = overlay.kind;

  useEffect(() => {
    const item = searchParams.get('item');
    if (item && isProductSlug(item)) {
      if (overlayKindRef.current === 'cart') {
        returnToBag();
      }
      setOverlay((prev) =>
        prev.kind === 'product' && prev.productSlug === item
          ? prev
          : { kind: 'product', productSlug: item },
      );
      return;
    }
    setOverlay((prev) => (prev.kind === 'product' ? { kind: 'none' } : prev));
  }, [searchParams, returnToBag, isProductSlug]);

  useEffect(() => {
    setOverlay((prev) =>
      prev.kind === 'mobile-nav' || prev.kind === 'cart' ? { kind: 'none' } : prev,
    );
    returnToBag();
  }, [pathname, returnToBag]);

  useEffect(() => {
    if (overlay.kind !== 'mobile-nav') {
      return;
    }
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setOverlay({ kind: 'none' });
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [overlay.kind]);

  const setItemParam = useCallback(
    (slug: ProductSlug | null) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (slug) {
          next.set('item', slug);
        } else {
          next.delete('item');
        }
        return next;
      });
    },
    [setSearchParams],
  );

  const openMobileNav = useCallback(() => {
    if (searchParams.has('item')) {
      setItemParam(null);
    }
    setOverlay({ kind: 'mobile-nav' });
  }, [searchParams, setItemParam]);

  const openCart = useCallback(() => {
    if (searchParams.has('item')) {
      setItemParam(null);
    }
    setOverlay({ kind: 'cart' });
  }, [searchParams, setItemParam]);

  const openProduct = useCallback(
    (productSlug: ProductSlug) => {
      if (overlayKindRef.current === 'cart') {
        returnToBag();
      }
      setOverlay({ kind: 'product', productSlug });
      setItemParam(productSlug);
    },
    [returnToBag, setItemParam],
  );

  const closeOverlay = useCallback(() => {
    if (overlay.kind === 'cart') {
      returnToBag();
    }
    setOverlay({ kind: 'none' });
    if (searchParams.has('item')) {
      setItemParam(null);
    }
  }, [overlay.kind, returnToBag, searchParams, setItemParam]);

  useEffect(() => {
    if (overlay.kind === 'none') {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeOverlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [overlay.kind, closeOverlay]);

  const value = useMemo<OverlayContextValue>(
    () => ({ overlay, openMobileNav, openCart, openProduct, closeOverlay }),
    [overlay, openMobileNav, openCart, openProduct, closeOverlay],
  );

  return <OverlayContext.Provider value={value}>{children}</OverlayContext.Provider>;
}

export function useOverlay(): OverlayContextValue {
  const ctx = useContext(OverlayContext);
  if (!ctx) {
    throw new Error('useOverlay must be used inside OverlayProvider');
  }
  return ctx;
}
