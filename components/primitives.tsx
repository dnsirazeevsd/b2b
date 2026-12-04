import type { ReactNode } from "react";

export function SectionHeading({
  index,
  title,
  description,
  id,
}: {
  index?: string;
  title: string;
  description?: ReactNode;
  id?: string;
}) {
  return (
    <div id={id} className="scroll-mt-20 border-t border-hairline pt-6">
      <div className="flex items-baseline gap-4">
        {index && (
          <span className="tnum font-mono text-xs text-muted">{index}</span>
        )}
        <h2 className="text-h2 font-semibold text-text">{title}</h2>
      </div>
      {description && (
        <p className="mt-3 max-w-prose font-sans text-body text-muted">{description}</p>
      )}
    </div>
  );
}

export function MetricReadout({
  label,
  value,
  unit,
  иллюстративно = true,
  accent = false,
  danger = false,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  иллюстративно?: boolean;
  accent?: boolean;
  danger?: boolean;
}) {
  const color = danger ? "var(--fallback)" : accent ? "var(--acid)" : "var(--text)";
  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          {label}
        </span>
        {иллюстративно && (
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
            иллюстративно
          </span>
        )}
      </div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="tnum font-mono text-metric" style={{ color }}>
          {value}
        </span>
        {unit && <span className="font-mono text-xs text-muted">{unit}</span>}
      </div>
    </div>
  );
}

type TagTone = "live" | "warn" | "neutral" | "muted";

export function Tag({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: TagTone;
}) {
  const map: Record<TagTone, string> = {
    live: "border-acid text-acid",
    warn: "border-fallback text-fallback",
    neutral: "border-hairline text-text",
    muted: "border-hairline text-muted",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${map[tone]}`}
    >
      <span
        aria-hidden
        className={`inline-block h-1.5 w-1.5 ${
          tone === "live" ? "bg-acid" : tone === "warn" ? "bg-fallback" : "bg-hairline"
        }`}
      />
      {children}
    </span>
  );
}
