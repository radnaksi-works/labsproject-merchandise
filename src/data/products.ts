import { idr, type Product, type ProductSlug } from '../types/catalog';

export const PRODUCT_BY_SLUG = {
  'wisperia-boxy-hoodie': {
    index: '01',
    slug: 'wisperia-boxy-hoodie',
    name: 'Wisperia Boxy Hoodie',
    category: 'Hoodie',
    silhouette: 'boxy-hoodie',
    colorLabel: 'Misty White',
    fitLabel: 'Boxy Fit',
    fabric: '280gsm Cotton Fleece',
    craftMethod: 'Full embroidery across chest, sleeves, and hood',
    artworkNote: 'Centered Wisperia wordmark embroidered across the top of the hood.',
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    retailPriceIdr: idr(280000),
    images: [
      {
        view: 'front',
        src: '/images/products/boxy-hoodie-front.png',
        alt: 'Wisperia Boxy Hoodie in Misty White, front view with sleeve embroidery',
      },
      {
        view: 'back',
        src: '/images/products/boxy-hoodie-back.png',
        alt: 'Wisperia Boxy Hoodie in Misty White, back view with Wisperia text on hood',
      },
    ],
  },
  'wisperia-swirl-baby-tee': {
    index: '02',
    slug: 'wisperia-swirl-baby-tee',
    name: 'Wisperia Swirl Baby Tee',
    category: 'Baby Tee',
    silhouette: 'baby-tee',
    colorLabel: 'White',
    fitLabel: 'Fitted Crop',
    fabric: '24s Cotton Combed Biowash',
    craftMethod: 'Soft-hand plascharge screen print',
    artworkNote: 'Front swirl and portal starburst illustration across the chest.',
    sizes: ['S', 'M', 'L', 'XL'],
    retailPriceIdr: idr(130000),
    images: [
      {
        view: 'front',
        src: '/images/products/swirl-baby-tee-front.png',
        alt: 'Wisperia Swirl Baby Tee in White, front view with swirl starburst print',
      },
    ],
  },
  'wisperia-spiral-tee': {
    index: '03',
    slug: 'wisperia-spiral-tee',
    name: 'Wisperia Spiral Tee',
    category: 'T-Shirt',
    silhouette: 'regular-tee',
    colorLabel: 'Dark Navy',
    fitLabel: 'Regular Fit',
    fabric: '24s Cotton Combed',
    craftMethod: '8-color screen print, front chest and full back',
    artworkNote: 'Cosmic spiral and star motif on the back with a matching mark on the left chest.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
    retailPriceIdr: idr(145000),
    images: [
      {
        view: 'back',
        src: '/images/products/spiral-tee-back.png',
        alt: 'Wisperia Spiral Tee in Dark Navy, back view with cosmic spiral artwork',
      },
      {
        view: 'front',
        src: '/images/products/spiral-tee-front.png',
        alt: 'Wisperia Spiral Tee in Dark Navy, front view with left chest mark',
      },
    ],
  },
  'wisperia-ribbon-tee': {
    index: '04',
    slug: 'wisperia-ribbon-tee',
    name: 'Wisperia Ribbon Tee',
    category: 'T-Shirt',
    silhouette: 'regular-tee',
    colorLabel: 'Cream',
    fitLabel: 'Regular Fit',
    fabric: '24s Cotton Combed',
    craftMethod: '8-color screen print, front chest and full back',
    artworkNote: 'Winding dragon-ribbon and star artwork on the back with a small chest print.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
    retailPriceIdr: idr(145000),
    images: [
      {
        view: 'back',
        src: '/images/products/ribbon-tee-back.png',
        alt: 'Wisperia Ribbon Tee in Cream, back view with dragon-ribbon illustration',
      },
      {
        view: 'front',
        src: '/images/products/ribbon-tee-front.png',
        alt: 'Wisperia Ribbon Tee in Cream, front view with left chest print',
      },
    ],
  },
  'wisperia-bunny-ringer-baby-tee': {
    index: '05',
    slug: 'wisperia-bunny-ringer-baby-tee',
    name: 'Wisperia Bunny Ringer Baby Tee',
    category: 'Baby Tee',
    silhouette: 'baby-tee',
    colorLabel: 'White with Pink Trim',
    fitLabel: 'Fitted Crop',
    fabric: '24s Cotton Combed Biowash',
    craftMethod: 'Front chest print on pink-trim ringer body',
    artworkNote: 'Pastel chalk bunny and rainbow star illustration on the front chest.',
    sizes: ['S', 'M', 'L', 'XL'],
    retailPriceIdr: idr(130000),
    images: [
      {
        view: 'front',
        src: '/images/products/bunny-ringer-baby-tee-front.png',
        alt: 'Wisperia Bunny Ringer Baby Tee in White with pink trim, front view',
      },
    ],
  },
} as const satisfies Record<ProductSlug, Product>;

export const FLAGSHIP_PRODUCT: Product = PRODUCT_BY_SLUG['wisperia-boxy-hoodie'];

export const CORE_PRODUCTS: readonly Product[] = [
  PRODUCT_BY_SLUG['wisperia-swirl-baby-tee'],
  PRODUCT_BY_SLUG['wisperia-spiral-tee'],
  PRODUCT_BY_SLUG['wisperia-ribbon-tee'],
  PRODUCT_BY_SLUG['wisperia-bunny-ringer-baby-tee'],
];

export const PRODUCTS: readonly [Product, ...Product[]] = [
  FLAGSHIP_PRODUCT,
  ...CORE_PRODUCTS,
];

export const isProductSlug = (value: string): value is ProductSlug =>
  Object.prototype.hasOwnProperty.call(PRODUCT_BY_SLUG, value);
