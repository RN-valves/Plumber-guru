import type { Locale } from "@/lib/locale";

/**
 * Generate JSON-LD Article schema for a blog post.
 * @param post - Blog post data (must include required fields).
 * @param siteUrl - Base site URL for constructing absolute URLs.
 * @param locale - Optional locale for language.
 */
export function articleJsonLd(
  post: {
    title: string;
    description: string;
    slug: string;
    image?: string;
    datePublished?: string;
    dateModified?: string;
    authorName?: string;
  },
  siteUrl: string,
  locale?: Locale
): Record<string, unknown> {
  const url = `${siteUrl}/blog/${post.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    url,
    image: post.image,
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    author: post.authorName
      ? { "@type": "Person", name: post.authorName }
      : undefined,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    inLanguage: locale ? `${locale}-IN` : undefined,
  };
}
