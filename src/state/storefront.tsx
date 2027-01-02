import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { BRAND } from '../data/brand';
import { FAQ_ITEMS } from '../data/info';
import { LOOKBOOK_FRAMES } from '../data/lookbook';
import { PRODUCTS } from '../data/products';
import { idr, type Product, type ProductImage, type SizeCode } from '../types/catalog';
import type { StorefrontConfig, StorefrontProductConfig } from '../types/storefront';

export const DEFAULT_STOREFRONT_CONFIG: StorefrontConfig = {
  poOpen: true,
  poClosedMessage:
    'PO 1 is currently closed. Follow @labs.project on Instagram for the next drop date.',
  editionLabel: BRAND.editionLabel,
  marqueeText: BRAND.marqueeText,
  preloaderAssetUrl: '',
  hero: {
    eyebrow: 'LABSPROJECT 2027 · PO 1 Apparel',
    title: 'Five cut-and-sew garments from the WISPERIA drop',
    subtitle:
      '280gsm embroidered cotton fleece and 24s combed jersey built for Jakarta evenings. Priced in IDR with self-pickup or self-booked courier.',
    imageSrc: '/images/editorial/hero-campaign.jpg',
    imageAlt:
      'Two models in a Jakarta twilight studio wearing the WISPERIA hoodie and navy tee',
    captionLeft: '280gsm fleece · 24s combed cotton · Sizes XS to 3XL',
  },
  products: PRODUCTS.map((p) => ({
    index: p.index,
    slug: p.slug,
    name: p.name,
    category: p.category,
    silhouette: p.silhouette,
    colorLabel: p.colorLabel,
    fitLabel: p.fitLabel,
    fabric: p.fabric,
    craftMethod: p.craftMethod,
    artworkNote: p.artworkNote,
    sizes: [...p.sizes],
    soldOutSizes: [],
    soldOut: false,
    hidden: false,
    retailPriceIdr: Number(p.retailPriceIdr),
    images: p.images.map((img) => ({ ...img })),
  })),
  lookbookFrames: LOOKBOOK_FRAMES.map((frame) => ({ ...frame })),
  infoNotice: {
    title: 'Midtrans checkout · No WhatsApp redirects',
    body: `This storefront runs the PO 1 buyer checkout form and Midtrans Snap payment flow with QRIS, Bank Virtual Account, and E-Wallet, with no WhatsApp redirects. Follow ${BRAND.instagramHandle} for official PO 1 opening dates.`,
  },
  faqs: FAQ_ITEMS.map((item) => ({ ...item })),
};

function toRuntimeProduct(item: StorefrontProductConfig): Product | null {
  const firstSize = item.sizes[0];
  const firstImg = item.images[0];
  if (!firstSize || !firstImg) {
    return null;
  }
  const sizes: [SizeCode, ...SizeCode[]] = [firstSize, ...item.sizes.slice(1)];
  const images: [ProductImage, ...ProductImage[]] = [firstImg, ...item.images.slice(1)];
  return {
    index: item.index,
    slug: item.slug,
    name: item.name,
    category: item.category,
    silhouette: item.silhouette,
    colorLabel: item.colorLabel,
    fitLabel: item.fitLabel,
    fabric: item.fabric,
    craftMethod: item.craftMethod,
    artworkNote: item.artworkNote,
    sizes,
    soldOutSizes: item.soldOutSizes,
    soldOut: item.soldOut,
    hidden: item.hidden,
    retailPriceIdr: idr(item.retailPriceIdr),
    images,
  };
}

interface StorefrontContextValue {
  readonly config: StorefrontConfig;
  readonly allProducts: readonly Product[];
  readonly visibleProducts: readonly Product[];
  readonly productBySlug: Readonly<Record<string, Product>>;
  readonly getProductBySlug: (slug: string) => Product | undefined;
  readonly isProductSlug: (slug: string) => boolean;
  readonly refreshConfig: (fresh?: boolean) => Promise<void>;
  readonly applyConfig: (next: StorefrontConfig) => void;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { readonly children: ReactNode }) {
  const [config, setConfig] = useState<StorefrontConfig>(DEFAULT_STOREFRONT_CONFIG);

  const refreshConfig = useCallback(async (fresh = false) => {
    try {
      const response = await fetch(
        fresh ? '/api/storefront/config?fresh=1' : '/api/storefront/config',
        {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        },
      );
      if (!response.ok) {
        return;
      }
      const data = (await response.json()) as { readonly config?: StorefrontConfig };
      if (data.config && Array.isArray(data.config.products) && data.config.products.length > 0) {
        setConfig(data.config);
      }
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    void refreshConfig(false);
  }, [refreshConfig]);

  const applyConfig = useCallback((next: StorefrontConfig) => {
    setConfig(next);
  }, []);

  const allProducts = useMemo(() => {
    const parsed = config.products
      .map(toRuntimeProduct)
      .filter((item): item is Product => item !== null);
    return parsed.length > 0 ? parsed : PRODUCTS;
  }, [config.products]);

  const visibleProducts = useMemo(() => {
    const visible = allProducts.filter((p) => !p.hidden);
    return visible.length > 0 ? visible : allProducts;
  }, [allProducts]);

  const productBySlug = useMemo<Readonly<Record<string, Product>>>(() => {
    const map: Record<string, Product> = Object.create(null) as Record<string, Product>;
    for (const p of allProducts) {
      map[p.slug] = p;
    }
    return map;
  }, [allProducts]);

  const getProductBySlug = useCallback(
    (slug: string) =>
      Object.prototype.hasOwnProperty.call(productBySlug, slug)
        ? productBySlug[slug]
        : undefined,
    [productBySlug],
  );

  const isProductSlug = useCallback(
    (slug: string) => Object.prototype.hasOwnProperty.call(productBySlug, slug),
    [productBySlug],
  );

  const value = useMemo<StorefrontContextValue>(
    () => ({
      config,
      allProducts,
      visibleProducts,
      productBySlug,
      getProductBySlug,
      isProductSlug,
      refreshConfig,
      applyConfig,
    }),
    [
      config,
      allProducts,
      visibleProducts,
      productBySlug,
      getProductBySlug,
      isProductSlug,
      refreshConfig,
      applyConfig,
    ],
  );

  return (
    <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>
  );
}

export function useStorefront(): StorefrontContextValue {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error('useStorefront must be used inside StorefrontProvider');
  }
  return ctx;
}
