export type IdrAmount = number & { readonly __brand: 'IdrAmount' };

export const idr = (value: number): IdrAmount => {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid IDR amount: ${value}`);
  }
  return Math.round(value) as IdrAmount;
};

export type GarmentCategory = 'Hoodie' | 'Baby Tee' | 'T-Shirt';
type GarmentSilhouette = 'boxy-hoodie' | 'baby-tee' | 'regular-tee';
export type SizeCode = 'XS' | 'S' | 'M' | 'L' | 'XL' | '2XL' | '3XL';
type GarmentView = 'front' | 'back';

export type ProductSlug =
  | 'wisperia-boxy-hoodie'
  | 'wisperia-swirl-baby-tee'
  | 'wisperia-spiral-tee'
  | 'wisperia-ribbon-tee'
  | 'wisperia-bunny-ringer-baby-tee';

interface ProductImage {
  readonly view: GarmentView;
  readonly src: string;
  readonly alt: string;
}

export type SizeChart =
  | {
      readonly silhouette: 'boxy-hoodie' | 'regular-tee';
      readonly label: string;
      readonly hasSleeve: false;
      readonly toleranceCm: '1-2 cm';
      readonly rows: readonly {
        readonly size: SizeCode;
        readonly widthCm: number;
        readonly lengthCm: number;
      }[];
    }
  | {
      readonly silhouette: 'baby-tee';
      readonly label: string;
      readonly hasSleeve: true;
      readonly toleranceCm: '1-2 cm';
      readonly rows: readonly {
        readonly size: SizeCode;
        readonly widthCm: number;
        readonly lengthCm: number;
        readonly sleeveCm: number;
      }[];
    };

export interface Product {
  readonly index: '01' | '02' | '03' | '04' | '05';
  readonly slug: ProductSlug;
  readonly name: string;
  readonly category: GarmentCategory;
  readonly silhouette: GarmentSilhouette;
  readonly colorLabel: string;
  readonly fitLabel: string;
  readonly fabric: string;
  readonly craftMethod: string;
  readonly artworkNote: string;
  readonly sizes: readonly [SizeCode, ...SizeCode[]];
  readonly retailPriceIdr: IdrAmount;
  readonly images: readonly [ProductImage, ...ProductImage[]];
}
