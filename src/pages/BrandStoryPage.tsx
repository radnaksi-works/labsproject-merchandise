import { ArrowUpRight, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MarqueeStrip } from '../components/editorial/MarqueeStrip';
import { SeoHead } from '../components/editorial/SeoHead';
import { TikTokIcon } from '../components/editorial/TikTokIcon';
import { BRAND } from '../data/brand';

const PILLARS = [
  {
    index: '01',
    title: 'Imagination',
    body: 'Inspired by the moonlit WISPERIA key visual. Pastel chalk stars, dragon ribbons, and portals translate directly onto heavyweight jersey and fleece.',
  },
  {
    index: '02',
    title: 'Craft',
    body: 'Heavy 280gsm cotton fleece receives full embroidery across the chest, sleeves, and hood. Regular tees carry 8-color screen prints, while baby tees use soft plascharge ink.',
  },
  {
    index: '03',
    title: 'Honest Fit',
    body: 'Three dedicated silhouettes cover sizes XS through 3XL across boxy hoodies, cropped baby tees, and regular tees, measured flat in centimeters with a 1 to 2 cm tolerance.',
  },
] as const;

export function BrandStoryPage() {
  return (
    <>
      <SeoHead
        title="About · WISPERIA Merchandise"
        description="The concept, craft specifications, and design system behind LABSPROJECT 2027 WISPERIA Merchandise."
      />

      <section className="border-b border-[#1A2C5E] bg-[#FFFFFF]">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-8 sm:py-24">
          <p className="font-mono-meta text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
            About · LABSPROJECT 2027
          </p>
          <h1 className="mt-4 text-4xl font-semibold uppercase leading-[1.06] tracking-[0.08em] text-[#1A2C5E] sm:text-6xl">
            Where reality fades and imagination stays.
          </h1>
          <p className="mt-6 max-w-2xl text-lg font-light leading-relaxed text-[var(--color-ink-muted)]">
            {BRAND.tagline} Five tactile silhouettes anchor Drop 01, pairing a clean gallery canvas with starlight graphics and heavyweight fabrics.
          </p>
        </div>
      </section>

      <MarqueeStrip />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-24">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="flex flex-col gap-4 border border-[#1A2C5E] bg-[#FFFFFF] p-7"
            >
              <span className="font-mono-meta text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
                {pillar.index} · {pillar.title}
              </span>
              <h2 className="text-2xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E]">
                {pillar.title}
              </h2>
              <p className="text-sm font-light leading-relaxed text-[var(--color-ink-muted)]">
                {pillar.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-14 grid grid-cols-1 items-center gap-8 border border-[#1A2C5E] bg-[#F4F4F2] p-6 sm:p-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-6">
            <p className="font-mono-meta text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
              Follow the drop
            </p>
            <h2 className="text-2xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E] sm:text-3xl">
              Updates drop first on Instagram &amp; TikTok.
            </h2>
            <p className="text-sm font-light leading-relaxed text-[var(--color-ink-muted)]">
              PO 1 launch schedules, pickup windows, and stock updates go live first on our official channels.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:col-span-6 md:justify-end">
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[#1A2C5E] bg-[#FFFFFF] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              <span>{BRAND.instagramHandle} ↗</span>
            </a>
            <a
              href={BRAND.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[#1A2C5E] bg-[#FFFFFF] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            >
              <TikTokIcon className="h-4 w-4" />
              <span>{BRAND.tiktokHandle} ↗</span>
            </a>
            <Link
              to="/katalog"
              className="inline-flex items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E]"
            >
              <span>View Products</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
