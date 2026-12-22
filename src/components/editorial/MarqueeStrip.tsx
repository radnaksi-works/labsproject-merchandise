import { BRAND } from '../../data/brand';

export function MarqueeStrip() {
  const repeated = BRAND.marqueeText.repeat(5);
  return (
    <div
      className="overflow-hidden border-y py-3"
      style={{
        backgroundColor: 'var(--color-accent-magenta)',
        borderColor: 'var(--color-border-strong)',
        color: 'var(--color-ink)',
      }}
      aria-label="WISPERIA edition marquee"
    >
      <div className="marquee-track font-display text-[19px] font-bold uppercase tracking-[0.12em]">
        <span className="px-3">{repeated}</span>
        <span className="px-3" aria-hidden="true">
          {repeated}
        </span>
      </div>
    </div>
  );
}
