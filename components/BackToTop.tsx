"use client";

import { useEffect, useState } from "react";

/** 阅读过长文章后一键回到顶部 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="回到顶部"
      className={`fixed right-5 bottom-5 z-40 w-10 h-10 rounded-full
        border border-[var(--color-border)] bg-[var(--color-bg-card)]
        text-[var(--color-text-secondary)] shadow-lg
        hover:text-blue-600 hover:border-blue-500 transition-all
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"}`}
    >
      ↑
    </button>
  );
}
