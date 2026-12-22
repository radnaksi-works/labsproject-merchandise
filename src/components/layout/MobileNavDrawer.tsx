import { X } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../data/brand';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { useOverlay } from '../../state/overlay';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/katalog', label: 'Products' },
  { to: '/brand-story', label: 'Our Story' },
  { to: '/lookbook', label: 'Catalog' },
] as const;

export function MobileNavDrawer() {
  const { overlay, closeOverlay } = useOverlay();
  const dialogRef = useRef<HTMLDivElement>(null);
  const isOpen = overlay.kind === 'mobile-nav';

  useDialogFocus(isOpen, dialogRef);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex justify-end md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      tabIndex={-1}
    >
      <div
        className="absolute inset-0 bg-[#18223A]/45"
        onClick={closeOverlay}
        aria-hidden="true"
      />
      <div
        className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-l p-6"
        style={{
          backgroundColor: 'var(--color-canvas)',
          borderColor: 'var(--color-border-strong)',
        }}
      >
        <div
          className="flex items-center justify-between border-b pb-4"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <span className="font-grotesk text-base font-bold">{BRAND.wordmark}</span>
          <button
            type="button"
            onClick={closeOverlay}
            className="inline-flex h-8 w-8 items-center justify-center border border-[var(--color-border-strong)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)]"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-6 flex flex-col divide-y" style={{ borderColor: 'var(--color-border)' }}>
          {LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={closeOverlay}
              className="font-display py-4 text-2xl font-bold uppercase tracking-tight"
              style={{ borderColor: 'var(--color-border)' }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto border-t pt-4" style={{ borderColor: 'var(--color-border)' }}>
          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-meta text-xs font-medium uppercase tracking-wider underline"
            style={{ color: 'var(--color-accent-cobalt)' }}
          >
            {BRAND.instagramHandle} ↗
          </a>
        </div>
      </div>
    </div>
  );
}
