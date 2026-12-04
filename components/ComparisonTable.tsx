export type CompTone = "good" | "bad" | "mid";

export type CompRow = {
  criterion: string;
  halyard: string;
  direct: string;
  selfhosted: string;
  halyardTone?: CompTone;
  directTone?: CompTone;
  selfhostedTone?: CompTone;
};

const OPTIONS = ["Halyard", "Прямой API провайдера", "Self-hosted прокси"];

function Glyph({ tone }: { tone?: CompTone }) {
  if (tone === "good")
    return (
      <span aria-hidden className="inline-block h-1.5 w-1.5 bg-text align-middle" />
    );
  if (tone === "bad")
    return (
      <span aria-hidden className="inline-block h-1.5 w-1.5 border border-muted align-middle" />
    );
  return (
    <span aria-hidden className="inline-block h-px w-1.5 bg-muted align-middle" />
  );
}

function toneClass(tone?: CompTone) {
  if (tone === "good") return "text-text";
  if (tone === "bad") return "text-muted";
  return "text-muted";
}

export function ComparisonTable({ rows }: { rows: CompRow[] }) {
  return (
    <div className="w-full">
      {/* Desktop: columns */}
      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr className="border-b border-hairline">
            <th className="w-1/4 py-3 pr-4 text-left font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Критерий
            </th>
            {OPTIONS.map((o, i) => (
              <th
                key={o}
                className={`w-1/4 border-l border-hairline px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[0.12em] ${
                  i === 0 ? "text-acid" : "text-muted"
                }`}
              >
                {i === 0 && <span aria-hidden className="mr-1.5 inline-block h-1.5 w-1.5 bg-acid align-middle" />}
                {o}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.criterion} className="border-b border-hairline align-top">
              <td className="py-3 pr-4 font-mono text-xs text-text">{r.criterion}</td>
              <td className={`border-l border-hairline px-4 py-3 font-mono text-xs ${toneClass(r.halyardTone)}`}>
                <span className="mr-1.5 inline-block align-middle">
                  <Glyph tone={r.halyardTone} />
                </span>
                {r.halyard}
              </td>
              <td className={`border-l border-hairline px-4 py-3 font-mono text-xs ${toneClass(r.directTone)}`}>
                <span className="mr-1.5 inline-block align-middle">
                  <Glyph tone={r.directTone} />
                </span>
                {r.direct}
              </td>
              <td className={`border-l border-hairline px-4 py-3 font-mono text-xs ${toneClass(r.selfhostedTone)}`}>
                <span className="mr-1.5 inline-block align-middle">
                  <Glyph tone={r.selfhostedTone} />
                </span>
                {r.selfhosted}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile: stacked by criterion */}
      <div className="md:hidden">
        {rows.map((r) => (
          <div key={r.criterion} className="border-b border-hairline py-4">
            <div className="mb-2 font-mono text-xs text-text">{r.criterion}</div>
            <dl className="space-y-2">
              {[
                { label: OPTIONS[0], val: r.halyard, tone: r.halyardTone, accent: true },
                { label: OPTIONS[1], val: r.direct, tone: r.directTone },
                { label: OPTIONS[2], val: r.selfhosted, tone: r.selfhostedTone },
              ].map((c) => (
                <div key={c.label} className="flex items-start gap-2">
                  <span
                    className={`mt-1 inline-block h-1.5 w-1.5 shrink-0 ${
                      c.accent ? "bg-acid" : "bg-hairline"
                    }`}
                    aria-hidden
                  />
                  <div className="flex-1">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      {c.label}
                    </dt>
                    <dd className={`font-mono text-xs ${toneClass(c.tone)}`}>{c.val}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
