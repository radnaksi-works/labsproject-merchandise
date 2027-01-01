import { Instagram, X } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../data/brand';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { useOverlay } from '../../state/overlay';
import { TikTokIcon } from '../editorial/TikTokIcon';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/katalog', label: 'Products' },
  { to: '/size-guide', label: 'Size Guide' },
  { to: '/brand-story', label: 'About' },
  { to: '/lookbook', label: 'Catalog' },
  { to: '/info', label: 'Info' },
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
      className="fixed inset-0 z-50 flex justify-end lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      tabIndex={-1}
    >
      <div
        className="absolute inset-0 bg-[#1A2C5E]/45"
        onClick={closeOverlay}
        aria-hidden="true"
      />
      <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-l border-[#1A2C5E] bg-[#FFFFFF] p-6 text-[#1A2C5E]">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-2.5">
            <img
              src={BRAND.logoSrc}
              alt="LABSPROJECT 2027 logo"
              width={28}
              height={28}
              className="h-7 w-7 shrink-0 object-contain"
            />
            <span className="text-base font-semibold uppercase tracking-[0.22em]">
              {BRAND.wordmark}
            </span>
          </div>
          <button
            type="button"
            onClick={closeOverlay}
            className="inline-flex h-8 w-8 items-center justify-center border border-[#1A2C5E] bg-[#FFFFFF] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-4 flex flex-col divide-y divide-[var(--color-border)]">
          {LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={closeOverlay}
              className="py-4 text-lg font-medium uppercase tracking-[0.14em] text-[#1A2C5E] transition-colors hover:pl-1.5"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-2.5 border-t border-[var(--color-border)] pt-4">
          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-meta inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] underline underline-offset-4"
          >
            <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{BRAND.instagramHandle} ↗</span>
          </a>
          <a
            href={BRAND.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-meta inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] underline underline-offset-4"
          >
            <TikTokIcon className="h-3.5 w-3.5" />
            <span>{BRAND.tiktokHandle} ↗</span>
          </a>
        </div>
      </div>
    </div>
  );
}
