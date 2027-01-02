import { isPlainObject } from './adminAuth.js';

export type StorefrontCategory = 'Hoodie' | 'Baby Tee' | 'T-Shirt' | 'Knitwear';
export type StorefrontSilhouette = 'boxy-hoodie' | 'baby-tee' | 'regular-tee';
export type StorefrontSizeCode = 'XS' | 'S' | 'M' | 'L' | 'XL' | '2XL' | '3XL';
export type StorefrontImageView = 'front' | 'back';

export interface StorefrontProductImage {
  readonly view: StorefrontImageView;
  readonly src: string;
  readonly alt: string;
}

export interface StorefrontProduct {
  readonly index: string;
  readonly slug: string;
  readonly name: string;
  readonly category: StorefrontCategory;
  readonly silhouette: StorefrontSilhouette;
  readonly colorLabel: string;
  readonly fitLabel: string;
  readonly fabric: string;
  readonly craftMethod: string;
  readonly artworkNote: string;
  readonly sizes: readonly StorefrontSizeCode[];
  readonly soldOutSizes: readonly StorefrontSizeCode[];
  readonly soldOut: boolean;
  readonly hidden: boolean;
  readonly retailPriceIdr: number;
  readonly images: readonly StorefrontProductImage[];
}

export interface StorefrontHero {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly captionLeft: string;
}

export interface StorefrontLookbookFrame {
  readonly id: string;
  readonly plate: string;
  readonly title: string;
  readonly caption: string;
  readonly location: string;
  readonly src: string;
  readonly alt: string;
  readonly featuredSlug: string;
}

export interface StorefrontInfoNotice {
  readonly title: string;
  readonly body: string;
}

export interface StorefrontFaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export interface StorefrontConfig {
  readonly poOpen: boolean;
  readonly poClosedMessage: string;
  readonly editionLabel: string;
  readonly marqueeText: string;
  readonly preloaderAssetUrl: string;
  readonly hero: StorefrontHero;
  readonly products: readonly StorefrontProduct[];
  readonly lookbookFrames: readonly StorefrontLookbookFrame[];
  readonly infoNotice: StorefrontInfoNotice;
  readonly faqs: readonly StorefrontFaqItem[];
}

const VALID_CATEGORIES = new Set<StorefrontCategory>([
  'Hoodie',
  'Baby Tee',
  'T-Shirt',
  'Knitwear',
]);
const VALID_SILHOUETTES = new Set<StorefrontSilhouette>([
  'boxy-hoodie',
  'baby-tee',
  'regular-tee',
]);
const VALID_SIZES = new Set<StorefrontSizeCode>(['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL']);
const VALID_VIEWS = new Set<StorefrontImageView>(['front', 'back']);
const FORBIDDEN_SLUGS = new Set([
  '__proto__',
  'constructor',
  'prototype',
  'tostring',
  'valueof',
  'hasownproperty',
]);

