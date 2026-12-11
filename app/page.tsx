import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedPosts, getAllMaterials, getSiteStats } from "@/lib/content";
import { categories } from "@/config/categories";
import { PostCard } from "@/components/PostCard";
import { MaterialCard } from "@/components/MaterialCard";
import { HeroSection } from "@/components/HeroSection";

export const metadata: Metadata = {
  title: "安全技术博客",
  description: "网络安全研究者的技术笔记、研究素材归档与专业能力展示",
};

export default function HomePage() {
  const allPosts = getPublishedPosts().sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const posts = allPosts.slice(0, 5);

  const materials = getAllMaterials()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const stats = getSiteStats();

  // 只展示真正有文章的分类，避免点进去是空页
  const categoryCounts = allPosts.reduce<Record<string, number>>((acc, post) => {
    acc[post.category] = (acc[post.category] || 0) + 1;
    return acc;
  }, {});

  return (
    <main>
      <HeroSection stats={stats} />

      <div className="max-w-5xl mx-auto px-4">
        <section className="py-12">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">📝 最新文章</h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                漏洞分析、逆向笔记与竞赛题解
              </p>
            </div>
            <Link
              href="/blog"
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline shrink-0"
            >
              查看全部 →
            </Link>
          </div>

          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>

          {posts.length === 0 && (
            <p className="text-[var(--color-text-secondary)] text-center py-8">
              暂无文章
            </p>
          )}
        </section>

        <section className="py-12">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">📚 最新资料</h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                源码笔记、速查表与工具手册
              </p>
            </div>
            <Link
              href="/materials"
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline shrink-0"
            >
              查看全部 →
            </Link>
          </div>

          <div className="space-y-4">
            {materials.map((m) => (
              <MaterialCard key={m.slug} material={m} />
            ))}
          </div>

          {materials.length === 0 && (
            <p className="text-[var(--color-text-secondary)] text-center py-8">
              暂无资料
            </p>
          )}
        </section>

        <section className="py-12">
          <h2 className="text-2xl font-bold mb-2">📂 分类浏览</h2>
          <p className="text-sm text-[var(--color-text-secondary)] mb-6">
            按研究方向检索归档内容
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {Object.entries(categories)
              .filter(([key]) => (categoryCounts[key] || 0) > 0)
              .sort(([, a], [, b]) => a.order - b.order)
              .map(([key, config]) => (
                <Link
                  key={key}
                  href={`/blog/${key}`}
                  className="group relative p-4 border border-[var(--color-border)]
                    hover:border-blue-500 transition-colors bg-[var(--color-bg-card)]
                    rounded-lg overflow-hidden"
                >
                  <span
                    className="absolute left-0 top-0 bottom-0 w-1"
                    style={{ backgroundColor: config.color }}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xl">{config.icon}</span>
                    <span className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                      {categoryCounts[key]} 篇
                    </span>
                  </div>
                  <div className="font-medium mt-2">{key}</div>
                  <div className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                    {config.description}
                  </div>
                </Link>
              ))}
          </div>
        </section>
      </div>
    </main>
  );
}
