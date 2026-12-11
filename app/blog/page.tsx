import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedPosts } from "@/lib/content";
import { categories } from "@/config/categories";
import { PostCard } from "@/components/PostCard";

export const metadata: Metadata = {
  title: "博客",
  description: "全部技术文章归档：二进制、Web、逆向、密码学",
};

export default function BlogPage() {
  const posts = getPublishedPosts().sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const counts = posts.reduce<Record<string, number>>((acc, post) => {
    acc[post.category] = (acc[post.category] || 0) + 1;
    return acc;
  }, {});

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">博客</h1>
      <p className="text-[var(--color-text-secondary)] mb-6">
        共 {posts.length} 篇文章 · 按发布时间排序
      </p>

      {/* 分类筛选：直接跳到分类页，静态站不需要额外的 JS */}
      <div className="flex flex-wrap gap-2 mb-8">
        <span className="px-3 py-1.5 text-sm rounded-full bg-blue-600 text-white">
          全部 {posts.length}
        </span>
        {Object.entries(categories)
          .filter(([key]) => (counts[key] || 0) > 0)
          .sort(([, a], [, b]) => a.order - b.order)
          .map(([key, config]) => (
            <Link
              key={key}
              href={`/blog/${key}`}
              className="px-3 py-1.5 text-sm rounded-full border border-[var(--color-border)]
                hover:border-blue-500 hover:text-blue-600 transition-colors"
            >
              {config.icon} {key} {counts[key]}
            </Link>
          ))}
      </div>

      {posts.length === 0 ? (
        <p className="text-[var(--color-text-secondary)] text-center py-8">
          暂无文章
        </p>
      ) : (
        <div className="grid gap-6">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </main>
  );
}
