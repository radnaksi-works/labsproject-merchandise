import { Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../data/brand';

export function SiteFooter() {
  return (
    <footer
      className="border-t"
      style={{
        backgroundColor: 'var(--color-canvas)',
        borderColor: 'var(--color-border-strong)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-6">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-bold uppercase tracking-tight">
                {BRAND.wordmark}
              </span>
              <span
                className="font-mono-meta text-xs uppercase tracking-widest"
                style={{ color: 'var(--color-accent-cobalt)' }}
              >
                {BRAND.editionLabel}
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>
              {BRAND.tagline}
            </p>
          </div>

          <div className="space-y-2 md:col-span-3">
            <p className="font-mono-meta text-xs font-semibold uppercase tracking-[0.1em]">
              Pages
            </p>
            <ul className="space-y-1.5 text-sm">
              <li>
                <Link to="/katalog" className="hover:underline">
                  Products
                </Link>
              </li>
              <li>
                <Link to="/brand-story" className="hover:underline">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/lookbook" className="hover:underline">
                  Catalog
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 md:col-span-3">
            <p className="font-mono-meta text-xs font-semibold uppercase tracking-[0.1em]">
              Social
            </p>
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
              style={{ color: 'var(--color-accent-cobalt)' }}
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              <span>{BRAND.instagramHandle} ↗</span>
            </a>
            <p className="pt-2 text-xs leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>
              Prices are listed in Indonesian Rupiah. Checkout shows static preview instructions only.
            </p>
          </div>
        </div>

        <div
          className="font-mono-meta mt-10 flex flex-wrap items-center justify-between gap-2 border-t pt-6 text-xs uppercase tracking-wider"
          style={{
            borderColor: 'var(--color-border)',
            color: 'var(--color-ink-muted)',
          }}
        >
          <span>© 2027 LABSPROJECT. All rights reserved.</span>
          <span>IDR · Preview Edition</span>
        </div>
      </div>
    </footer>
  );
}
