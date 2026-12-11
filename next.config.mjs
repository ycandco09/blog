/** @type {import('next').NextConfig} */

const isGithubPages = process.env.GITHUB_PAGES === "true";
const repoName = process.env.GITHUB_REPO_NAME || "blog";

const nextConfig = {
  output: "export",

  // GitHub Pages project site 需要 basePath（即 username.github.io/仓库名/）
  basePath: isGithubPages ? `/${repoName}` : "",
  assetPrefix: isGithubPages ? `/${repoName}` : "",

  images: {
    unoptimized: true,
  },

  // Windows 下导出阶段写 out/404.html 偶发 EPERM（文件被安全软件短暂占用），
  // 让 Next 自动重试几次，避免整个构建因为一个瞬时错误中断。
  experimental: {
    staticGenerationRetryCount: 5,
  },
};

export default nextConfig;
