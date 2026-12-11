import type { Resume } from "@/lib/schema";
import { getSiteUrl } from "@/lib/site";

function toUrl(addr: string) {
  return /^https?:\/\//i.test(addr) ? addr : `https://${addr}`;
}

export function PersonSchema({ resume }: { resume: Resume }) {
  const site = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: resume.name,
    jobTitle: resume.title,
    email: resume.email,
    url: `${site}/resume`,
    sameAs: [
      resume.github ? toUrl(resume.github) : null,
      resume.blog ? toUrl(resume.blog) : null,
    ].filter(Boolean),
    knowsAbout: resume.skills.flatMap((g) => g.items),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
