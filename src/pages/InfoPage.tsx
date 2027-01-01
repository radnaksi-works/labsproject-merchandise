import { ChevronDown, ChevronUp, Instagram, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/editorial/SeoHead';
import { TikTokIcon } from '../components/editorial/TikTokIcon';
import { BRAND } from '../data/brand';
import { CARE_GUIDES, FAQ_ITEMS, ORDER_STEPS } from '../data/info';

const SECTION_LINKS = [
  { href: '#how-to-order', label: 'How to Order' },
  { href: '#care', label: 'Care Instructions' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
] as const;

export function InfoPage() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <>
      <SeoHead
        title="Info · WISPERIA Merchandise"
        description="How to order preview guide, garment care instructions for embroidery, plascharge, and 8-color screen prints, FAQ, and official @labs.project contact."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-[#1A2C5E] pb-6">
          <div className="space-y-2">
            <p className="font-mono-meta text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
              Customer Guide · Drop 01
            </p>
            <h1 className="text-4xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E] sm:text-5xl">
              Information
            </h1>
          </div>

          <nav className="flex flex-wrap gap-2" aria-label="Info page sections">
            {SECTION_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="border border-[#1A2C5E] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        <section id="how-to-order" className="scroll-mt-24 pb-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono-meta text-xs uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
                01 · Ordering Flow
              </p>
              <h2 className="text-2xl font-semibold uppercase tracking-[0.12em] text-[#1A2C5E] sm:text-3xl">
                How to Order
              </h2>
            </div>
            <Link
              to="/size-guide"
              className="font-mono-meta text-xs font-medium uppercase tracking-[0.12em] text-[#1A2C5E] underline underline-offset-4"
            >
              Open Size Guide ↗
            </Link>
          </div>

          <div className="mb-6 border border-[#1A2C5E] bg-[#FBE773] p-5 text-[#1A2C5E]">
            <p className="font-mono-meta text-xs font-semibold uppercase tracking-[0.16em]">
              Midtrans Sandbox Preview · No WhatsApp Checkout
            </p>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed">
              This storefront runs the full PO 1 buyer checkout form and Midtrans payment preview with QRIS, Bank Virtual Account, and E-Wallet simulation. No live funds are collected until production Midtrans keys are activated, and there are no WhatsApp redirects. Follow {BRAND.instagramHandle} for official PO 1 opening dates.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ORDER_STEPS.map((step) => (
              <article
                key={step.index}
                className="flex flex-col gap-3 border border-[#1A2C5E] bg-[#FFFFFF] p-5"
              >
                <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
                  Step {step.index}
                </span>
                <h3 className="text-base font-semibold uppercase tracking-[0.1em] text-[#1A2C5E]">
                  {step.title}
                </h3>
                <p className="text-sm font-light leading-relaxed text-[var(--color-ink-muted)]">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="care"
          className="scroll-mt-24 border-t border-[#1A2C5E] py-16"
        >
          <div className="mb-8 space-y-1">
            <p className="font-mono-meta text-xs uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
              02 · Garment Care
            </p>
            <h2 className="text-2xl font-semibold uppercase tracking-[0.12em] text-[#1A2C5E] sm:text-3xl">
              Care Instructions
            </h2>
            <p className="max-w-2xl pt-1 text-sm font-light leading-relaxed text-[var(--color-ink-muted)]">
              Each WISPERIA craft finish benefits from cold water, mild soap, and low heat to protect embroidery stitch density and multi-color print vibrancy.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {CARE_GUIDES.map((guide) => (
              <article
                key={guide.id}
                className="flex flex-col border border-[#1A2C5E] bg-[#FFFFFF]"
              >
                <div className="border-b border-[#1A2C5E] bg-[#F4F4F2] p-5">
                  <span className="font-mono-meta text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                    Finish {guide.index}
                  </span>
                  <h3 className="mt-1 text-lg font-semibold uppercase tracking-[0.08em] text-[#1A2C5E]">
                    {guide.craftTitle}
                  </h3>
                  <p className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
                    {guide.garmentSummary}
                  </p>
                </div>

                <ul className="flex-1 space-y-3 p-5 text-sm font-light leading-relaxed text-[#1A2C5E]">
                  {guide.steps.map((step, idx) => (
                    <li key={step} className="flex gap-3">
                      <span className="font-mono-meta shrink-0 text-xs font-semibold text-[var(--color-ink-muted)]">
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
          className="scroll-mt-24 border-t border-[#1A2C5E] py-16"
        >
          <div className="mb-8 space-y-1">
            <p className="font-mono-meta text-xs uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
              03 · Common Questions
            </p>
            <h2 className="text-2xl font-semibold uppercase tracking-[0.12em] text-[#1A2C5E] sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-[#1A2C5E] border border-[#1A2C5E]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="bg-[#FFFFFF]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium uppercase tracking-[0.08em] text-[#1A2C5E] transition-colors hover:bg-[#F4F4F2] sm:px-6"
                  >
                    <span>{item.question}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {isOpen ? (
                    <div className="border-t border-[var(--color-border)] bg-[#F4F4F2] px-5 py-4 text-sm font-light leading-relaxed text-[#1A2C5E] sm:px-6">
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
          className="scroll-mt-24 border-t border-[#1A2C5E] pt-16"
        >
          <div className="grid grid-cols-1 items-center gap-8 border border-[#1A2C5E] bg-[#F4F4F2] p-6 sm:p-10 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#1A2C5E]" aria-hidden="true" />
                <p className="font-mono-meta text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
                  04 · Official Channel
                </p>
              </div>
              <h2 className="text-2xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E] sm:text-3xl">
                Connect with {BRAND.instagramHandle}
              </h2>
              <p className="max-w-xl text-sm font-light leading-relaxed text-[var(--color-ink-muted)]">
                For LABSPROJECT 2027 merchandise updates, sizing questions, and official PO 1 release dates, follow our official Instagram and TikTok channels.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E]"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                <span>{BRAND.instagramHandle} ↗</span>
              </a>
              <a
                href={BRAND.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#1A2C5E] bg-[#FFFFFF] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
              >
                <TikTokIcon className="h-4 w-4" />
                <span>{BRAND.tiktokHandle} ↗</span>
              </a>
            </div>
          </div>
        </section>
      </section>
    </>
  );
}
