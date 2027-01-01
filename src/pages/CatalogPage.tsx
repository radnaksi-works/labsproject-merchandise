import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/commerce/ProductCard';
import { SeoHead } from '../components/editorial/SeoHead';
import { PRODUCTS } from '../data/products';
import {
  CATEGORY_OPTIONS,
  filterProducts,
  SIZE_OPTIONS,
  type CatalogFilter,
} from '../lib/filters';

export function CatalogPage() {
  const [filter, setFilter] = useState<CatalogFilter>({
    category: 'All',
    size: 'All',
  });

  const visibleProducts = useMemo(() => filterProducts(PRODUCTS, filter), [filter]);

  const resetFilters = () => setFilter({ category: 'All', size: 'All' });

  return (
    <>
      <SeoHead
        title="Products · WISPERIA Merchandise"
        description="Browse all five LABSPROJECT 2027 WISPERIA pieces. Filter by category and size, quick-add to bag, and inspect centimeter size charts."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#1A2C5E] pb-6">
          <div className="space-y-2">
            <p className="font-mono-meta text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
              Products · Drop 01
            </p>
            <h1 className="text-4xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E] sm:text-5xl">
              All Products
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              to="/size-guide"
              className="font-mono-meta text-xs font-medium uppercase tracking-[0.12em] text-[#1A2C5E] underline underline-offset-4 transition-opacity hover:opacity-75"
            >
              Size Guide ↗
            </Link>
            <p className="font-mono-meta text-xs uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
              Showing {visibleProducts.length} of {PRODUCTS.length} garments
            </p>
          </div>
        </header>

        <div className="mb-10 space-y-4 border border-[#1A2C5E] bg-[#F4F4F2] p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-meta mr-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A2C5E]">
              Category
            </span>
            {CATEGORY_OPTIONS.map((category) => {
              const active = filter.category === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter((prev) => ({ ...prev, category }))}
                  className={`border px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                    active
                      ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                      : 'border-[#1A2C5E] bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#FBE773]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-meta mr-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A2C5E]">
              Size
            </span>
            {SIZE_OPTIONS.map((size) => {
              const active = filter.size === size;
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter((prev) => ({ ...prev, size }))}
                  className={`font-mono-meta min-w-[2.75rem] border px-2.5 py-2 text-xs font-medium uppercase transition-colors ${
                    active
                      ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                      : 'border-[#1A2C5E] bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#FBE773]'
                  }`}
                >
                  {size}
                </button>
              );
            })}

            {filter.category !== 'All' || filter.size !== 'All' ? (
              <button
                type="button"
                onClick={resetFilters}
                className="font-mono-meta ml-auto text-xs font-medium uppercase tracking-[0.12em] text-[#1A2C5E] underline underline-offset-4 transition-opacity hover:opacity-75"
              >
                Reset filters
              </button>
            ) : null}
          </div>
        </div>

        {visibleProducts.length === 0 ? (
          <div className="border border-[#1A2C5E] bg-[#F4F4F2] p-14 text-center">
            <p className="text-xl font-medium uppercase tracking-[0.1em] text-[#1A2C5E]">
              No garments match those filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 border border-[#1A2C5E] bg-[#1A2C5E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E]"
            >
              Show all 5 items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
