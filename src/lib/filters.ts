import type { GarmentCategory, Product, SizeCode } from '../types/catalog';

export const CATEGORY_OPTIONS: readonly ('All' | GarmentCategory)[] = [
  'All',
  'Hoodie',
  'Baby Tee',
  'T-Shirt',
];

export function getCategoryOptions(
  products: readonly Product[],
): readonly ('All' | GarmentCategory)[] {
  const present = new Set<GarmentCategory>(products.map((p) => p.category));
  const ordered: GarmentCategory[] = ['Hoodie', 'Baby Tee', 'T-Shirt', 'Knitwear'];
  return ['All', ...ordered.filter((cat) => present.has(cat))];
}

export const SIZE_OPTIONS: readonly ('All' | SizeCode)[] = [
  'All',
  'XS',
  'S',
  'M',
  'L',
  'XL',
  '2XL',
  '3XL',
];

export interface CatalogFilter {
  readonly category: 'All' | GarmentCategory;
  readonly size: 'All' | SizeCode;
}

export function filterProducts(
  products: readonly Product[],
  filter: CatalogFilter,
): Product[] {
  return products.filter((product) => {
    const matchesCategory =
      filter.category === 'All' || product.category === filter.category;
    const matchesSize =
      filter.size === 'All' || product.sizes.includes(filter.size);
    return matchesCategory && matchesSize;
  });
}
