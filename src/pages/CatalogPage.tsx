import { ArrowUpRight } from 'lucide-react';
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
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-6">
          <div className="space-y-1">
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              Products · PO 1
            </p>
            <h1 className="text-3xl font-semibold tracking-[-0.02em] text-[#1A2C5E] sm:text-4xl">
              All products
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              to="/size-guide"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1A2C5E] underline underline-offset-4 transition-opacity duration-150 hover:opacity-75"
            >
              <span>Size guide</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              Showing {visibleProducts.length} of {PRODUCTS.length} garments
            </p>
          </div>
        </header>

        <div className="mb-10 space-y-4 border border-[var(--color-border)] bg-[#F4F4F2] p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-meta mr-2 text-xs font-medium text-[var(--color-ink-muted)]">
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
                  className={`h-9 border px-4 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                      : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-meta mr-2 text-xs font-medium text-[var(--color-ink-muted)]">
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
                  className={`font-mono-meta h-9 min-w-10 border px-3 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                      : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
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
                className="ml-auto text-xs font-medium text-[#1A2C5E] underline underline-offset-4 transition-opacity duration-150 hover:opacity-75"
              >
                Reset filters
              </button>
            ) : null}
          </div>
        </div>

        {visibleProducts.length === 0 ? (
          <div className="border border-[var(--color-border)] bg-[#F4F4F2] p-12 text-center">
            <p className="text-lg font-medium text-[#1A2C5E]">
              No garments match those filters
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 h-11 border border-[#1A2C5E] bg-[#1A2C5E] px-6 text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]"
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
