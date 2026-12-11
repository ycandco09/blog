import type { Heading } from "@/lib/markdown";

/**
 * 移动端目录：桌面端有左侧悬浮 TOC，小屏上原本完全没有目录，
 * 长文只能一直往下滚。这里用原生 <details> 折叠，不依赖 JS。
 */
export function MobileTOC({ headings }: { headings: Heading[] }) {
  if (headings.length === 0) return null;

  return (
    <details className="lg:hidden mb-8 rounded-lg border border-[var(--color-border)]
      bg-[var(--color-bg-card)] group">
      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium
        flex items-center justify-between">
        <span>📑 本文目录（{headings.length} 节）</span>
        <span className="text-[var(--color-text-secondary)] group-open:rotate-180 transition-transform">
          ▾
        </span>
      </summary>
      <ul className="px-4 pb-4 space-y-2 text-sm border-t border-[var(--color-border)] pt-3">
        {headings.map((h) => (
          <li
            key={h.id}
            style={{ paddingLeft: `${(h.level - 2) * 12}px` }}
            className="text-[var(--color-text-secondary)]"
          >
            <a href={`#${h.id}`} className="hover:text-blue-600 dark:hover:text-blue-400">
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
