import Link from "next/link";

interface HeroSectionProps {
  stats: {
    posts: number;
    materials: number;
    categories: number;
    words: number;
  };
}

export function HeroSection({ stats }: HeroSectionProps) {
  const items = [
    { value: String(stats.posts), label: "篇文章" },
    { value: String(stats.categories), label: "个分类" },
    { value: String(stats.materials), label: "份资料" },
    {
      value:
        stats.words >= 10000
          ? `${(stats.words / 10000).toFixed(1)} 万`
          : String(stats.words),
      label: "字原创",
    },
  ];

  return (
    <section className="pt-16 pb-12 md:pt-24 md:pb-16 px-4 text-center">
      <p
        className="inline-block mb-5 px-3 py-1 text-xs rounded-full border border-[var(--color-border)]
        text-[var(--color-text-secondary)]"
      >
        🔐 二进制 · Web · 逆向 · 密码学
      </p>

      <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
        Security Blog
      </h1>
      <p className="text-lg md:text-xl text-[var(--color-text-secondary)] mb-8 max-w-2xl mx-auto">
        面向网络安全研究者的技术笔记归档
        <br className="hidden sm:block" />
        与专业能力展示独立站
      </p>

      <div className="flex gap-4 justify-center">
        <Link
          href="/blog"
          className="px-6 py-3 rounded-lg bg-blue-600 text-white
            hover:bg-blue-700 transition-colors font-medium"
        >
          阅读博客
        </Link>
        <Link
          href="/resume"
          className="px-6 py-3 rounded-lg border border-[var(--color-border)]
            hover:bg-[var(--color-bg-card)] transition-colors font-medium"
        >
          查看简历
        </Link>
      </div>

      <dl
        className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-y-6 max-w-2xl mx-auto
        border-t border-[var(--color-border)] pt-8"
      >
        {items.map((item) => (
          <div key={item.label}>
            <dt className="sr-only">{item.label}</dt>
            <dd>
              <span className="block text-2xl font-bold tabular-nums">
                {item.value}
              </span>
              <span className="text-xs text-[var(--color-text-secondary)]">
                {item.label}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
