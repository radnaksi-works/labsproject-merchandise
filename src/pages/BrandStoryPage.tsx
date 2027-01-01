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
    title: 'Honest fit',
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

      <section className="border-b border-[var(--color-border)] bg-[#FFFFFF]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-8 sm:py-20 md:grid-cols-12">
          <div className="space-y-4 md:col-span-8">
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              About · LABSPROJECT 2027
            </p>
            <h1 className="text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-[#1A2C5E] sm:text-6xl">
              Where reality fades and imagination stays
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[var(--color-ink-muted)] sm:text-lg">
              {BRAND.tagline} Five tactile silhouettes anchor PO 1, pairing a quiet gallery canvas with hand-drawn graphics and heavyweight fabrics.
            </p>
          </div>

          <div className="flex justify-start md:col-span-4 md:justify-end">
            <div className="flex aspect-square w-48 items-center justify-center border border-[var(--color-border)] bg-[#F4F4F2] p-5 sm:w-56">
              <img
                src={BRAND.logoSrc}
                alt="Official LABSPROJECT 2027 hand-drawn emblem"
                width={184}
                height={184}
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      <MarqueeStrip />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-24">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="flex flex-col gap-3 border border-[var(--color-border)] bg-[#FFFFFF] p-6"
            >
              <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                {pillar.index}
              </span>
              <h2 className="text-xl font-semibold text-[#1A2C5E]">
                {pillar.title}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                {pillar.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 items-center gap-8 border border-[var(--color-border)] bg-[#F4F4F2] p-6 sm:p-8 md:grid-cols-12">
          <div className="space-y-2 md:col-span-6">
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              Follow the drop
            </p>
            <h2 className="text-2xl font-semibold text-[#1A2C5E] sm:text-3xl">
              Updates drop first on Instagram &amp; TikTok
            </h2>
            <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
              PO 1 launch schedules, pickup windows, and stock updates go live first on our official channels.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:col-span-6 md:justify-end">
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-4 text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            >
              <Instagram className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>{BRAND.instagramHandle}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </a>
            <a
              href={BRAND.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-4 text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            >
              <TikTokIcon className="h-4 w-4 shrink-0" />
              <span>{BRAND.tiktokHandle}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </a>
            <Link
              to="/katalog"
              className="inline-flex h-11 items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-5 text-xs font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]"
            >
              <span>View products</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
