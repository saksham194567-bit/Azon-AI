export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 64 64" fill="none" aria-hidden className="shrink-0">
        <rect x="1" y="1" width="62" height="62" rx="16" fill="#0A1120" stroke="rgba(148,163,184,0.22)" />
        <path d="M20 46 L32 17 L44 46" stroke="#F3EFE7" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M25.5 37.5 H38.5" stroke="#8B5CF6" strokeWidth="4.2" strokeLinecap="round" />
        <circle cx="46.5" cy="19" r="3.4" fill="#4C8DFF" />
      </svg>
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-[15px] font-semibold tracking-[0.16em] text-ivory">AZON</div>
          <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.28em] text-slate-500">AI workforce</div>
        </div>
      )}
    </div>
  )
}
