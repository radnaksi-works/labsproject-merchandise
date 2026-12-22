interface CornerStampProps {
  readonly label?: string;
  readonly className?: string;
}

export function CornerStamp({ label = 'DROP 01', className = '' }: CornerStampProps) {
  return (
    <div
      className={`inline-flex h-20 w-20 select-none flex-col items-center justify-center rounded-full border-2 ${className}`}
      style={{
        backgroundColor: 'var(--color-accent-cobalt)',
        borderColor: 'var(--color-border-strong)',
        color: 'var(--color-canvas)',
      }}
      aria-hidden="true"
    >
      <span className="text-xl font-bold leading-none">↗</span>
      <span className="font-mono-meta mt-0.5 text-xs font-medium uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}