export const DEFAULT_STOREFRONT_CONFIG: StorefrontConfig = {
  poOpen: true,
  poClosedMessage:
    'PO 1 is currently closed. Follow @labs.project on Instagram for the next drop date.',
  editionLabel: "LABSPROJECT '27",
  marqueeText:
    'WISPERIA MERCHANDISE ✦ LABSPROJECT 2027 ✦ DROP 01 · IDR ✦ WHERE REALITY FADES ✦ ',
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
  products: [
    {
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
      soldOutSizes: [],
      soldOut: false,
      hidden: false,
      retailPriceIdr: 280000,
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
    {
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
      soldOutSizes: [],
      soldOut: false,
      hidden: false,
      retailPriceIdr: 130000,
      images: [
        {
          view: 'front',
          src: '/images/products/swirl-baby-tee-front.png',
          alt: 'Wisperia Swirl Baby Tee in White, front view with swirl starburst print',
        },
      ],
    },
    {
      index: '03',
      slug: 'wisperia-spiral-tee',
      name: 'Wisperia Spiral Tee',
      category: 'T-Shirt',
      silhouette: 'regular-tee',
      colorLabel: 'Dark Navy',
      fitLabel: 'Regular Fit',
      fabric: '24s Cotton Combed',
      craftMethod: '8-color screen print, front chest and full back',
      artworkNote:
        'Cosmic spiral and star motif on the back with a matching mark on the left chest.',
      sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
      soldOutSizes: [],
      soldOut: false,
      hidden: false,
      retailPriceIdr: 145000,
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
    {
      index: '04',
      slug: 'wisperia-ribbon-tee',
      name: 'Wisperia Ribbon Tee',
      category: 'T-Shirt',
      silhouette: 'regular-tee',
      colorLabel: 'Cream',
      fitLabel: 'Regular Fit',
      fabric: '24s Cotton Combed',
      craftMethod: '8-color screen print, front chest and full back',
      artworkNote:
        'Winding dragon-ribbon and star artwork on the back with a small chest print.',
      sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
      soldOutSizes: [],
      soldOut: false,
      hidden: false,
      retailPriceIdr: 145000,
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
    {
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
      soldOutSizes: [],
      soldOut: false,
      hidden: false,
      retailPriceIdr: 130000,
      images: [
        {
          view: 'front',
          src: '/images/products/bunny-ringer-baby-tee-front.png',
          alt: 'Wisperia Bunny Ringer Baby Tee in White with pink trim, front view',
        },
      ],
    },
  ],
  lookbookFrames: [
    {
      id: 'plate-01',
      plate: 'PLATE 01',
      title: 'Moonlit Fleece',
      caption: 'Misty white 280gsm boxy hoodie under cobalt gel light.',
      location: 'Studio study, Jakarta',
      src: '/images/editorial/lookbook-01.jpg',
      alt: 'Model wearing a misty white boxy hoodie against a cream wall with cobalt moonlit projection',
      featuredSlug: 'wisperia-boxy-hoodie',
    },
    {
      id: 'plate-02',
      plate: 'PLATE 02',
      title: 'Blue Hour Swirl',
      caption: 'Fitted crop 24s combed biowash baby tee styled for twilight.',
      location: 'Rooftop courtyard, dusk',
      src: '/images/editorial/lookbook-02.jpg',
      alt: 'Model wearing a white crop baby tee at dusk with magenta and cobalt lighting',
      featuredSlug: 'wisperia-swirl-baby-tee',
    },
    {
      id: 'plate-03',
      plate: 'PLATE 03',
      title: 'Spiral and Ribbon',
      caption: 'Dark navy and cream regular-fit tees with 8-color back artwork.',
      location: 'Concrete stair, Jakarta',
      src: '/images/editorial/lookbook-03.jpg',
      alt: 'Two models in a dark navy t-shirt and cream t-shirt beside a concrete staircase at blue hour',
      featuredSlug: 'wisperia-spiral-tee',
    },
    {
      id: 'plate-04',
      plate: 'PLATE 04',
      title: 'Drop 01 Key Frame',
      caption: 'Full-width campaign frame pairing fleece embroidery with navy jersey.',
      location: 'Twilight studio, Jakarta',
      src: '/images/editorial/hero-campaign.jpg',
      alt: 'Two Indonesian youth models in an atmospheric Jakarta twilight studio',
      featuredSlug: 'wisperia-boxy-hoodie',
    },
  ],
  infoNotice: {
    title: 'Midtrans checkout · No WhatsApp redirects',
    body: 'This storefront runs the PO 1 buyer checkout form and Midtrans Snap payment flow with QRIS, Bank Virtual Account, and E-Wallet, with no WhatsApp redirects. Follow @labs.project for official PO 1 opening dates.',
  },
  faqs: [
    {
      id: 'demo-preview',
      question: 'Is Midtrans payment charging real money right now?',
      answer:
        'Not yet. Checkout is currently running in Midtrans Sandbox Preview so buyers and committee members can test the complete checkout form, QRIS, Bank VA, and receipt flow without real charges and with no WhatsApp redirects.',
    },
    {
      id: 'pricing-idr',
      question: 'How does shipping or pickup work for PO 1?',
      answer:
        'All PO 1 prices are net merchandise prices with Rp 0 shipping charged on the website. Buyers choose either Self-Pickup at the school or event desk, or Buyer-Arranged Courier (GoSend, GrabExpress, or Lalamove) once distribution opens.',
    },
    {
      id: 'sizing-fit',
      question: 'How do the three garment fits differ?',
      answer:
        'The Boxy Fit Hoodie runs wide through the body with a slightly cropped length. Baby Tees follow a fitted cropped silhouette with shorter sleeves, while Regular T-Shirts follow a standard unisex cut from XS to 3XL.',
    },
    {
      id: 'tolerance',
      question: 'Why is there a 1 to 2 cm size tolerance?',
      answer:
        'Cut-and-sew cotton jersey and heavyweight fleece naturally shift slightly during stitching, biowashing, and heat curing. Allow a 1 to 2 cm variance from the flat-lay measurements listed in the Size Guide.',
    },
    {
      id: 'updates',
      question: 'Where will official drop dates and restocks be posted?',
      answer:
        'Follow @labs.project on Instagram for official launch dates, pickup or shipping details, and drop announcements for LABSPROJECT 2027.',
    },
  ],
};

let previewConfig: StorefrontConfig = DEFAULT_STOREFRONT_CONFIG;

function isSafeAssetUrl(value: string, allowEmpty = false): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return allowEmpty;
  }
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && trimmed.length <= 500;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && trimmed.length <= 500;
  } catch {
    return false;
  }
}

