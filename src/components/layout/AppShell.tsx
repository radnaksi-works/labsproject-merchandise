import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CartDrawer } from '../commerce/CartDrawer';
import { ProductDetailModal } from '../commerce/ProductDetailModal';
import { MobileNavDrawer } from './MobileNavDrawer';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function AppShell() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="font-mono-meta sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-[var(--color-border-strong)] focus:bg-[var(--color-ink)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:uppercase focus:text-[var(--color-canvas)]"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />

      <MobileNavDrawer />
      <ProductDetailModal />
      <CartDrawer />
    </div>
  );
}
