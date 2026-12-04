import Link from "next/link";
import { allPosts } from "@/lib/blog";
import { LogoMark } from "@/components/LogoMark";

export function Footer() {
  const posts = allPosts();

  const columns = [
    {
      title: "Продукт",
      links: [
        { href: "/#trace", label: "Живая трасса" },
        { href: "/#benchmarks", label: "Замеры" },
        { href: "/pricing", label: "Тарифы" },
        { href: "/#comparison", label: "Сравнение" },
      ],
    },
    {
      title: "Документация",
      links: [
        { href: "/docs/getting-started", label: "Быстрый старт" },
        { href: "/docs/playground", label: "Плейграунд API" },
        { href: "/docs/case-study/checkout-retry-storms", label: "Кейс: шторм ретраев" },
      ],
    },
    {
      title: "Публикации",
      links: [
        { href: "/blog", label: "Все заметки" },
        ...posts.map((p) => ({ href: `/blog/${p.slug}`, label: p.title })),
      ],
    },
  ];

  return (
    <footer className="mt-24 border-t border-hairline">
      <div className="mx-auto w-full max-w-[1440px] px-6 py-12 md:px-10 lg:px-20">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 font-mono text-sm font-medium uppercase tracking-[0.14em] text-text">
              <LogoMark className="h-6 w-6 text-text" />
              Halyard
            </div>
            <p className="mt-4 max-w-prose font-mono text-xs leading-relaxed text-muted">
              AI-шлюз для разработчиков. Один API перед многими провайдерами:
              маршрутизация, фолбэки, кэш, бюджеты и трассировка запросов.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
                {col.title}
              </h2>
              <ul className="mt-2">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link
                      href={l.href}
                      className="flex min-h-11 items-center font-mono text-xs text-text transition-colors duration-160 ease-instrument hover:text-acid"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-hairline pt-6 font-mono text-[11px] uppercase tracking-[0.08em] text-muted md:flex-row md:items-center md:justify-between">
          <span>&copy; {new Date().getFullYear()} Halyard (вымышленный продукт)</span>
          <span>Все метрики на сайте — иллюстративные.</span>
        </div>
      </div>
    </footer>
  );
}
