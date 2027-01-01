import { ArrowUpRight, Instagram, X } from 'lucide-react';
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
      <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-l border-[var(--color-border-strong)] bg-[#FFFFFF] p-6 text-[#1A2C5E]">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-3">
            <img
              src={BRAND.logoSrc}
              alt="LABSPROJECT 2027 logo"
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 object-contain"
            />
            <span className="text-base font-semibold uppercase tracking-[0.18em]">
              {BRAND.wordmark}
            </span>
          </div>
          <button
            type="button"
            onClick={closeOverlay}
            className="inline-flex h-8 w-8 items-center justify-center border border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-4 flex flex-col divide-y divide-[var(--color-border)]">
          {LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={closeOverlay}
              className="py-4 text-base font-medium text-[#1A2C5E] transition-colors duration-150 hover:text-[var(--color-ink-muted)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-3 border-t border-[var(--color-border)] pt-4">
          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#1A2C5E] hover:underline underline-offset-4"
          >
            <Instagram className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{BRAND.instagramHandle}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </a>
          <a
            href={BRAND.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#1A2C5E] hover:underline underline-offset-4"
          >
            <TikTokIcon className="h-4 w-4 shrink-0" />
            <span>{BRAND.tiktokHandle}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
