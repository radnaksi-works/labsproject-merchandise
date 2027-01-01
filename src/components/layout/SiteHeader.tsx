import { Menu, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BRAND } from '../../data/brand';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';

const NAV_ITEMS = [
  { to: '/katalog', label: 'Products' },
  { to: '/size-guide', label: 'Size Guide' },
  { to: '/brand-story', label: 'About' },
  { to: '/lookbook', label: 'Catalog' },
  { to: '/info', label: 'Info' },
] as const;

export function SiteHeader() {
  const { totalCount } = useCart();
  const { openCart, openMobileNav } = useOverlay();
  const [isScrolled, setIsScrolled] = useState(false);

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
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        isScrolled
          ? 'border-[#1A2C5E] bg-[#FBE773]'
          : 'border-[var(--color-border)] bg-[#FFFFFF]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5 sm:gap-3">
          <img
            src={BRAND.logoSrc}
            alt="LABSPROJECT 2027 logo"
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 object-contain"
          />
          <span className="text-lg font-semibold uppercase tracking-[0.22em] text-[#1A2C5E]">
            {BRAND.wordmark}
          </span>
          <span className="font-mono-meta hidden border border-[#1A2C5E]/30 px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#1A2C5E] sm:inline">
            {BRAND.editionLabel}
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-xs uppercase tracking-[0.16em] text-[#1A2C5E] transition-opacity ${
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

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={openCart}
            className="inline-flex items-center gap-2 border border-[#1A2C5E] bg-transparent px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            aria-label={`Open bag with ${totalCount} items`}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono-meta">Bag ({totalCount})</span>
          </button>

          <button
            type="button"
            onClick={openMobileNav}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#1A2C5E] bg-transparent text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
