import Link from "next/link";

export default function NotFound() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-24 text-center">
      <p className="text-7xl font-bold tracking-tight text-[var(--color-accent)]">
        404
      </p>
      <h1 className="text-2xl font-bold mt-6 mb-3">这个页面不在归档里</h1>
      <p className="text-[var(--color-text-secondary)] mb-10 leading-relaxed">
        链接可能已经失效，或者这篇文章被移到了别的分类下。
        <br />
        可以回到首页，或者直接搜一下关键词。
      </p>

      <div className="flex flex-wrap gap-3 justify-center">
        <Link
          href="/"
          className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium
            hover:bg-blue-700 transition-colors"
        >
          返回首页
        </Link>
        <Link
          href="/blog"
          className="px-5 py-2.5 rounded-lg border border-[var(--color-border)] text-sm
            hover:bg-[var(--color-bg-card)] transition-colors"
        >
          浏览全部文章
        </Link>
        <Link
          href="/search"
          className="px-5 py-2.5 rounded-lg border border-[var(--color-border)] text-sm
            hover:bg-[var(--color-bg-card)] transition-colors"
        >
          搜索内容
        </Link>
      </div>
    </main>
  );
}
