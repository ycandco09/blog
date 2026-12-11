import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedPosts } from "@/lib/content";
import { categories } from "@/config/categories";
import { PostCard } from "@/components/PostCard";

export const dynamicParams = false;

// 为配置里的全部分类生成页面：即使某个分类暂时没有文章，
// 点进去也是一个「暂无文章」的空状态页，而不是 404。
export async function generateStaticParams() {
  return Object.keys(categories).map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const config = categories[category];
  if (!config) return { title: "分类不存在" };
  return {
    title: `${category} · ${config.description}`,
    description: `${config.description}相关的技术文章归档`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const categoryConfig = categories[category];

  if (!categoryConfig) {
    notFound();
  }

  const posts = getPublishedPosts()
    .filter((p) => p.category === category)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const others = Object.entries(categories)
    .filter(([key]) => key !== category)
    .sort(([, a], [, b]) => a.order - b.order);

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <nav className="text-sm text-[var(--color-text-secondary)] mb-6">
        <Link href="/blog" className="hover:text-[var(--color-text)]">
          博客
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--color-text)]">{category}</span>
      </nav>

      <h1 className="text-3xl font-bold mb-2">
        {categoryConfig.icon} {category}
      </h1>
      <p className="text-[var(--color-text-secondary)] mb-8">
        {categoryConfig.description} · {posts.length} 篇文章
      </p>

      {posts.length === 0 ? (
        <div className="border border-dashed border-[var(--color-border)] rounded-lg py-16 text-center">
          <p className="text-3xl mb-3">{categoryConfig.icon}</p>
          <p className="font-medium mb-1">这个分类还没有文章</p>
          <p className="text-sm text-[var(--color-text-secondary)] mb-6">
            内容正在整理中，可以先看看其他分类。
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {others.map(([key, config]) => (
              <Link
                key={key}
                href={`/blog/${key}`}
                className="px-3 py-1.5 text-sm rounded-full border border-[var(--color-border)]
                  hover:border-blue-500 hover:text-blue-600 transition-colors"
              >
                {config.icon} {key}
              </Link>
            ))}
          </div>
        </div>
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
