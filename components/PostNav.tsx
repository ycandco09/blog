import Link from "next/link";
import type { RawBlogPost } from "@/lib/content";

interface PostNavProps {
  prev?: RawBlogPost;
  next?: RawBlogPost;
}

/** 文章底部「上一篇 / 下一篇」，按发布时间排序 */
export function PostNav({ prev, next }: PostNavProps) {
  if (!prev && !next) return null;

  return (
    <nav className="grid sm:grid-cols-2 gap-4 mt-12 pt-8 border-t border-[var(--color-border)]">
      {prev ? (
        <Link
          href={`/blog/${prev.category}/${prev.slug}`}
          className="group p-4 rounded-lg border border-[var(--color-border)]
            hover:border-blue-500 transition-colors"
        >
          <span className="text-xs text-[var(--color-text-secondary)]">← 上一篇</span>
          <p className="mt-1 font-medium text-sm group-hover:text-blue-600
            dark:group-hover:text-blue-400 transition-colors line-clamp-2">
            {prev.title}
          </p>
        </Link>
      ) : (
        <div className="hidden sm:block" />
      )}

      {next && (
        <Link
          href={`/blog/${next.category}/${next.slug}`}
          className="group p-4 rounded-lg border border-[var(--color-border)]
            hover:border-blue-500 transition-colors sm:text-right"
        >
          <span className="text-xs text-[var(--color-text-secondary)]">下一篇 →</span>
          <p className="mt-1 font-medium text-sm group-hover:text-blue-600
            dark:group-hover:text-blue-400 transition-colors line-clamp-2">
            {next.title}
          </p>
        </Link>
      )}
    </nav>
  );
}