function cleanStr(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLen);
}

export function validateStorefrontConfig(
  raw: unknown,
): { readonly ok: true; readonly config: StorefrontConfig } | { readonly ok: false; readonly error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Invalid storefront config object.' };
  }

  const poOpen = typeof raw.poOpen === 'boolean' ? raw.poOpen : true;
  const poClosedMessage =
    cleanStr(raw.poClosedMessage, 240) || DEFAULT_STOREFRONT_CONFIG.poClosedMessage;
  const editionLabel =
    cleanStr(raw.editionLabel, 40) || DEFAULT_STOREFRONT_CONFIG.editionLabel;
  const marqueeText =
    cleanStr(raw.marqueeText, 260) || DEFAULT_STOREFRONT_CONFIG.marqueeText;
  const preloaderAssetUrl = cleanStr(raw.preloaderAssetUrl, 500);
  if (!isSafeAssetUrl(preloaderAssetUrl, true)) {
    return { ok: false, error: 'Invalid preloader asset URL.' };
  }

  if (!isPlainObject(raw.hero)) {
    return { ok: false, error: 'Hero section is required.' };
  }
  const heroImageSrc = cleanStr(raw.hero.imageSrc, 500);
  if (!isSafeAssetUrl(heroImageSrc, false)) {
    return { ok: false, error: 'Invalid hero image URL.' };
  }
  const hero: StorefrontHero = {
    eyebrow: cleanStr(raw.hero.eyebrow, 80) || DEFAULT_STOREFRONT_CONFIG.hero.eyebrow,
    title: cleanStr(raw.hero.title, 140) || DEFAULT_STOREFRONT_CONFIG.hero.title,
    subtitle: cleanStr(raw.hero.subtitle, 320) || DEFAULT_STOREFRONT_CONFIG.hero.subtitle,
    imageSrc: heroImageSrc,
    imageAlt: cleanStr(raw.hero.imageAlt, 180) || 'WISPERIA campaign hero',
    captionLeft:
      cleanStr(raw.hero.captionLeft, 120) || DEFAULT_STOREFRONT_CONFIG.hero.captionLeft,
  };

  if (!Array.isArray(raw.products) || raw.products.length === 0 || raw.products.length > 20) {
    return { ok: false, error: 'Storefront must have between 1 and 20 products.' };
  }

  const seenSlugs = new Set<string>();
  const products: StorefrontProduct[] = [];

  for (let i = 0; i < raw.products.length; i += 1) {
    const item = raw.products[i];
    if (!isPlainObject(item)) {
      return { ok: false, error: `Product #${i + 1} is invalid.` };
    }
    const slug = cleanStr(item.slug, 64).toLowerCase();
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      FORBIDDEN_SLUGS.has(slug) ||
      seenSlugs.has(slug)
    ) {
      return { ok: false, error: `Product #${i + 1} has an invalid or duplicate slug.` };
    }
    seenSlugs.add(slug);

    const name = cleanStr(item.name, 80);
    if (name.length < 2) {
      return { ok: false, error: `Product #${i + 1} name must be at least 2 characters.` };
    }

    const category =
      typeof item.category === 'string' && VALID_CATEGORIES.has(item.category as StorefrontCategory)
        ? (item.category as StorefrontCategory)
        : null;
    if (!category) {
      return { ok: false, error: `Product "${name}" has an invalid category.` };
    }

    const silhouette =
      typeof item.silhouette === 'string' &&
      VALID_SILHOUETTES.has(item.silhouette as StorefrontSilhouette)
        ? (item.silhouette as StorefrontSilhouette)
        : null;
    if (!silhouette) {
      return { ok: false, error: `Product "${name}" has an invalid size chart silhouette.` };
    }

    const retailPriceIdr =
      typeof item.retailPriceIdr === 'number' && Number.isInteger(item.retailPriceIdr)
        ? item.retailPriceIdr
        : 0;
    if (retailPriceIdr < 1000 || retailPriceIdr > 50_000_000) {
      return {
        ok: false,
        error: `Product "${name}" price must be an integer between Rp 1.000 and Rp 50.000.000.`,
      };
    }

    if (!Array.isArray(item.sizes) || item.sizes.length === 0) {
      return { ok: false, error: `Product "${name}" must have at least one size.` };
    }
    const sizes: StorefrontSizeCode[] = [];
    for (const s of item.sizes) {
      if (typeof s === 'string' && VALID_SIZES.has(s as StorefrontSizeCode)) {
        const sizeCode = s as StorefrontSizeCode;
        if (!sizes.includes(sizeCode)) {
          sizes.push(sizeCode);
        }
      }
    }
    if (sizes.length === 0) {
      return { ok: false, error: `Product "${name}" has no valid sizes.` };
    }

    const soldOutSizes: StorefrontSizeCode[] = [];
    if (Array.isArray(item.soldOutSizes)) {
      for (const s of item.soldOutSizes) {
        if (
          typeof s === 'string' &&
          sizes.includes(s as StorefrontSizeCode) &&
          !soldOutSizes.includes(s as StorefrontSizeCode)
        ) {
          soldOutSizes.push(s as StorefrontSizeCode);
        }
      }
    }

    if (!Array.isArray(item.images) || item.images.length === 0 || item.images.length > 6) {
      return { ok: false, error: `Product "${name}" must have 1 to 6 images.` };
    }
    const images: StorefrontProductImage[] = [];
    for (const img of item.images) {
      if (!isPlainObject(img)) {
        return { ok: false, error: `Product "${name}" contains an invalid image entry.` };
      }
      const src = cleanStr(img.src, 500);
      if (!isSafeAssetUrl(src, false)) {
        return { ok: false, error: `Product "${name}" contains an invalid image URL.` };
      }
      const view =
        typeof img.view === 'string' && VALID_VIEWS.has(img.view as StorefrontImageView)
          ? (img.view as StorefrontImageView)
          : 'front';
      images.push({
        view,
        src,
        alt: cleanStr(img.alt, 180) || `${name} ${view} view`,
      });
    }

    products.push({
      index: String(i + 1).padStart(2, '0'),
      slug,
      name,
      category,
      silhouette,
      colorLabel: cleanStr(item.colorLabel, 60) || 'Standard',
      fitLabel: cleanStr(item.fitLabel, 40) || 'Regular Fit',
      fabric: cleanStr(item.fabric, 80) || '24s Cotton Combed',
      craftMethod: cleanStr(item.craftMethod, 120) || 'Screen print',
      artworkNote: cleanStr(item.artworkNote, 200),
      sizes,
      soldOutSizes,
      soldOut: Boolean(item.soldOut),
      hidden: Boolean(item.hidden),
      retailPriceIdr,
      images,
    });
  }

  const firstSlug = products[0]?.slug ?? 'wisperia-boxy-hoodie';

  const lookbookFrames: StorefrontLookbookFrame[] = [];
  if (Array.isArray(raw.lookbookFrames) && raw.lookbookFrames.length > 0) {
    if (raw.lookbookFrames.length > 12) {
      return { ok: false, error: 'Maximum 12 lookbook plates allowed.' };
    }
    for (let i = 0; i < raw.lookbookFrames.length; i += 1) {
      const frame = raw.lookbookFrames[i];
      if (!isPlainObject(frame)) {
        return { ok: false, error: `Lookbook plate #${i + 1} is invalid.` };
      }
      const src = cleanStr(frame.src, 500);
      if (!isSafeAssetUrl(src, false)) {
        return { ok: false, error: `Lookbook plate #${i + 1} has an invalid image URL.` };
      }
      const featuredSlug = cleanStr(frame.featuredSlug, 64).toLowerCase();
      lookbookFrames.push({
        id: cleanStr(frame.id, 40) || `plate-${String(i + 1).padStart(2, '0')}`,
        plate: cleanStr(frame.plate, 30) || `PLATE ${String(i + 1).padStart(2, '0')}`,
        title: cleanStr(frame.title, 80) || `Plate ${i + 1}`,
        caption: cleanStr(frame.caption, 200),
        location: cleanStr(frame.location, 80) || 'Jakarta',
        src,
        alt: cleanStr(frame.alt, 180) || `WISPERIA lookbook plate ${i + 1}`,
        featuredSlug: seenSlugs.has(featuredSlug) ? featuredSlug : firstSlug,
      });
    }
  } else {
    lookbookFrames.push(...DEFAULT_STOREFRONT_CONFIG.lookbookFrames);
  }

  const infoNotice: StorefrontInfoNotice = isPlainObject(raw.infoNotice)
    ? {
        title:
          cleanStr(raw.infoNotice.title, 120) || DEFAULT_STOREFRONT_CONFIG.infoNotice.title,
        body:
          cleanStr(raw.infoNotice.body, 500) || DEFAULT_STOREFRONT_CONFIG.infoNotice.body,
      }
    : DEFAULT_STOREFRONT_CONFIG.infoNotice;

  const faqs: StorefrontFaqItem[] = [];
  if (Array.isArray(raw.faqs)) {
    if (raw.faqs.length > 20) {
      return { ok: false, error: 'Maximum 20 FAQ items allowed.' };
    }
    for (let i = 0; i < raw.faqs.length; i += 1) {
      const f = raw.faqs[i];
      if (!isPlainObject(f)) {
        continue;
      }
      const question = cleanStr(f.question, 160);
      const answer = cleanStr(f.answer, 600);
      if (question && answer) {
        faqs.push({
          id: cleanStr(f.id, 40) || `faq-${i + 1}`,
          question,
          answer,
        });
      }
    }
  } else {
    faqs.push(...DEFAULT_STOREFRONT_CONFIG.faqs);
  }

  return {
    ok: true,
    config: {
      poOpen,
      poClosedMessage,
      editionLabel,
      marqueeText,
      preloaderAssetUrl,
      hero,
      products,
      lookbookFrames,
      infoNotice,
      faqs,
    },
  };
}

