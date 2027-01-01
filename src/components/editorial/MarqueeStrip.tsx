import { BRAND } from '../../data/brand';

export function MarqueeStrip() {
  const repeated = BRAND.marqueeText.repeat(5);
  return (
    <div
      className="overflow-hidden border-y border-[#1A2C5E] bg-[#FBE773] py-3 text-[#1A2C5E]"
      aria-label="WISPERIA edition marquee"
    >
      <div className="marquee-track text-xs font-medium uppercase tracking-[0.22em] sm:text-sm">
        <span className="px-3">{repeated}</span>
        <span className="px-3" aria-hidden="true">
          {repeated}
        </span>
      </div>
    </div>
  );
}
