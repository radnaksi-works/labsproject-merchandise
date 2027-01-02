import { Menu, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BRAND } from '../../data/brand';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';
import { useStorefront } from '../../state/storefront';

const NAV_ITEMS = [
  { to: '/katalog', label: 'Products' },
  { to: '/size-guide', label: 'Size Guide' },
  { to: '/brand-story', label: 'About' },
  { to: '/lookbook', label: 'Catalog' },
  { to: '/info', label: 'Info' },
] as const;

export function SiteHeader() {
  const { config } = useStorefront();
  const { state, totalCount } = useCart();
  const { openCart, openMobileNav } = useOverlay();
  const [isScrolled, setIsScrolled] = useState(false);
  const hasPendingOnly = totalCount === 0 && state.pendingOrder !== null;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        isScrolled
          ? 'border-[#1A2C5E] bg-[#FBE773]'
          : 'border-[var(--color-border)] bg-[#FFFFFF]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        <Link to="/" className="flex items-center gap-3">
          <img
            src={BRAND.logoSrc}
            alt="LABSPROJECT 2027 logo"
            width={40}
            height={40}
            className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
          />
          <span className="text-lg font-semibold uppercase tracking-[0.18em] text-[#1A2C5E]">
            {BRAND.wordmark}
          </span>
          <span className="font-mono-meta hidden text-xs text-[var(--color-ink-muted)] sm:inline">
            {config.editionLabel}
          </span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-xs uppercase tracking-[0.12em] text-[#1A2C5E] transition-opacity duration-150 ${
                  isActive
                    ? 'font-semibold underline decoration-2 underline-offset-8'
                    : 'font-normal opacity-80 hover:opacity-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={openCart}
            className="inline-flex h-9 items-center gap-2 border border-[#1A2C5E] bg-transparent px-4 text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            aria-label={
              hasPendingOnly
                ? 'Open bag with pending payment'
                : `Open bag with ${totalCount} items`
            }
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span className="font-mono-meta">
              {hasPendingOnly ? 'Bag · Pending' : `Bag (${totalCount})`}
            </span>
          </button>

          <button
            type="button"
            onClick={openMobileNav}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#1A2C5E] bg-transparent text-[#1A2C5E] transition-colors duration-150 hover:bg-[#1A2C5E] hover:text-[#FFFFFF] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
