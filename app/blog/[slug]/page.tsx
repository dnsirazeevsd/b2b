import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { allPosts, formatDate, getPost } from "@/lib/blog";

export function generateStaticParams() {
  return allPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

function inline(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((p, i) => {
    if (p.length > 2 && p.startsWith("`") && p.endsWith("`")) {
      return (
        <code key={i} className="border border-hairline bg-surface px-1 py-0.5 font-mono text-[0.85em] text-text">
          {p.slice(1, -1)}
        </code>
      );
    }
    if (p.length > 4 && p.startsWith("**") && p.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-text">
          {p.slice(2, -2)}
        </strong>
      );
    }
    if (p.length > 2 && p.startsWith("*") && p.endsWith("*")) {
      return (
        <em key={i} className="italic text-text">
          {p.slice(1, -1)}
        </em>
      );
    }
    return <span key={i}>{p}</span>;
  });
}

function renderBody(body: string) {
  const blocks = body.split(/\n{2,}/);
  return blocks.map((block, i) => {
    const trimmed = block.trim();

    if (/^#{2,3}\s/.test(trimmed)) {
      const level = trimmed.startsWith("###") ? 3 : 2;
      const text = trimmed.replace(/^#{2,3}\s+/, "");
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const Tag = (level === 2 ? "h2" : "h3") as "h2" | "h3";
      return (
        <Tag key={i} id={id} className={level === 2 ? "text-h2" : "text-h3"}>
          {text}
        </Tag>
      );
    }

    if (/^```/.test(trimmed)) {
      const lines = trimmed.replace(/^```\w*\n?/, "").replace(/\n?```$/, "").split("\n");
      return (
        <div key={i} className="my-5 border border-hairline bg-graphite">
          <div className="flex items-center justify-between border-b border-hairline px-3 py-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              код
            </span>
          </div>
          <pre className="overflow-auto py-3 font-mono text-[12.5px] leading-relaxed">
            <code>
              {lines.map((ln, j) => (
                <div key={j} className="flex">
                  <span aria-hidden className="w-10 shrink-0 select-none px-2 text-right text-muted">
                    {j + 1}
                  </span>
                  <span className="whitespace-pre pr-4 text-text">{ln || " "}</span>
                </div>
              ))}
            </code>
          </pre>
        </div>
      );
    }

    if (/^[-*]\s/.test(trimmed) || /^\d+\.\s/.test(trimmed)) {
      const ordered = /^\d+\.\s/.test(trimmed);
      const items: string[] = [];
      for (const line of trimmed.split("\n")) {
        const m = ordered
          ? /^\d+\.\s+(.*)$/.exec(line)
          : /^[-*]\s+(.*)$/.exec(line);
        if (m) items.push(m[1]);
        else if (items.length) items[items.length - 1] += " " + line.trim();
        else items.push(line.trim());
      }
      const ListTag = ordered ? "ol" : "ul";
      return (
        <ListTag
          key={i}
          className={`my-4 space-y-2 pl-5 ${
            ordered ? "list-decimal" : "list-[square]"
          }`}
        >
          {items.map((item, j) => (
            <li key={j} className="text-body leading-relaxed text-muted marker:text-muted">
              {inline(item)}
            </li>
          ))}
        </ListTag>
      );
    }

    return (
      <p key={i} className="my-4 max-w-prose font-sans text-body leading-relaxed text-text">
        {inline(trimmed)}
      </p>
    );
  });
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const posts = allPosts();
  const idx = posts.findIndex((p) => p.slug === post.slug);
  const newer = idx > 0 ? posts[idx - 1] : null;
  const older = idx < posts.length - 1 ? posts[idx + 1] : null;

  return (
    <Container className="py-14">
      <nav className="font-mono text-xs" aria-label="Навигация по блогу">
        <Link href="/blog" className="text-muted hover:text-text">
          ← Блог
        </Link>
      </nav>

      <header className="mt-8 max-w-3xl border-b border-hairline pb-8">
        <div className="flex items-baseline gap-4 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          <span>{formatDate(post.date)}</span>
          <span aria-hidden>·</span>
          <span>{post.read}</span>
        </div>
        <h1 className="mt-4 text-h1 font-semibold text-text text-balance">{post.title}</h1>
        <p className="mt-4 max-w-prose font-sans text-body text-muted">{post.excerpt}</p>
      </header>

      {post.cover && (
        <div className="relative mt-8 aspect-[16/9] w-full max-w-3xl overflow-hidden border border-hairline">
          <Image
            src={post.cover}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 768px, 100vw"
            className="object-cover"
          />
        </div>
      )}

      <article className="mt-10">{renderBody(post.body)}</article>

      <nav className="mt-16 flex justify-between gap-6 border-t border-hairline pt-6">
        {older ? (
          <Link href={`/blog/${older.slug}`} className="group max-w-xs">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              ← Раньше
            </span>
            <span className="mt-1 block font-mono text-sm text-text group-hover:text-acid">
              {older.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {newer && (
          <Link href={`/blog/${newer.slug}`} className="group max-w-xs text-right">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Позже →
            </span>
            <span className="mt-1 block font-mono text-sm text-text group-hover:text-acid">
              {newer.title}
            </span>
          </Link>
        )}
      </nav>
    </Container>
  );
}
