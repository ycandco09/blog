"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { Document } from "flexsearch";

interface DocEntry {
  title: string;
  slug: string;
  category: string;
  tags: string[];
  type: string;
  excerpt: string;
}

interface SearchResult extends DocEntry {
  id: number;
}

function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** 把命中的关键词标黄，方便一眼看出为什么这条被搜出来 */
function Highlight({ text, keywords }: { text: string; keywords: string[] }) {
  if (keywords.length === 0) return <>{text}</>;

  const re = new RegExp(`(${keywords.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(re);
  const lower = new Set(keywords.map((k) => k.toLowerCase()));

  return (
    <>
      {parts.map((part, i) =>
        lower.has(part.toLowerCase()) ? (
          <mark
            key={i}
            className="bg-amber-200/70 dark:bg-amber-400/25 text-inherit rounded px-0.5"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export function SearchPage() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [hotTags, setHotTags] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // flexsearch 索引实例 + 元数据查表
  const indexRef = useRef<Document | null>(null);
  const docsRef = useRef<Record<string, DocEntry>>({});

  const handleSearch = useCallback((q: string) => {
    if (!indexRef.current || !q.trim()) {
      setResults([]);
      return;
    }

    // flexsearch 倒排索引搜索（O(log n)），不是遍历全文
    const rawResults = indexRef.current.search(q, { limit: 20, enrich: false });

    // 从多个字段结果中收集 id 并去重
    const idSet = new Set<number>();
    for (const fieldResult of rawResults) {
      for (const id of fieldResult.result) {
        idSet.add(id as number);
      }
    }

    // 按 id 查元数据表
    const matched: SearchResult[] = [];
    for (const id of idSet) {
      const doc = docsRef.current[id];
      if (doc) matched.push({ id, ...doc });
    }

    // 标题匹配优先排序
    const firstKw = q.trim().toLowerCase().split(/\s+/)[0] || "";
    matched.sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(firstKw) ? 1 : 0;
      const bTitle = b.title.toLowerCase().includes(firstKw) ? 1 : 0;
      return bTitle - aTitle;
    });

    setResults(matched);
  }, []);

  // 加载索引（仅一次），顺便统计热门标签、读取 URL 上的 ?q=
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/search-index.json");
        const data: {
          index: Record<string, string>;
          docs: Record<string, DocEntry>;
        } = await res.json();

        const idx = new Document({
          document: {
            id: "id",
            index: [
              { field: "title", tokenize: "forward" } as never,
              { field: "content", tokenize: "strict" } as never,
              { field: "tags", tokenize: "forward" } as never,
              { field: "category" } as never,
            ],
          },
        });

        for (const [key, value] of Object.entries(data.index)) {
          idx.import(key, value);
        }

        indexRef.current = idx;
        docsRef.current = data.docs;

        const counts: Record<string, number> = {};
        for (const doc of Object.values(data.docs)) {
          for (const tag of doc.tags) {
            counts[tag] = (counts[tag] || 0) + 1;
          }
        }
        setHotTags(
          Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([tag]) => tag)
        );

        setReady(true);

        // 从 /search?q=xxx 进来时直接出结果（文章里的标签就是走这条路）
        const initial = new URLSearchParams(window.location.search).get("q");
        if (initial) {
          setQuery(initial);
          handleSearch(initial);
        }
      } catch {
        setFailed(true);
        console.warn("搜索索引加载失败");
      }
    })();
  }, [handleSearch]);

  // 自动聚焦搜索框
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const keywords = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

  const applyQuery = (value: string) => {
    setQuery(value);
    handleSearch(value);
  };

  return (
    <main className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">🔍 搜索</h1>
      <p className="text-sm text-[var(--color-text-secondary)] mb-8">
        在标题、标签和正文里做全文匹配，支持空格分隔多个关键词
      </p>

      <div className="relative mb-4">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => applyQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") applyQuery("");
          }}
          placeholder="搜索文章，例如：堆溢出 / xss / glibc"
          className="w-full px-4 py-3 pr-20 rounded-lg border border-[var(--color-border)]
            bg-[var(--color-bg-card)] focus:ring-2 focus:ring-blue-500 outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => applyQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs px-2 py-1
              rounded border border-[var(--color-border)] text-[var(--color-text-secondary)]
              hover:text-[var(--color-text)]"
          >
            清除
          </button>
        )}
      </div>

      {query && ready && (
        <p className="text-xs text-[var(--color-text-secondary)] mb-6">
          找到 {results.length} 条结果
        </p>
      )}

      {!ready && !failed && (
        <p className="text-[var(--color-text-secondary)] text-center py-8">
          正在加载搜索索引...
        </p>
      )}

      {failed && (
        <p className="text-[var(--color-text-secondary)] text-center py-8">
          搜索索引加载失败，请刷新页面重试
        </p>
      )}

      {/* 空状态：给几个热门标签，别让第一次来的人对着空页面发呆 */}
      {ready && !query && (
        <div className="py-4">
          <p className="text-sm text-[var(--color-text-secondary)] mb-3">
            试试这些关键词：
          </p>
          <div className="flex flex-wrap gap-2">
            {hotTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => applyQuery(tag)}
                className="px-3 py-1.5 text-sm rounded-full border border-[var(--color-border)]
                  hover:border-blue-500 hover:text-blue-600 transition-colors"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {results.length === 0 && query && ready && (
        <p className="text-[var(--color-text-secondary)] text-center py-8">
          没有匹配的内容，换个关键词试试
        </p>
      )}

      <div className="space-y-6">
        {results.map((entry) => (
          <Link
            key={entry.id}
            href={`/blog/${entry.category}/${entry.slug}`}
            className="block p-4 border border-[var(--color-border)]
              hover:border-blue-500 transition-colors rounded-lg"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                {entry.category}
              </span>
              <span className="text-xs text-[var(--color-text-secondary)]">
                {entry.type}
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-1">
              <Highlight text={entry.title} keywords={keywords} />
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)] line-clamp-2">
              <Highlight text={entry.excerpt} keywords={keywords} />
            </p>
            <div className="flex gap-1.5 mt-2">
              {entry.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs text-[var(--color-text-secondary)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
