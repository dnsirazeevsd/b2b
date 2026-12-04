"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

export type DocEntry = {
  slug: string;
  title: string;
  group: string;
  path: string[];
  fictional?: boolean;
};

export function DocsSidebar({ docs }: { docs: DocEntry[] }) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return docs;
    return docs.filter(
      (d) => d.title.toLowerCase().includes(q) || d.group.toLowerCase().includes(q)
    );
  }, [docs, query]);

  const groups = useMemo(() => {
    const map = new Map<string, DocEntry[]>();
    for (const d of filtered) {
      if (!map.has(d.group)) map.set(d.group, []);
      map.get(d.group)!.push(d);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <nav aria-label="Документация" className="flex flex-col">
      <label className="block">
        <span className="sr-only">Поиск по документации</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по документации…"
          className="h-11 w-full border border-hairline bg-graphite px-3 font-mono text-sm text-text placeholder:text-muted focus:border-acid"
        />
      </label>

      <div className="mt-5 space-y-6">
        {groups.map(([group, entries]) => (
          <div key={group}>
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {group}
            </div>
            <ul className="mt-2 space-y-px">
              {entries.map((d) => {
                const href = `/docs/${d.path.join("/")}`;
                const active = pathname === href;
                return (
                  <li key={d.slug}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center gap-2 border-l-2 px-3 font-mono text-xs transition-colors duration-160 ease-instrument ${
                        active
                          ? "border-acid bg-surface text-text"
                          : "border-transparent text-muted hover:border-hairline hover:text-text"
                      }`}
                    >
                      {d.title}
                      {d.fictional && (
                        <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.1em] text-muted">
                          вымышленный
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="font-mono text-xs text-muted">Ничего не найдено по запросу «{query}».</p>
        )}
      </div>
    </nav>
  );
}
