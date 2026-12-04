"use client";

import { useState } from "react";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1400);
        } catch {
          /* clipboard unavailable */
        }
      }}
      aria-label={copied ? "Скопировано" : "Копировать код"}
      className="flex h-11 items-center gap-1.5 border border-hairline px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted transition-colors duration-160 ease-instrument hover:border-text hover:text-text"
    >
      <span aria-hidden className={`inline-block h-1.5 w-1.5 ${copied ? "bg-acid" : "bg-hairline"}`} />
      {copied ? "Скопировано" : "Копировать"}
    </button>
  );
}

export function CodeBlock({
  code,
  lang,
  filename,
}: {
  code: string;
  lang?: string;
  filename?: string;
}) {
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <div className="border border-hairline bg-graphite">
      <div className="flex items-center justify-between border-b border-hairline px-3 py-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          {filename ?? lang ?? "code"}
        </span>
        <CopyButton text={code} />
      </div>
      <div className="overflow-auto">
        <pre className="min-w-full py-3 font-mono text-[12.5px] leading-relaxed">
          <code>
            {lines.map((ln, i) => (
              <div key={i} className="flex">
                <span
                  aria-hidden
                  className="w-10 shrink-0 select-none px-2 text-right text-muted"
                >
                  {i + 1}
                </span>
                <span className="whitespace-pre pr-4 text-text">{ln || " "}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

export function CodeTabs({
  tabs,
}: {
  tabs: { label: string; code: string; lang?: string; filename?: string }[];
}) {
  const [active, setActive] = useState(0);
  const current = tabs[active];
  return (
    <div>
      <div
        role="tablist"
        aria-label="Язык"
        className="flex border-b border-hairline"
      >
        {tabs.map((t, i) => {
          const on = i === active;
          return (
            <button
              key={t.label}
              role="tab"
              aria-selected={on}
              onClick={() => setActive(i)}
              className={`h-10 border-r border-hairline px-4 font-mono text-xs uppercase tracking-[0.1em] transition-colors duration-160 ease-instrument ${
                on ? "bg-acid text-graphite" : "text-muted hover:text-text"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      <CodeBlock code={current.code} lang={current.lang} filename={current.filename} />
    </div>
  );
}
