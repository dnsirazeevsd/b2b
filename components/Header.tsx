"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogoMark } from "@/components/LogoMark";

const NAV = [
  { href: "/docs", label: "Документация" },
  { href: "/pricing", label: "Тарифы" },
  { href: "/blog", label: "Блог" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-graphite">
      <div className="relative mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between px-6 md:px-10 lg:px-20">
        <Link
          href="/"
          className="group flex items-center gap-2.5 font-mono text-sm font-medium uppercase tracking-[0.14em] text-text"
          aria-label="Halyard — на главную"
        >
          <LogoMark className="h-6 w-6 text-text" />
          Halyard
        </Link>

        <nav aria-label="Основная навигация" className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex h-14 items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors duration-160 ease-instrument ${
                  active ? "text-text" : "text-muted hover:text-text"
                }`}
              >
                {active && (
                  <span aria-hidden className="inline-block h-1.5 w-1.5 bg-acid" />
                )}
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/docs/getting-started"
            className="flex h-14 items-center font-mono text-xs uppercase tracking-[0.12em] text-text underline decoration-hairline underline-offset-4 transition-colors duration-160 ease-instrument hover:decoration-acid"
          >
            Начать &rarr;
          </Link>
        </nav>

        <button
          type="button"
          className="flex h-11 items-center justify-center px-2 font-mono text-xs uppercase tracking-[0.12em] text-text md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Закрыть" : "Меню"}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-hairline md:hidden">
          <nav
            aria-label="Мобильная навигация"
            className="mx-auto flex w-full max-w-[1440px] flex-col px-6 py-2"
          >
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex h-12 items-center gap-3 border-b border-hairline font-mono text-sm uppercase tracking-[0.1em] ${
                    active ? "text-text" : "text-muted"
                  }`}
                >
                  {active && (
                    <span aria-hidden className="inline-block h-2 w-2 bg-acid" />
                  )}
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/docs/getting-started"
              onClick={() => setOpen(false)}
              className="flex h-12 items-center font-mono text-sm uppercase tracking-[0.1em] text-text"
            >
              Начать &rarr;
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
