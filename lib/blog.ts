import fs from "fs";
import path from "path";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type PostMeta = {
  slug: string;
  title: string;
  date: string;
  read: string;
  excerpt: string;
  cover?: string;
};

export type Post = PostMeta & { body: string };

function parseFrontmatter(raw: string): { meta: Omit<PostMeta, "slug">; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);
  if (!match) throw new Error("missing frontmatter");
  const fields: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    const key = line.slice(0, i).trim();
    const val = line.slice(i + 1).trim().replace(/^"(.*)"$/, "$1");
    fields[key] = val;
  }
  return {
    meta: {
      title: fields.title,
      date: fields.date,
      read: fields.read,
      excerpt: fields.excerpt,
      cover: fields.cover,
    },
    body: match[2],
  };
}

export function allPosts(): Post[] {
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md"));
  const posts = files.map((f) => {
    const raw = fs.readFileSync(path.join(BLOG_DIR, f), "utf8");
    const { meta, body } = parseFrontmatter(raw);
    return { slug: f.replace(/\.md$/, ""), ...meta, body };
  });
  posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  return posts;
}

export function getPost(slug: string): Post | null {
  const file = path.join(BLOG_DIR, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const { meta, body } = parseFrontmatter(fs.readFileSync(file, "utf8"));
  return { slug, ...meta, body };
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  const months = [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря",
  ];
  return `${Number(d)} ${months[Number(m) - 1]} ${y}`;
}
