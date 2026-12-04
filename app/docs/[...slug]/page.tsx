import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import type { Metadata } from "next";
import { Playground } from "@/components/Playground";
import { DOCS, docByPath, extractHeadings, getDocSource, allDocParams } from "@/lib/content";

const components = {
  Playground: () => <Playground />,
};

export function generateStaticParams() {
  return allDocParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = docByPath(slug);
  if (!doc) return {};
  return { title: doc.title, description: `${doc.title} — документация Halyard.` };
}

export default async function DocPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const doc = docByPath(slug);
  const src = doc ? getDocSource(doc.path) : null;
  if (!doc || src === null) notFound();

  const headings = extractHeadings(src).filter((h) => h.level === 2);
  const idx = DOCS.findIndex((d) => d.slug === doc.slug);
  const prev = idx > 0 ? DOCS[idx - 1] : null;
  const next = idx < DOCS.length - 1 ? DOCS[idx + 1] : null;

  const { content } = await compileMDX({
    source: src,
    components,
    options: { mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] } },
  });

  return (
    <article>
      <header className="border-b border-hairline pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {doc.group}
          {doc.fictional && (
            <span className="ml-2 border border-fallback px-1.5 py-0.5 text-fallback">
              вымышленный
            </span>
          )}
        </p>
        <h1 className="mt-3 text-h1 font-semibold text-text">{doc.title}</h1>
      </header>

      {doc.slug === "case-study/checkout-retry-storms" && (
        <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden border border-hairline">
          <Image
            src="/images/case-storm.jpg"
            alt=""
            fill
            priority
            sizes="(min-width: 1280px) 800px, 100vw"
            className="object-cover"
          />
        </div>
      )}

      {headings.length > 1 && (
        <nav aria-label="На этой странице" className="mt-6 hidden xl:block">
          <div className="sticky top-20">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              На этой странице
            </div>
            <ul className="mt-2 space-y-1 border-l border-hairline">
              {headings.map((h) => (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    className="-ml-px block border-l border-transparent py-1 pl-3 font-mono text-[11px] text-muted transition-colors duration-160 ease-instrument hover:border-acid hover:text-text"
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}

      <div className="prose-mdx mt-8">{content}</div>

      <nav className="mt-16 flex justify-between gap-4 border-t border-hairline pt-6">
        {prev ? (
          <Link
            href={`/docs/${prev.path.join("/")}`}
            className="group flex min-h-11 flex-col"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              ← Назад
            </span>
            <span className="mt-1 font-mono text-sm text-text group-hover:text-acid">
              {prev.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={`/docs/${next.path.join("/")}`}
            className="group flex min-h-11 flex-col text-right"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Далее →
            </span>
            <span className="mt-1 font-mono text-sm text-text group-hover:text-acid">
              {next.title}
            </span>
          </Link>
        )}
      </nav>
    </article>
  );
}
