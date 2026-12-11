import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GlobalShortcut } from "@/components/GlobalShortcut";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "安全技术博客",
    template: "%s | 安全技术博客",
  },
  description: "网络安全研究者的技术笔记、研究素材归档与专业能力展示",
  keywords: ["网络安全", "CTF", "二进制安全", "Web安全", "逆向工程", "技术博客"],
  authors: [{ name: "薛易灿" }],
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "安全技术博客",
    title: "安全技术博客",
    description: "网络安全研究者的技术笔记、研究素材归档与专业能力展示",
  },
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)] transition-colors">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50
              focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-sm"
          >
            跳到主要内容
          </a>
          <GlobalShortcut />
          <Navbar />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
