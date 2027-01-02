import type {
  GarmentCategory,
  GarmentSilhouette,
  ProductImage,
  SizeCode,
} from './catalog';

export interface StorefrontProductConfig {
  readonly index: string;
  readonly slug: string;
  readonly name: string;
  readonly category: GarmentCategory;
  readonly silhouette: GarmentSilhouette;
  readonly colorLabel: string;
  readonly fitLabel: string;
  readonly fabric: string;
  readonly craftMethod: string;
  readonly artworkNote: string;
  readonly sizes: readonly SizeCode[];
  readonly soldOutSizes: readonly SizeCode[];
  readonly soldOut: boolean;
  readonly hidden: boolean;
  readonly retailPriceIdr: number;
  readonly images: readonly ProductImage[];
}

export interface StorefrontHeroConfig {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly captionLeft: string;
}

export interface StorefrontLookbookFrameConfig {
  readonly id: string;
  readonly plate: string;
  readonly title: string;
  readonly caption: string;
  readonly location: string;
  readonly src: string;
  readonly alt: string;
  readonly featuredSlug: string;
}

export interface StorefrontInfoNoticeConfig {
  readonly title: string;
  readonly body: string;
}

export interface StorefrontFaqConfig {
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
  readonly hero: StorefrontHeroConfig;
  readonly products: readonly StorefrontProductConfig[];
  readonly lookbookFrames: readonly StorefrontLookbookFrameConfig[];
  readonly infoNotice: StorefrontInfoNoticeConfig;
  readonly faqs: readonly StorefrontFaqConfig[];
}
