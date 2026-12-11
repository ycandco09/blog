export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] mt-16">
      <div className="max-w-5xl mx-auto px-4 py-8 text-center text-sm text-[var(--color-text-secondary)]">
        <p>Built with Next.js · Content in Markdown · Deployed on GitHub Pages</p>
        <p className="mt-2 flex items-center justify-center gap-3 text-xs">
          <a href="/feed.xml" className="hover:text-[var(--color-text)] transition-colors">
            RSS 订阅
          </a>
          <span aria-hidden="true">·</span>
          <a href="/sitemap.xml" className="hover:text-[var(--color-text)] transition-colors">
            Sitemap
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://github.com/ycandco09/blog"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--color-text)] transition-colors"
          >
            GitHub
          </a>
        </p>
        <p className="mt-3">
          &copy; {new Date().getFullYear()} Security Blog. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
