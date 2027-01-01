interface CornerStampProps {
  readonly label?: string;
  readonly className?: string;
}

export function CornerStamp({ label = 'DROP 01', className = '' }: CornerStampProps) {
  return (
    <div
      className={`inline-flex select-none flex-col items-center justify-center border border-[#1A2C5E] bg-[#FBE773] px-3.5 py-2.5 text-[#1A2C5E] ${className}`}
      aria-hidden="true"
    >
      <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.16em]">
        {label}
      </span>
      <span className="font-mono-meta mt-0.5 text-[10px] uppercase tracking-[0.14em]">
        2027 · IDR
      </span>
    </div>
  );
}
