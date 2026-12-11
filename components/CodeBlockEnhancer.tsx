"use client";

import { useEffect } from "react";

/**
 * 给 Markdown 正文里的每个代码块补两样东西：
 * 1. 右上角语言标签（来自 rehype-highlight 生成的 language-xxx class）
 * 2. 一键复制按钮（复制的是代码文本，不含行号）
 *
 * 用原生 DOM 操作而不是改 Markdown 渲染管线，是因为 rehype 输出的是
 * 纯 HTML 字符串，插按钮要额外写一个 hast 插件，代价更高。
 */
export function CodeBlockEnhancer() {
  useEffect(() => {
    const blocks = document.querySelectorAll<HTMLPreElement>(".prose pre");

    blocks.forEach((pre) => {
      if (pre.dataset.enhanced === "true") return;
      pre.dataset.enhanced = "true";
      pre.classList.add("code-block");

      const code = pre.querySelector("code");
      const lang = code?.className.match(/language-([\w+#-]+)/)?.[1];

      if (lang) {
        const label = document.createElement("span");
        label.className = "code-lang";
        label.textContent = lang;
        pre.appendChild(label);
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-copy";
      btn.textContent = "复制";
      btn.setAttribute("aria-label", "复制代码");

      btn.addEventListener("click", async () => {
        const text = code?.innerText ?? pre.innerText;
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = "已复制 ✓";
          btn.classList.add("is-done");
        } catch {
          btn.textContent = "复制失败";
        }
        setTimeout(() => {
          btn.textContent = "复制";
          btn.classList.remove("is-done");
        }, 1600);
      });

      pre.appendChild(btn);
    });
  }, []);

  return null;
}
