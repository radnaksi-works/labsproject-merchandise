import { ArrowUpRight, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../data/brand';
import { TikTokIcon } from '../editorial/TikTokIcon';

export function SiteFooter() {
  return (
    <footer className="border-t border-[#1A2C5E] bg-[#FBE773] text-[#1A2C5E]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 sm:col-span-2 lg:col-span-4">
            <div className="flex flex-wrap items-center gap-3">
              <img
                src={BRAND.logoSrc}
                alt="LABSPROJECT 2027 logo"
                width={44}
                height={44}
                className="h-11 w-11 shrink-0 object-contain"
              />
              <div>
                <p className="text-xl font-semibold uppercase tracking-[0.2em] text-[#1A2C5E]">
                  {BRAND.wordmark}
                </p>
                <p className="font-mono-meta text-xs text-[#1A2C5E]/80">
                  {BRAND.editionLabel}
                </p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#1A2C5E]">
              {BRAND.tagline}
            </p>
          </div>

          <div className="space-y-3 lg:col-span-2">
            <p className="text-xs font-semibold text-[#1A2C5E]">Shop</p>
            <ul className="space-y-2 text-sm text-[#1A2C5E]">
              <li>
                <Link to="/katalog" className="hover:underline underline-offset-4">
                  All products
                </Link>
              </li>
              <li>
                <Link to="/#selected" className="hover:underline underline-offset-4">
                  PO 1 lineup
                </Link>
              </li>
              <li>
                <Link to="/lookbook" className="hover:underline underline-offset-4">
                  Visual catalog
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 lg:col-span-3">
            <p className="text-xs font-semibold text-[#1A2C5E]">Help &amp; sizing</p>
            <ul className="space-y-2 text-sm text-[#1A2C5E]">
              <li>
                <Link to="/size-guide" className="hover:underline underline-offset-4">
                  Size guide
                </Link>
              </li>
              <li>
                <Link to="/info#how-to-order" className="hover:underline underline-offset-4">
                  How to order
                </Link>
              </li>
              <li>
                <Link to="/info#care" className="hover:underline underline-offset-4">
                  Care instructions
                </Link>
              </li>
              <li>
                <Link to="/info#faq" className="hover:underline underline-offset-4">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 lg:col-span-3">
            <p className="text-xs font-semibold text-[#1A2C5E]">Brand &amp; social</p>
            <ul className="space-y-2 text-sm text-[#1A2C5E]">
              <li>
                <Link to="/brand-story" className="hover:underline underline-offset-4">
                  About WISPERIA
                </Link>
              </li>
              <li>
                <Link to="/info#contact" className="hover:underline underline-offset-4">
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium hover:underline underline-offset-4"
                >
                  <Instagram className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{BRAND.instagramHandle}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={BRAND.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium hover:underline underline-offset-4"
                >
                  <TikTokIcon className="h-4 w-4 shrink-0" />
                  <span>{BRAND.tiktokHandle}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                </a>
              </li>
            </ul>
            <p className="pt-2 text-justify text-xs leading-relaxed text-[#1A2C5E]/85">
              PO 1 prices in Indonesian Rupiah. Midtrans checkout with QRIS, Bank VA, and E-Wallet, with no WhatsApp redirects.
            </p>
          </div>
        </div>

        <div className="font-mono-meta mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[#1A2C5E]/20 pt-6 text-xs text-[#1A2C5E]">
          <span>© 2027 LABSPROJECT</span>
          <span>IDR · PO 1 Storefront</span>
        </div>
      </div>
    </footer>
  );
}