interface SupabaseConfig {
  readonly url: string;
  readonly serviceKey: string;
}

function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '') ?? '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';
  if (!url || !serviceKey) {
    return null;
  }
  return { url, serviceKey };
}

function getSupabaseHeaders(
  serviceKey: string,
  extra?: Record<string, string>,
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: serviceKey,
    ...(extra ?? {}),
  };
  if (serviceKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  return headers;
}

export async function getStorefrontConfig(): Promise<StorefrontConfig> {
  const supa = getSupabaseConfig();
  if (!supa) {
    return previewConfig;
  }

  try {
    const response = await fetch(
      `${supa.url}/rest/v1/wisperia_storefront_config?id=eq.live&select=config&limit=1`,
      {
        headers: getSupabaseHeaders(supa.serviceKey),
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!response.ok) {
      console.error('Supabase getStorefrontConfig fallback to default:', response.status);
      return DEFAULT_STOREFRONT_CONFIG;
    }

    const rows = (await response.json()) as Array<{ readonly config?: unknown }>;
    const row = rows[0];
    if (!row || !row.config) {
      return DEFAULT_STOREFRONT_CONFIG;
    }

    const validated = validateStorefrontConfig(row.config);
    return validated.ok ? validated.config : DEFAULT_STOREFRONT_CONFIG;
  } catch (error) {
    console.error('Supabase getStorefrontConfig error, using default:', error);
    return DEFAULT_STOREFRONT_CONFIG;
  }
}

export async function saveStorefrontConfig(config: StorefrontConfig): Promise<void> {
  const supa = getSupabaseConfig();
  if (!supa) {
    previewConfig = config;
    return;
  }

  const response = await fetch(`${supa.url}/rest/v1/wisperia_storefront_config`, {
    method: 'POST',
    headers: getSupabaseHeaders(supa.serviceKey, {
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    }),
    body: JSON.stringify({
      id: 'live',
      config,
      updated_at: new Date().toISOString(),
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    console.error('Supabase saveStorefrontConfig failed:', response.status, text);
    throw new Error(
      'Unable to save storefront config. Run the updated supabase/schema.sql in Supabase SQL Editor first.',
    );
  }
}
