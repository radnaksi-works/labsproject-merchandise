import { useStorefront } from '../../state/storefront';

export function MarqueeStrip() {
  const { config } = useStorefront();
  const baseText = config.marqueeText.endsWith(' ')
    ? config.marqueeText
    : `${config.marqueeText} `;
  const repeated = baseText.repeat(5);
  return (
    <div
      className="overflow-hidden border-y border-[#1A2C5E] bg-[#FBE773] py-3 text-[#1A2C5E]"
      aria-label="WISPERIA edition marquee"
    >
      <div className="marquee-track text-xs font-medium uppercase tracking-[0.14em]">
        <span className="px-3">{repeated}</span>
        <span className="px-3" aria-hidden="true">
          {repeated}
        </span>
      </div>
    </div>
  );
}
