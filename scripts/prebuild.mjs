import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import matter from "gray-matter";
import { Document } from "flexsearch";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

// 全文索引取正文前 4000 字符：原来的 600 字会让长文后半部分搜不到
const MAX_CONTENT_LENGTH = 4000;

function getMdFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  function walk(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) walk(fullPath);
      else if (entry.name.endsWith(".md")) results.push(fullPath);
    }
  }
  walk(dir);
  return results;
}

function buildSearchIndex() {
  const blogDir = path.join(root, "content", "blog");

  // 按字段分级配置 tokenizer：
  // - 标题/标签：forward（短文本，前缀匹配，"堆" 可搜到 "堆溢出"）
  // - 正文：strict（长文本，只精确匹配，避免中文逐字索引爆炸）
  const index = new Document({
    document: {
      id: "id",
      index: [
        { field: "title", tokenize: "forward" },
        { field: "content", tokenize: "strict" },
        { field: "tags", tokenize: "forward" },
        { field: "category" },
      ],
    },
  });

  // 元数据单独存储，搜索命中后根据 id 查表
  const docs = {};
  let idCounter = 1;

  const files = getMdFiles(blogDir);
  for (const filePath of files) {
    const raw = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(raw);

    if (data.draft) continue;
    if (!data.title || !data.category) continue;

    const id = idCounter++;
    const slug = data.slug || path.basename(filePath, ".md");

    // 添加进 flexsearch 索引
    index.add({
      id,
      title: data.title,
      content: content.replace(/\s+/g, " ").trim().slice(0, MAX_CONTENT_LENGTH),
      tags: (data.tags || []).join(" "),
      category: data.category,
    });

    // 展示用的元数据（极小体积）
    docs[id] = {
      title: data.title,
      slug,
      category: data.category,
      tags: data.tags || [],
      type: data.type || "note",
      excerpt: (data.description || "").slice(0, 200),
    };
  }

  // 导出 flexsearch 倒排索引（紧凑的 token→id 映射，不含原文）
  const indexData = {};
  index.export((key, data) => {
    indexData[key] = data;
  });

  const indexPath = path.join(root, "public", "search-index.json");
  fs.mkdirSync(path.dirname(indexPath), { recursive: true });
  fs.writeFileSync(
    indexPath,
    JSON.stringify({ index: indexData, docs })
  );

  console.log(`[search] 搜索索引已生成: ${idCounter - 1} 条记录`);
}

console.log("[prebuild] 开始生成搜索索引...");
buildSearchIndex();
console.log("[prebuild] 搜索索引生成完成");
