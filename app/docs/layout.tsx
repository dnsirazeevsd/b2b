import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { DocsSidebar } from "@/components/DocsSidebar";
import { DOCS } from "@/lib/content";

export const metadata: Metadata = {
  title: { default: "Документация", template: "%s · Документация · Halyard" },
  description:
    "Быстрый старт, маршрутизация, кэш, бюджеты, плейграунд и вымышленный кейс.",
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <Container className="py-12">
      <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
        <aside className="lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-auto">
          <DocsSidebar docs={DOCS} />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </Container>
  );
}
