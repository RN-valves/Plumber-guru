import type { Locale } from "@/lib/locale";

export type ArticleJsonLdInput = {
  title: string;
  description: string;
  slug: string;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  authorRole?: string;
  category?: string;
  keywords?: string[];
  wordCount?: number;
  readTimeMinutes?: number;
  siteName?: string;
  siteLogoUrl?: string;
};

function toAbsoluteUrl(pathOrUrl: string, siteUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const cleanSite = siteUrl.replace(/\/$/, "");
  const cleanPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanSite}${cleanPath}`;
}

/**
 * Generate JSON-LD BlogPosting schema for a blog article.
 */
export function articleJsonLd(
  post: ArticleJsonLdInput,
  siteUrl: string,
  locale?: Locale
): Record<string, unknown> {
  const cleanSiteUrl = siteUrl.replace(/\/$/, "");
  const url = `${cleanSiteUrl}/blog/${post.slug}`;
  const siteName = post.siteName || "Plumber Guru";
  const logoUrl = post.siteLogoUrl
    ? toAbsoluteUrl(post.siteLogoUrl, cleanSiteUrl)
    : `${cleanSiteUrl}/logo.png`;

  const imageObject = post.image
    ? {
        "@type": "ImageObject",
        url: toAbsoluteUrl(post.image, cleanSiteUrl),
        width: post.imageWidth ?? 1200,
        height: post.imageHeight ?? 675,
        caption: post.imageAlt ?? post.title,
      }
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url,
    image: imageObject,
    datePublished: post.datePublished,
    dateModified: post.dateModified ?? post.datePublished,
    articleSection: post.category,
    keywords: post.keywords?.length ? post.keywords.join(", ") : undefined,
    wordCount: post.wordCount,
    timeRequired: post.readTimeMinutes
      ? `PT${post.readTimeMinutes}M`
      : undefined,
    author: post.authorName
      ? {
          "@type": "Person",
          name: post.authorName,
          jobTitle: post.authorRole,
          url: `${cleanSiteUrl}/about`,
        }
      : {
          "@type": "Organization",
          name: siteName,
          url: cleanSiteUrl,
        },
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: cleanSiteUrl,
      logo: {
        "@type": "ImageObject",
        url: logoUrl,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    inLanguage: locale ? `${locale}-IN` : "en-IN",
  };
}

/**
 * Generate JSON-LD FAQPage schema for article FAQs.
 */
export function faqJsonLd(
  faqs: { question: string; answer: string }[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * Generate JSON-LD Blog collection schema for the /blog index page.
 */
export function blogCollectionJsonLd(
  posts: {
    title: string;
    slug: string;
    description: string;
    datePublished?: string;
    image?: string;
  }[],
  siteUrl: string,
  siteName = "Plumber Guru"
): Record<string, unknown> {
  const cleanSiteUrl = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${siteName} Blog`,
    description:
      "Expert plumbing guides, pipe leak repair tips, product reviews, and plumber success stories across India.",
    url: `${cleanSiteUrl}/blog`,
    publisher: {
      "@type": "Organization",
      name: siteName,
      url: cleanSiteUrl,
    },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      url: `${cleanSiteUrl}/blog/${post.slug}`,
      datePublished: post.datePublished,
      image: post.image ? toAbsoluteUrl(post.image, cleanSiteUrl) : undefined,
    })),
  };
}
