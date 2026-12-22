import type { ProductSlug } from './catalog';

export type ActiveOverlay =
  | { readonly kind: 'none' }
  | { readonly kind: 'mobile-nav' }
  | { readonly kind: 'cart' }
  | { readonly kind: 'product'; readonly productSlug: ProductSlug };
