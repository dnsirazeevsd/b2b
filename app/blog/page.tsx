import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { allPosts, formatDate } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Блог",
  description:
    "Заметки о шлюзах, ретраях и маршрутизации — честно о том, как держать LLM-трафик живым.",
};

export default function BlogIndex() {
  const posts = allPosts();
  const [featured, ...rest] = posts;

  return (
    <Container className="py-14">
      <p className="font-mono text-label uppercase tracking-[0.14em] text-muted">Блог</p>
      <h1 className="mt-4 max-w-[24ch] text-h1 font-semibold text-text">
        Пишем о ретраях, фолбэках и цене токена.
      </h1>
      <p className="mt-5 max-w-prose font-sans text-body text-muted">
        Заметки о маршрутизации, стоимости запросов и операционной стороне
        одного API перед многими провайдерами.
      </p>

      {/* Featured — обложка самого свежего материала */}
      {featured && (
        <Link
          href={`/blog/${featured.slug}`}
          className="group mt-10 block border border-hairline"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden md:aspect-[21/9]">
            <Image
              src={featured.cover ?? "/images/blog-cost.jpg"}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 1280px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="grid gap-2 border-t border-hairline p-4 md:grid-cols-[1fr_auto] md:items-baseline md:gap-6">
            <span>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Свежее · {formatDate(featured.date)}
              </span>
              <span className="mt-1.5 block text-h3 font-semibold text-text transition-colors duration-160 ease-instrument group-hover:text-acid">
                {featured.title}
              </span>
              <span className="mt-2 block max-w-prose font-sans text-sm leading-relaxed text-muted">
                {featured.excerpt}
              </span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              {featured.read}
            </span>
          </div>
        </Link>
      )}

      <ol className="mt-12 border-t border-hairline">
        {rest.map((p, i) => (
          <li key={p.slug} className="border-b border-hairline">
            <Link
              href={`/blog/${p.slug}`}
              className="group grid gap-3 py-7 md:grid-cols-[3rem_1fr_7rem] md:items-baseline md:gap-6"
            >
              <span className="tnum font-mono text-xs text-muted">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>
                <span className="block text-h3 font-semibold text-text transition-colors duration-160 ease-instrument group-hover:text-acid">
                  {p.title}
                </span>
                <span className="mt-2 block max-w-prose font-sans text-sm leading-relaxed text-muted">
                  {p.excerpt}
                </span>
              </span>
              <span className="flex items-baseline gap-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted md:flex-col md:items-end md:gap-1">
                <span>{formatDate(p.date)}</span>
                <span>{p.read}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Container>
  );
}
