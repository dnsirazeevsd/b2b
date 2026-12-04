import type { Metadata } from "next";
import "@fontsource/schibsted-grotesk/400.css";
import "@fontsource/schibsted-grotesk/500.css";
import "@fontsource/schibsted-grotesk/600.css";
import "@fontsource/schibsted-grotesk/700.css";
import "@fontsource/golos-text/400.css";
import "@fontsource/golos-text/500.css";
import "@fontsource/golos-text/600.css";
import "@fontsource/golos-text/700.css";
import "@fontsource/martian-mono/400.css";
import "@fontsource/martian-mono/500.css";
import "@fontsource/martian-mono/600.css";
import "@fontsource/martian-mono/700.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://halyard.example"),
  title: {
    default: "Halyard — AI-шлюз для бэкенд-разработчиков",
    template: "%s — Halyard",
  },
  description:
    "Один API перед многими LLM-провайдерами: маршрутизация, фолбэки, кэш, бюджеты и трассировка запросов. Провайдер падает — ваш продукт продолжает работать.",
  openGraph: {
    title: "Halyard — AI-шлюз для бэкенд-разработчиков",
    description:
      "Один API перед многими LLM-провайдерами. Провайдер падает — ваш продукт продолжает работать.",
    type: "website",
    locale: "ru_RU",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="min-h-screen bg-graphite text-text antialiased">
        <a href="#main" className="skip-link">
          К содержимому
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
