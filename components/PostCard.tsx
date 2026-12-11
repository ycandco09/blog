import Link from "next/link";
import type { RawBlogPost } from "@/lib/content";
import { categories } from "@/config/categories";
import { formatDate } from "@/lib/utils";

interface PostCardProps {
  post: RawBlogPost;
}

export function PostCard({ post }: PostCardProps) {
  const categoryConfig = categories[post.category] || {
    icon: "📄",
    color: "#666",
    description: post.category,
  };

  return (
    <div
      className="group relative p-6 border border-[var(--color-border)]
        hover:border-blue-500 hover:translate-y-[-2px] transition-all duration-200
        bg-[var(--color-bg-card)] rounded-lg"
    >
      {/* 整卡可点：用覆盖层链接，避免把标签链接套在 <a> 里造成嵌套 */}
      <Link
        href={`/blog/${post.category}/${post.slug}`}
        className="absolute inset-0 rounded-lg"
        aria-label={`阅读《${post.title}》`}
      />

      <div className="flex items-center gap-2 mb-2">
        <span
          className="text-xs px-2 py-0.5 rounded-full text-white"
          style={{ backgroundColor: categoryConfig.color }}
        >
          {categoryConfig.icon} {post.category}
        </span>
        {post.featured && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700
            dark:bg-amber-900/30 dark:text-amber-400">
            ⭐ 精选
          </span>
        )}
        {post.difficulty && (
          <span className="text-xs text-[var(--color-text-secondary)]">
            {post.difficulty}
          </span>
        )}
        {post.type === "writeup" && (
          <span className="text-xs text-orange-500">Writeup</span>
        )}
      </div>

      <h2 className="text-xl font-semibold mb-1 truncate group-hover:text-blue-600
        dark:group-hover:text-blue-400 transition-colors">
        {post.title}
      </h2>
      <p className="text-sm text-[var(--color-text-secondary)] mb-2 line-clamp-2">
        {post.description}
      </p>

      <div className="flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <div className="flex gap-2 relative z-10">
          {post.tags.slice(0, 3).map((tag) => (
            <Link
              key={tag}
              href={`/search?q=${encodeURIComponent(tag)}`}
              className="hover:text-blue-500 transition-colors"
            >
              #{tag}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
