/**
 * 站点根地址（不带结尾斜杠）。
 * 优先级：NEXT_PUBLIC_SITE_URL > GITHUB_REPOSITORY（CI 里自动注入）> 本地开发地址。
 * 结构化数据（JSON-LD）里的绝对 URL 都从这里取，避免把 your-domain.com 这种占位符发到线上。
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");

  const repo = process.env.GITHUB_REPOSITORY;
  if (repo) {
    const [owner, name] = repo.split("/");
    if (owner && name) {
      return `https://${owner.toLowerCase()}.github.io/${name}`;
    }
  }

  return "http://localhost:3000";
}
