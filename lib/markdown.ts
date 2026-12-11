import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";

export interface Heading {
  id: string;
  text: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
}

// GitHub Pages 是子路径部署（/blog/），而正文里的站内链接通常写成 /blog/xxx。
// 这里统一补上 basePath，否则导出后的链接会 404。
const BASE_PATH =
  process.env.GITHUB_PAGES === "true"
    ? `/${process.env.GITHUB_REPO_NAME || "blog"}`
    : "";

interface HastNode {
  type?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function walkTree(node: HastNode, fn: (n: HastNode) => void) {
  fn(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) walkTree(child, fn);
  }
}

function rehypeBasePath() {
  return (tree: HastNode) => {
    if (!BASE_PATH) return;
    walkTree(tree, (node) => {
      if (node.tagName !== "a" || !node.properties) return;
      const href = node.properties.href;
      if (typeof href !== "string") return;
      if (!href.startsWith("/") || href.startsWith("//")) return;
      node.properties.href = `${BASE_PATH}${href}`;
    });
  };
}

export async function renderMarkdown(mdContent: string): Promise<string> {
  const result = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: false })
    // 先净化再渲染公式/高亮：
    // rehype-sanitize 会把 KaTeX 生成的 class 与 MathML 结构全部剥掉，
    // 导致公式变成重复的纯文本。放在这里既能防 XSS，又不会破坏后续产物。
    .use(rehypeSanitize)
    .use(rehypeKatex)
    .use(rehypeHighlight)
    .use(rehypeSlug)
    .use(rehypeBasePath)
    .use(rehypeStringify)
    .process(mdContent);

  return String(result.value);
}

export function extractHeadings(html: string): Heading[] {
  const regex = /<h([2-4])\s+id="([^"]+)"[^>]*>(.*?)<\/h\1>/g;
  const headings: Heading[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(html)) !== null) {
    headings.push({
      level: parseInt(match[1]) as 1 | 2 | 3 | 4,
      id: match[2],
      text: match[3].replace(/<[^>]+>/g, "").trim(),
    });
  }

  return headings;
}
