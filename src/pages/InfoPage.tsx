import { ArrowUpRight, ChevronDown, ChevronUp, Instagram } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/editorial/SeoHead';
import { TikTokIcon } from '../components/editorial/TikTokIcon';
import { BRAND } from '../data/brand';
import { CARE_GUIDES, FAQ_ITEMS, ORDER_STEPS } from '../data/info';

const SECTION_LINKS = [
  { href: '#how-to-order', label: 'How to order' },
  { href: '#care', label: 'Care instructions' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
] as const;

export function InfoPage() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <>
      <SeoHead
        title="Info · WISPERIA Merchandise"
        description="How to order guide, garment care instructions for embroidery, plascharge, and 8-color screen prints, FAQ, and official @labs.project contact."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-[var(--color-border)] pb-6">
          <div className="space-y-1">
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              Customer guide · PO 1
            </p>
            <h1 className="text-3xl font-semibold tracking-[-0.02em] text-[#1A2C5E] sm:text-4xl">
              Information
            </h1>
          </div>

          <nav className="flex flex-wrap gap-2" aria-label="Info page sections">
            {SECTION_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex h-9 items-center border border-[var(--color-border-hover)] bg-[#FFFFFF] px-4 text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        <section id="how-to-order" className="scroll-mt-24 pb-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                01 · Ordering flow
              </p>
              <h2 className="text-2xl font-semibold text-[#1A2C5E]">
                How to order
              </h2>
            </div>
            <Link
              to="/size-guide"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1A2C5E] underline underline-offset-4 transition-opacity duration-150 hover:opacity-75"
            >
              <span>Open size guide</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <div className="mb-6 border border-[#1A2C5E] bg-[#FBE773] p-5 text-[#1A2C5E]">
            <p className="font-mono-meta text-xs font-semibold">
              Midtrans checkout · No WhatsApp redirects
            </p>
            <p className="mt-1 max-w-3xl text-sm leading-relaxed">
              This storefront runs the PO 1 buyer checkout form and Midtrans Snap payment flow with QRIS, Bank Virtual Account, and E-Wallet, with no WhatsApp redirects. Follow {BRAND.instagramHandle} for official PO 1 opening dates.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ORDER_STEPS.map((step) => (
              <article
                key={step.index}
                className="flex flex-col gap-3 border border-[var(--color-border)] bg-[#FFFFFF] p-5"
              >
                <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                  Step {step.index}
                </span>
                <h3 className="text-base font-semibold text-[#1A2C5E]">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="care"
          className="scroll-mt-24 border-t border-[var(--color-border)] py-16"
        >
          <div className="mb-8 space-y-1">
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              02 · Garment care
            </p>
            <h2 className="text-2xl font-semibold text-[#1A2C5E]">
              Care instructions
            </h2>
            <p className="max-w-2xl pt-1 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Each WISPERIA craft finish benefits from cold water, mild soap, and low heat to protect embroidery stitch density and multi-color print vibrancy.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {CARE_GUIDES.map((guide) => (
              <article
                key={guide.id}
                className="flex flex-col border border-[var(--color-border)] bg-[#FFFFFF]"
              >
                <div className="flex flex-col justify-start border-b border-[var(--color-border)] bg-[#F4F4F2] p-5 lg:min-h-32">
                  <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                    Finish {guide.index}
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-[#1A2C5E]">
                    {guide.craftTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    {guide.garmentSummary}
                  </p>
                </div>

                <ul className="flex-1 space-y-4 p-5 text-sm leading-6 text-[#1A2C5E]">
                  {guide.steps.map((step, idx) => (
                    <li key={step} className="flex items-baseline gap-3">
                      <span className="font-mono-meta w-5 shrink-0 text-xs font-medium leading-6 text-[var(--color-ink-muted)]">
                        0{idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section
          id="faq"
          className="scroll-mt-24 border-t border-[var(--color-border)] py-16"
        >
          <div className="mb-8 space-y-1">
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              03 · Common questions
            </p>
            <h2 className="text-2xl font-semibold text-[#1A2C5E]">
              Frequently asked questions
            </h2>
          </div>

          <div className="divide-y divide-[var(--color-border)] border border-[var(--color-border)]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="bg-[#FFFFFF]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-[#1A2C5E] transition-colors duration-150 hover:bg-[#F4F4F2] sm:px-6"
                  >
                    <span>{item.question}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
                    )}
                  </button>
                  {isOpen ? (
                    <div className="border-t border-[var(--color-border)] bg-[#F4F4F2] px-5 py-4 text-sm leading-relaxed text-[#1A2C5E] sm:px-6">
                      {item.answer}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <section
          id="contact"
          className="scroll-mt-24 border-t border-[var(--color-border)] pt-16"
        >
          <div className="grid grid-cols-1 items-center gap-8 border border-[var(--color-border)] bg-[#F4F4F2] p-6 sm:p-8 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-7">
              <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                04 · Official channels
              </p>
              <h2 className="text-2xl font-semibold text-[#1A2C5E] sm:text-3xl">
                Connect with {BRAND.instagramHandle}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-[var(--color-ink-muted)]">
                For LABSPROJECT 2027 merchandise updates, sizing questions, and official PO 1 release dates, follow our official Instagram and TikTok channels.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-5 text-xs font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]"
              >
                <Instagram className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>{BRAND.instagramHandle}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </a>
              <a
                href={BRAND.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-5 text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
              >
                <TikTokIcon className="h-4 w-4 shrink-0" />
                <span>{BRAND.tiktokHandle}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </section>
    </>
  );
}
