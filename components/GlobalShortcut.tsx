"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * 全局快捷键：Ctrl/⌘ + K 打开搜索页。
 * 页面上一直显示着 Ctrl+K 提示，这里负责让它真的生效。
 */
export function GlobalShortcut() {
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        router.push("/search");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return null;
}
