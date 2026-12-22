import { Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MarqueeStrip } from '../components/editorial/MarqueeStrip';
import { SeoHead } from '../components/editorial/SeoHead';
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
    body: 'Three dedicated silhouettes cover sizes XS through 3XL across boxy hoodies, cropped baby tees, and regular tees, measured in centimeters with a 1 to 2 cm tolerance.',
  },
] as const;

export function BrandStoryPage() {
  return (
    <>
      <SeoHead
        title="Our Story · WISPERIA Merchandise"
        description="The concept, craft specifications, and design system behind LABSPROJECT 2027 WISPERIA Merchandise."
      />

      <section className="dots border-b" style={{ borderColor: 'var(--color-border-strong)' }}>
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-8 sm:py-24">
          <p
            className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em]"
            style={{ color: 'var(--color-accent-cobalt)' }}
          >
            Our Story · LABSPROJECT 2027
          </p>
          <h1 className="font-display mt-3 text-5xl font-bold uppercase leading-[0.94] tracking-tight sm:text-7xl">
            Where reality fades &amp;{' '}
            <span
              className="font-serif-editorial font-normal lowercase italic"
              style={{ color: 'var(--color-accent-cobalt)' }}
            >
              imagination
            </span>{' '}
            stays.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>
            {BRAND.tagline} Five tactile silhouettes anchor Drop 01 across warm cream, midnight navy, cobalt, and magenta.
          </p>
        </div>
      </section>

      <MarqueeStrip />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="flex flex-col gap-3 border p-6"
              style={{
                backgroundColor: 'var(--color-canvas)',
                borderColor: 'var(--color-border-strong)',
              }}
            >
              <span
                className="font-mono-meta text-xs font-semibold uppercase tracking-widest"
                style={{ color: 'var(--color-accent-cobalt)' }}
              >
                {pillar.index} · {pillar.title}
              </span>
              <h2 className="font-display text-3xl font-bold uppercase">{pillar.title}</h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>
                {pillar.body}
              </p>
            </article>
          ))}
        </div>

        <div
          className="mt-12 grid grid-cols-1 items-center gap-8 border p-6 sm:p-10 md:grid-cols-12"
          style={{
            backgroundColor: 'var(--color-canvas-alt)',
            borderColor: 'var(--color-border-strong)',
          }}
        >
          <div className="space-y-3 md:col-span-8">
            <p
              className="font-mono-meta text-xs font-semibold uppercase tracking-widest"
              style={{ color: 'var(--color-accent-cobalt)' }}
            >
              Follow the drop
            </p>
            <h2 className="font-display text-3xl font-bold uppercase sm:text-4xl">
              Updates drop first on Instagram.
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>
              Release dates and stock updates go live on the official account. Prices displayed here are placeholder Indonesian Rupiah figures.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-meta inline-flex items-center gap-2 border px-5 py-3 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--color-ink)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-canvas)',
              }}
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              {BRAND.instagramHandle} ↗
            </a>
            <Link
              to="/katalog"
              className="font-display inline-flex items-center border border-[var(--color-border-strong)] bg-[var(--color-accent-magenta)] px-5 py-2.5 text-xl font-bold uppercase tracking-wider text-[var(--color-ink)]"
            >
              View Products ↗
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
