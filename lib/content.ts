import fs from "fs";
import path from "path";

const DOCS_DIR = path.join(process.cwd(), "content", "docs");

export type DocMeta = {
  slug: string;
  title: string;
  group: string;
  path: string[];
  fictional?: boolean;
};

export const DOCS: DocMeta[] = [
  { slug: "getting-started", title: "Быстрый старт", group: "Основы", path: ["getting-started"] },
  { slug: "routing", title: "Маршрутизация и фолбэки", group: "Основы", path: ["routing"] },
  { slug: "caching", title: "Кэш", group: "Возможности", path: ["caching"] },
  { slug: "budgets", title: "Бюджеты и лимиты", group: "Возможности", path: ["budgets"] },
  { slug: "playground", title: "Плейграунд API", group: "Справочник", path: ["playground"] },
  {
    slug: "case-study/checkout-retry-storms",
    title: "Кейс: шторм ретраев",
    group: "Кейс",
    path: ["case-study", "checkout-retry-storms"],
    fictional: true,
  },
];

export function getDocSource(slugPath: string[]): string | null {
  const rel = slugPath.join("/");
  const full = path.join(DOCS_DIR, `${rel}.mdx`);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, "utf8");
}

export function docByPath(slugPath: string[]): DocMeta | undefined {
  return DOCS.find((d) => d.path.join("/") === slugPath.join("/"));
}

export function allDocParams() {
  return DOCS.map((d) => ({ slug: d.path }));
}

export type Heading = { level: number; text: string; id: string };

export function extractHeadings(src: string): Heading[] {
  const heads: Heading[] = [];
  for (const line of src.split("\n")) {
    const m = /^(#{2,3})\s+(.*)$/.exec(line);
    if (!m) continue;
    const text = m[2].replace(/[`*_]/g, "").trim();
    const id = text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    heads.push({ level: m[1].length, text, id });
  }
  return heads;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
