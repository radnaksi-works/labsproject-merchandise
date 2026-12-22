import { Menu, ShoppingBag } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { BRAND } from '../../data/brand';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';

const NAV_ITEMS = [
  { to: '/katalog', label: 'Products' },
  { to: '/brand-story', label: 'Our Story' },
  { to: '/lookbook', label: 'Catalog' },
] as const;

export function SiteHeader() {
  const { totalCount } = useCart();
  const { openCart, openMobileNav } = useOverlay();

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: 'var(--color-canvas)',
        borderColor: 'var(--color-border-strong)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        <Link to="/" className="flex items-baseline gap-2.5">
          <span className="font-grotesk text-lg font-bold tracking-[-0.02em]">
            {BRAND.wordmark}
          </span>
          <span
            className="font-mono-meta hidden text-xs font-medium uppercase tracking-wider sm:inline"
            style={{ color: 'var(--color-accent-cobalt)' }}
          >
            {BRAND.editionLabel}
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `font-mono-meta text-xs uppercase tracking-[0.1em] transition-colors ${
                  isActive
                    ? 'font-semibold text-[var(--color-accent-cobalt)] underline underline-offset-4'
                    : 'text-[var(--color-ink)] opacity-80 hover:opacity-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            to="/katalog"
            className="font-mono-meta hidden text-xs font-medium text-[var(--color-accent-cobalt)] underline underline-offset-4 transition-opacity hover:opacity-80 lg:inline"
          >
            Browse the collection ↗
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="font-mono-meta inline-flex items-center gap-2 border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)]"
            aria-label={`Open bag with ${totalCount} items`}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">Bag ({totalCount})</span>
          </button>

          <button
            type="button"
            onClick={openMobileNav}
            className="inline-flex h-9 w-9 items-center justify-center border border-[var(--color-border-strong)] bg-[var(--color-canvas)] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)] md:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
