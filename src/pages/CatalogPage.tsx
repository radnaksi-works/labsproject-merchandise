import { useMemo, useState } from 'react';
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
        <header
          className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-6"
          style={{ borderColor: 'var(--color-border-strong)' }}
        >
          <div className="space-y-1.5">
            <p
              className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'var(--color-accent-cobalt)' }}
            >
              Products · Drop 01
            </p>
            <h1 className="font-display text-5xl font-bold uppercase tracking-tight sm:text-6xl">
              All Products
            </h1>
          </div>
          <p className="font-mono-meta text-xs uppercase tabular-nums" style={{ color: 'var(--color-ink-muted)' }}>
            Showing {visibleProducts.length} of {PRODUCTS.length} garments
          </p>
        </header>

        <div
          className="mb-8 space-y-4 border p-4 sm:p-5"
          style={{
            backgroundColor: 'var(--color-canvas-alt)',
            borderColor: 'var(--color-border-strong)',
          }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-meta mr-2 text-xs font-semibold uppercase tracking-wider">
              Category
            </span>
            {CATEGORY_OPTIONS.map((category) => {
              const active = filter.category === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setFilter((prev) => ({ ...prev, category }))}
                  className={`font-mono-meta border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    active
                      ? 'border-[var(--color-accent-magenta)] bg-[var(--color-ink)] text-[var(--color-canvas)] shadow-[3px_3px_0_var(--color-accent-magenta)]'
                      : 'border-[var(--color-border-strong)] bg-[var(--color-canvas)] text-[var(--color-ink)]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-meta mr-2 text-xs font-semibold uppercase tracking-wider">
              Size
            </span>
            {SIZE_OPTIONS.map((size) => {
              const active = filter.size === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setFilter((prev) => ({ ...prev, size }))}
                  className={`font-mono-meta min-w-[2.5rem] border px-2.5 py-1.5 text-xs font-semibold uppercase transition-colors ${
                    active
                      ? 'border-[var(--color-accent-magenta)] bg-[var(--color-ink)] text-[var(--color-canvas)] shadow-[3px_3px_0_var(--color-accent-magenta)]'
                      : 'border-[var(--color-border-strong)] bg-[var(--color-canvas)] text-[var(--color-ink)]'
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
                className="font-mono-meta ml-auto text-xs font-semibold uppercase underline underline-offset-4"
                style={{ color: 'var(--color-accent-cobalt)' }}
              >
                Reset filters
              </button>
            ) : null}
          </div>
        </div>

        {visibleProducts.length === 0 ? (
          <div
            className="dots border p-12 text-center"
            style={{ borderColor: 'var(--color-border-strong)' }}
          >
            <p className="font-serif-editorial text-3xl italic" style={{ color: 'var(--color-accent-cobalt)' }}>
              No garments match those filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="font-display mt-5 border border-[var(--color-border-strong)] bg-[var(--color-accent-magenta)] px-6 py-3 text-xl font-bold uppercase tracking-wider text-[var(--color-ink)]"
            >
              Show all 5 items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
