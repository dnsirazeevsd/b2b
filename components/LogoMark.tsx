export function LogoMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      aria-hidden
      focusable="false"
    >
      {/* cleat: base bar + two horns */}
      <path d="M6 21H26" stroke="currentColor" strokeWidth="2" />
      <path d="M6 21L3 16.5" stroke="currentColor" strokeWidth="2" />
      <path d="M26 21L29 16.5" stroke="currentColor" strokeWidth="2" />
      {/* halyard: routed down through the cleat — the packet path */}
      <path d="M16 3V13L23 17.5V29" stroke="currentColor" strokeWidth="2" />
      {/* packet riding the line */}
      <rect x="14.5" y="5.5" width="3" height="3" fill="var(--acid)" />
    </svg>
  );
}
