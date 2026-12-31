import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  MapPin,
  Wrench,
} from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { BlogListingClient } from "@/components/blog/BlogListingClient";
import { getPublishedBlogPostsFromDb } from "@/lib/blog-store";
import { blogCollectionJsonLd } from "@/lib/seo-article";
import { getSeoContext } from "@/lib/site-settings";

export const revalidate = 60;

export default async function BlogIndexPage() {
  const [ctx, posts] = await Promise.all([
    getSeoContext(),
    getPublishedBlogPostsFromDb(),
  ]);

  const collectionSchema = blogCollectionJsonLd(
    posts.map((post) => ({
      title: post.title,
      slug: post.slug,
      description: post.metaDescription,
      datePublished: post.publishedAt,
      image: post.featuredImage?.src,
    })),
    ctx.siteUrl,
    ctx.siteName
  );

  return (
    <div className="bg-[#F8FAFC] dark:bg-slate-950">
      <JsonLd data={collectionSchema} />

      {/* Editorial Hero Header */}
      <section className="border-b border-blue-100 bg-[#EFF6FF] py-12 sm:py-16 dark:border-slate-800 dark:bg-slate-900">
        <div className="container-pg">
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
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
              <li
                aria-current="page"
                className="font-semibold text-[#1E40AF] dark:text-blue-300"
              >
                Blog
              </li>
            </ol>
          </nav>

          <div className="max-w-3xl">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#1E40AF] dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Plumber Guru Knowledge Hub
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
              Plumbing Guides, Repair Tips &amp;{" "}
              <span className="text-gradient-blue text-gradient-blue-adaptive">
                Field Stories
              </span>
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Practical, field-tested advice built for Indian plumbers and
              homeowners—covering CPVC &amp; GI leak repairs, modern bathroom
              fittings, GST invoicing, and real career growth stories.
            </p>

            <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-4 w-4 text-[#2563EB]"
                  aria-hidden="true"
                />
                Verified by Master Plumbers
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-4 w-4 text-[#2563EB]"
                  aria-hidden="true"
                />
                Indian Pipe Standards (CPVC, UPVC, GI, PPR)
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-4 w-4 text-[#2563EB]"
                  aria-hidden="true"
                />
                English &amp; Hindi Insights
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Listing Content */}
      <section className="py-12 sm:py-16">
        <div className="container-pg">
          <BlogListingClient posts={posts} />
        </div>
      </section>

      {/* Platform Resources CTA Band */}
      <section className="border-t border-blue-900/40 bg-[#0B1730] py-16 text-white">
        <div className="container-pg">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-300 mb-3">
                Go Beyond Reading
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-3">
                Ready to Put These Skills to Work?
              </h2>
              <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
                Watch step-by-step video lessons in 6 Indian languages, create
                free GST estimates, or connect with verified plumbers in your
                city.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap lg:justify-end gap-3 lg:col-span-5">
              <Link
                href="/training"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                Free Training Videos
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-blue-400 hover:text-white cursor-pointer"
              >
                <Wrench className="h-4 w-4 text-blue-400" aria-hidden="true" />
                Plumber Tools
              </Link>
              <Link
                href="/find-plumber"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-blue-400 hover:text-white cursor-pointer"
              >
                <MapPin className="h-4 w-4 text-blue-400" aria-hidden="true" />
                Find Plumber
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
