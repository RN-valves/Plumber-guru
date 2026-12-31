import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Globe,
  GraduationCap,
  Lightbulb,
  ListChecks,
  MapPin,
  Tag,
  Wrench,
} from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { BlogCard } from "@/components/blog/BlogCard";
import { MarkdownContent } from "@/components/blog/MarkdownContent";
import { SharePostButton } from "@/components/blog/SharePostButton";
import {
  extractMarkdownHeadings,
  getArticleWordCount,
  getPublishedBlogPosts,
} from "@/lib/blog-posts";
import {
  getBlogPostBySlugFromDb,
  getRelatedBlogPostsFromDb,
  incrementBlogPostViews,
} from "@/lib/blog-store";
import {
  isLikelyHtml,
  prepareHtmlForArticleRender,
} from "@/lib/html-sanitizer";
import { breadcrumbJsonLd } from "@/lib/seo";
import { articleJsonLd, faqJsonLd } from "@/lib/seo-article";
import { getSeoContext } from "@/lib/site-settings";

export const revalidate = 60;
export const dynamicParams = true;

type PageProps = {
  params: { slug: string };
};

export function generateStaticParams() {
  return getPublishedBlogPosts().map((post) => ({
    slug: post.slug,
  }));
}

function resolveOgImageUrl(
  src: string | undefined,
  siteUrl: string,
  fallbackUrl: string
): string {
  if (!src || src.startsWith("data:")) return fallbackUrl;
  if (src.startsWith("http://") || src.startsWith("https://")) return src;
  return `${siteUrl}${src.startsWith("/") ? src : `/${src}`}`;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const post = await getBlogPostBySlugFromDb(params.slug);
  if (!post) {
    return {
      title: "Article Not Found — Plumber Guru",
      robots: { index: false, follow: false },
    };
  }

  const ctx = await getSeoContext();
  const siteUrl = ctx.siteUrl.replace(/\/$/, "");
  const canonicalUrl =
    post.canonicalUrl?.trim() || `${siteUrl}/blog/${post.slug}`;
  const fallbackOg = ctx.ogImageUrl || `${siteUrl}/opengraph-image`;
  const ogImageUrl = resolveOgImageUrl(
    post.featuredImage?.src,
    siteUrl,
    fallbackOg
  );
  const ogImageAlt = post.featuredImage?.alt || post.title;
  const keywords = Array.from(
    new Set([
      post.focusKeyword,
      ...post.secondaryKeywords,
      ...post.tags,
      ...ctx.defaultKeywords,
    ])
  );

  const robotsDirective = (post.robots || "index, follow").toLowerCase();
  const allowIndex =
    post.status === "published" && !robotsDirective.includes("noindex");
  const allowFollow =
    post.status === "published" && !robotsDirective.includes("nofollow");

  return {
    title: post.metaTitle,
    description: post.metaDescription,
    keywords,
    authors: [{ name: post.author.name, url: `${siteUrl}/about` }],
    alternates: {
      canonical: canonicalUrl,
    },
    robots: allowIndex
      ? {
          index: true,
          follow: allowFollow,
          googleBot: {
            index: true,
            follow: allowFollow,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        }
      : { index: false, follow: allowFollow },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      siteName: ctx.siteName,
      locale: ctx.locale,
      title: post.metaTitle,
      description: post.metaDescription,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
      section: post.category,
      authors: [post.author.name],
      tags: post.tags,
      images: [
        {
          url: ogImageUrl,
          width: post.featuredImage?.width ?? 1200,
          height: post.featuredImage?.height ?? 630,
          alt: ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.metaTitle,
      description: post.metaDescription,
      creator: ctx.twitterHandle,
      images: [
        {
          url: ogImageUrl,
          alt: ogImageAlt,
        },
      ],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const post = await getBlogPostBySlugFromDb(params.slug);
  if (!post || post.status !== "published") {
    notFound();
  }

  void incrementBlogPostViews(post.slug);

  const [ctx, relatedPosts] = await Promise.all([
    getSeoContext(),
    getRelatedBlogPostsFromDb(post.slug, 2),
  ]);
  const siteUrl = ctx.siteUrl.replace(/\/$/, "");
  const articleUrl = `${siteUrl}/blog/${post.slug}`;
  const wordCount = getArticleWordCount(post);
  const hasRawContent =
    post.sections.length === 0 && Boolean(post.content?.trim());
  const useHtmlBody = hasRawContent && isLikelyHtml(post.content);
  const useMarkdownBody = hasRawContent && !useHtmlBody;
  const preparedHtml = useHtmlBody
    ? prepareHtmlForArticleRender(post.content ?? "")
    : null;

  const schemaImage =
    post.featuredImage?.src && !post.featuredImage.src.startsWith("data:")
      ? post.featuredImage.src
      : undefined;

  const schemas: Record<string, unknown>[] = [
    articleJsonLd(
      {
        title: post.title,
        description: post.metaDescription,
        slug: post.slug,
        image: schemaImage,
        imageWidth: post.featuredImage?.width,
        imageHeight: post.featuredImage?.height,
        imageAlt: post.featuredImage?.alt,
        datePublished: post.publishedAt ?? post.publishedDate,
        dateModified: post.updatedAt ?? post.publishedAt,
        authorName: post.author.name,
        authorRole: post.author.role,
        category: post.category,
        keywords: [post.focusKeyword, ...post.secondaryKeywords],
        wordCount,
        readTimeMinutes: post.readTimeMinutes,
        siteName: ctx.siteName,
        siteLogoUrl: "/logo.png",
      },
      siteUrl
    ),
    breadcrumbJsonLd(
      [
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
        { name: post.title, path: `/blog/${post.slug}` },
      ],
      undefined,
      ctx
    ),
  ];

  if (post.faqs.length > 0) {
    schemas.push(faqJsonLd(post.faqs));
  }

  const bodyTocItems = useHtmlBody
    ? preparedHtml?.tocItems ?? []
    : useMarkdownBody
      ? extractMarkdownHeadings(post.content ?? "")
      : post.sections.map((section) => ({
          id: section.id,
          label: section.heading,
        }));

  const tocItems = [
    ...bodyTocItems,
    ...(post.faqs.length > 0
      ? [{ id: "frequently-asked-questions", label: "Frequently Asked Questions" }]
      : []),
  ];

  const updatedLabel = post.updatedAt
    ? new Date(post.updatedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <div className="bg-white dark:bg-slate-950">
      <JsonLd data={schemas} />

      <article>
        {/* Top Article Header */}
        <header className="border-b border-blue-100 bg-[#EFF6FF] py-10 sm:py-14 dark:border-slate-800 dark:bg-slate-900">
          <div className="container-pg max-w-5xl">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <nav aria-label="Breadcrumb">
                <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                  <li>
                    <Link
                      href="/"
                      className="hover:text-[#1E40AF] dark:hover:text-blue-400 transition-colors cursor-pointer"
                    >
                      Home
                    </Link>
                  </li>
                  <li aria-hidden="true">
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </li>
                  <li>
                    <Link
                      href="/blog"
                      className="hover:text-[#1E40AF] dark:hover:text-blue-400 transition-colors cursor-pointer"
                    >
                      Blog
                    </Link>
                  </li>
                  <li aria-hidden="true">
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </li>
                  <li
                    aria-current="page"
                    className="font-semibold text-[#1E40AF] dark:text-blue-300"
                  >
                    {post.category}
                  </li>
                </ol>
              </nav>

              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF] hover:text-[#2563EB] dark:text-blue-400 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                All Articles
              </Link>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full bg-[#1E40AF] px-3 py-1 text-xs font-semibold text-white">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <Globe className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                {post.language}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                {post.readTimeMinutes} min read
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                Published{" "}
                <time dateTime={post.publishedAt}>{post.publishedDate}</time>
              </span>
              {updatedLabel ? (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  · Updated{" "}
                  <time dateTime={post.updatedAt}>{updatedLabel}</time>
                </span>
              ) : null}
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-[1.15] tracking-tight text-slate-900 dark:text-white mb-4 text-balance">
              {post.title}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-3xl mb-6">
              {post.excerpt}
            </p>

            {/* Author + Share Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-blue-200/70 pt-5 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1E40AF] text-sm font-bold text-white">
                  {post.author.initials}
                </span>
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                    <span>{post.author.name}</span>
                    <BadgeCheck
                      className="h-4 w-4 text-[#2563EB]"
                      aria-label="Verified Plumber Guru author"
                    />
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {post.author.role} · {post.author.experience}
                  </p>
                </div>
              </div>

              <SharePostButton title={post.title} url={articleUrl} />
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {post.featuredImage ? (
          <div className="container-pg max-w-5xl pt-8 sm:pt-10">
            <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              <Image
                src={post.featuredImage.src}
                alt={post.featuredImage.alt}
                width={post.featuredImage.width}
                height={post.featuredImage.height}
                priority
                unoptimized={
                  post.featuredImage.src.startsWith("data:") ||
                  post.featuredImage.src.startsWith("http")
                }
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="aspect-[16/9] w-full object-cover"
              />
              {post.featuredImage.caption ? (
                <figcaption className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs sm:text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  {post.featuredImage.caption}
                </figcaption>
              ) : null}
            </figure>
          </div>
        ) : null}

        {/* Article Body + Sticky Sidebar */}
        <div className="container-pg max-w-5xl py-10 sm:py-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Main Reading Column */}
            <div className="lg:col-span-8 space-y-10 min-w-0">
              {/* Key Takeaways Box */}
              {post.keyTakeaways.length > 0 ? (
                <section
                  aria-labelledby="key-takeaways-heading"
                  className="rounded-2xl border border-blue-200 bg-[#EFF6FF] p-6 dark:border-blue-900/60 dark:bg-blue-950/30"
                >
                  <h2
                    id="key-takeaways-heading"
                    className="flex items-center gap-2 font-heading text-base font-bold text-[#1E3A8A] dark:text-blue-200 mb-3"
                  >
                    <ListChecks
                      className="h-5 w-5 text-[#2563EB]"
                      aria-hidden="true"
                    />
                    Key Takeaways
                  </h2>
                  <ul className="space-y-2.5">
                    {post.keyTakeaways.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Article Body (Rich HTML, Markdown, or Structured Sections) */}
              {useHtmlBody && preparedHtml ? (
                <div
                  className="pg-blog-html prose prose-slate max-w-none dark:prose-invert prose-headings:font-heading prose-headings:scroll-mt-24 prose-a:text-[#1E40AF] dark:prose-a:text-blue-400 prose-img:rounded-2xl prose-img:border prose-img:border-slate-200 dark:prose-img:border-slate-800"
                  dangerouslySetInnerHTML={{ __html: preparedHtml.html }}
                />
              ) : useMarkdownBody ? (
                <MarkdownContent content={post.content ?? ""} />
              ) : (
                <div className="space-y-10">
                  {post.sections.map((section) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-24 space-y-4"
                  >
                    <h2 className="font-heading text-2xl font-bold leading-snug text-slate-900 dark:text-white">
                      {section.heading}
                    </h2>

                    {section.paragraphs.map((paragraph, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-[15px] sm:text-base leading-[1.78] text-slate-700 dark:text-slate-300"
                      >
                        {paragraph}
                      </p>
                    ))}

                    {section.bullets && section.bullets.length > 0 ? (
                      <ul className="space-y-3 pl-1 pt-1">
                        {section.bullets.map((item, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-3 text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300"
                          >
                            <span
                              className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#2563EB]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {section.image ? (
                      <figure className="my-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                        <Image
                          src={section.image.src}
                          alt={section.image.alt}
                          width={section.image.width}
                          height={section.image.height}
                          sizes="(max-width: 1024px) 100vw, 680px"
                          className="aspect-[16/9] w-full object-cover"
                        />
                        {section.image.caption ? (
                          <figcaption className="border-t border-slate-200 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                            {section.image.caption}
                          </figcaption>
                        ) : null}
                      </figure>
                    ) : null}

                    {section.callout ? (
                      <div
                        className={`rounded-xl border p-5 ${
                          section.callout.type === "warning"
                            ? "border-amber-200 bg-amber-50/80 dark:border-amber-900/60 dark:bg-amber-950/30"
                            : section.callout.type === "checklist"
                              ? "border-blue-200 bg-[#EFF6FF] dark:border-blue-900/60 dark:bg-blue-950/30"
                              : "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30"
                        }`}
                      >
                        <p className="flex items-center gap-2 font-heading text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                          {section.callout.type === "warning" ? (
                            <AlertTriangle
                              className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0"
                              aria-hidden="true"
                            />
                          ) : section.callout.type === "checklist" ? (
                            <ClipboardCheck
                              className="h-4 w-4 text-[#2563EB] shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Lightbulb
                              className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          {section.callout.title}
                        </p>
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                          {section.callout.body}
                        </p>
                      </div>
                    ) : null}

                    {section.table ? (
                      <div className="overflow-x-auto scroll-touch rounded-xl border border-slate-200 dark:border-slate-800">
                        <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                          <caption className="sr-only">
                            {section.table.caption}
                          </caption>
                          <thead>
                            <tr className="border-b border-slate-200 bg-[#EFF6FF] text-xs font-bold uppercase tracking-wide text-[#1E3A8A] dark:border-slate-800 dark:bg-slate-900 dark:text-blue-300">
                              {section.table.headers.map((header) => (
                                <th key={header} className="px-4 py-3">
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950">
                            {section.table.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors"
                              >
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-4 py-3 align-top ${
                                      cIdx === 0
                                        ? "font-semibold text-slate-900 dark:text-white"
                                        : "text-slate-600 dark:text-slate-300"
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : null}
                  </section>
                ))}
                </div>
              )}

              {/* FAQ Section (matches FAQPage JSON-LD) */}
              {post.faqs.length > 0 ? (
                <section
                  id="frequently-asked-questions"
                  aria-labelledby="faq-heading"
                  className="scroll-mt-24 border-t border-slate-200 pt-10 dark:border-slate-800"
                >
                  <h2
                    id="faq-heading"
                    className="font-heading text-2xl font-bold text-slate-900 dark:text-white mb-5"
                  >
                    Frequently Asked Questions
                  </h2>
                  <div className="space-y-3">
                    {post.faqs.map((faq) => (
                      <details
                        key={faq.question}
                        className="group rounded-xl border border-slate-200 bg-[#F8FAFC] open:border-blue-300 open:bg-white transition-colors dark:border-slate-800 dark:bg-slate-900 dark:open:border-blue-800"
                      >
                        <summary className="flex list-none items-center justify-between gap-4 px-5 py-4 text-sm sm:text-base font-semibold text-slate-900 dark:text-white cursor-pointer [&::-webkit-details-marker]:hidden">
                          <span>{faq.question}</span>
                          <ChevronDown
                            className="h-4 w-4 shrink-0 text-[#2563EB] transition-transform duration-200 group-open:rotate-180"
                            aria-hidden="true"
                          />
                        </summary>
                        <div className="border-t border-slate-200/80 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                          {faq.answer}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Topic Tags */}
              {post.tags.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-6 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
                    <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                    Topics:
                  </span>
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-blue-200 bg-[#EFF6FF] px-3 py-1 text-xs font-medium text-[#1E40AF] dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}

              {/* Author Bio Box */}
              <section
                aria-label="About the author"
                className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#1E40AF] font-heading text-base font-bold text-white">
                    {post.author.initials}
                  </span>
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
                      Written &amp; Reviewed By
                    </p>
                    <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      {post.author.name}
                      <BadgeCheck
                        className="h-4 w-4 text-[#2563EB]"
                        aria-hidden="true"
                      />
                    </h3>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {post.author.role} · {post.author.city}
                    </p>
                    <p className="pt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {post.author.bio}
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* Sticky Sidebar */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="lg:sticky lg:top-24 space-y-6">
                {/* Table of Contents */}
                {tocItems.length > 0 ? (
                  <nav
                    aria-label="Table of contents"
                    className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <h2 className="font-heading text-xs font-bold uppercase tracking-wider text-[#1E40AF] dark:text-blue-400 mb-3">
                      On This Page
                    </h2>
                    <ul className="space-y-2 text-sm">
                      {tocItems.map((item) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="block rounded-lg px-2.5 py-1.5 text-slate-600 transition-colors hover:bg-blue-50 hover:text-[#1E40AF] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-300 cursor-pointer"
                          >
                            {item.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ) : null}

                {/* Plumber Guru Helpful Links Card */}
                <div className="rounded-2xl border border-blue-200 bg-[#EFF6FF] p-6 dark:border-blue-900/60 dark:bg-blue-950/30">
                  <h2 className="font-heading text-lg font-bold text-[#1E3A8A] dark:text-white mb-2">
                    Upgrade Your Plumbing Skills
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 mb-5">
                    Access free Hindi &amp; regional video lessons, GST invoice
                    tools, and verified certification on Plumber Guru.
                  </p>
                  <div className="flex flex-col gap-2.5">
                    <Link
                      href="/training"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
                    >
                      <GraduationCap className="h-4 w-4" aria-hidden="true" />
                      Watch Training Videos
                    </Link>
                    <Link
                      href="/tools"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#1E40AF] transition-colors hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-blue-300 cursor-pointer"
                    >
                      <Wrench className="h-4 w-4" aria-hidden="true" />
                      Free Plumber Tools
                    </Link>
                    <Link
                      href="/find-plumber"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-[#2563EB] hover:text-[#1E40AF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                    >
                      <MapPin className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                      Find a Certified Plumber
                    </Link>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      {relatedPosts.length > 0 ? (
        <section
          aria-labelledby="related-articles-heading"
          className="border-t border-slate-200 bg-[#F8FAFC] py-14 dark:border-slate-800 dark:bg-slate-900/50"
        >
          <div className="container-pg max-w-5xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-blue-400 mb-1">
                  Continue Reading
                </p>
                <h2
                  id="related-articles-heading"
                  className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white"
                >
                  More from Plumber Guru Blog
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E40AF] hover:text-[#2563EB] dark:text-blue-400 cursor-pointer"
              >
                View All Articles
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {relatedPosts.map((related) => (
                <BlogCard key={related.id} post={related} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
