import { Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../data/brand';
import { TikTokIcon } from '../editorial/TikTokIcon';

export function SiteFooter() {
  return (
    <footer className="border-t border-[#1A2C5E] bg-[#FBE773] text-[#1A2C5E]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 sm:col-span-2 lg:col-span-4">
            <div className="flex flex-wrap items-center gap-3">
              <img
                src={BRAND.logoSrc}
                alt="LABSPROJECT 2027 logo"
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 object-contain"
              />
              <span className="text-2xl font-semibold uppercase tracking-[0.24em] text-[#1A2C5E]">
                {BRAND.wordmark}
              </span>
              <span className="font-mono-meta border border-[#1A2C5E] px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#1A2C5E]">
                {BRAND.editionLabel}
              </span>
            </div>
            <p className="max-w-sm text-sm font-light leading-relaxed text-[#1A2C5E]">
              {BRAND.tagline}
            </p>
          </div>

          <div className="space-y-3 lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1A2C5E]">
              Shop
            </p>
            <ul className="space-y-2 text-sm text-[#1A2C5E]">
              <li>
                <Link to="/katalog" className="hover:underline underline-offset-4">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/#selected" className="hover:underline underline-offset-4">
                  Drop 01 Lineup
                </Link>
              </li>
              <li>
                <Link to="/lookbook" className="hover:underline underline-offset-4">
                  Visual Catalog
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1A2C5E]">
              Help &amp; Sizing
            </p>
            <ul className="space-y-2 text-sm text-[#1A2C5E]">
              <li>
                <Link to="/size-guide" className="hover:underline underline-offset-4">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link to="/info#how-to-order" className="hover:underline underline-offset-4">
                  How to Order
                </Link>
              </li>
              <li>
                <Link to="/info#care" className="hover:underline underline-offset-4">
                  Care Instructions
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
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1A2C5E]">
              Brand &amp; Social
            </p>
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
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                  <span>{BRAND.instagramHandle} ↗</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium hover:underline underline-offset-4"
                >
                  <TikTokIcon className="h-4 w-4" />
                  <span>{BRAND.tiktokHandle} ↗</span>
                </a>
              </li>
            </ul>
            <p className="pt-2 text-xs leading-relaxed text-[#1A2C5E]/85">
              PO 1 prices in Indonesian Rupiah. Checkout uses Midtrans Sandbox Preview with QRIS, Bank VA, and E-Wallet, with no WhatsApp redirects.
            </p>
          </div>
        </div>

        <div className="font-mono-meta mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[#1A2C5E]/25 pt-6 text-xs uppercase tracking-[0.14em] text-[#1A2C5E]">
          <span>© 2027 LABSPROJECT. All rights reserved.</span>
          <span>IDR · Static Preview Edition</span>
        </div>
      </div>
    </footer>
  );
}
