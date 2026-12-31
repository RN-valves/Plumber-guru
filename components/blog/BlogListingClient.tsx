"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clock,
  Globe,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { BlogArticle } from "@/lib/blog-posts";
import { BlogCard } from "@/components/blog/BlogCard";

type BlogListingClientProps = {
  posts: BlogArticle[];
};

export function BlogListingClient({ posts }: BlogListingClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category)));
    return ["All", ...unique];
  }, [posts]);

  const featuredPost = useMemo(
    () => posts.find((p) => p.featured) ?? posts[0],
    [posts]
  );

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" || post.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q)) ||
        post.focusKeyword.toLowerCase().includes(q)
      );
    });
  }, [posts, selectedCategory, query]);

  const isFiltering = selectedCategory !== "All" || query.trim().length > 0;
  const gridPosts = isFiltering
    ? filteredPosts
    : filteredPosts.filter((p) => p.id !== featuredPost?.id);

  return (
    <div className="space-y-12">
      {/* Featured Flagship Article Spotlight */}
      {!isFiltering && featuredPost ? (
        <section aria-labelledby="featured-guide-heading">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <h2
              id="featured-guide-heading"
              className="text-xs font-bold uppercase tracking-wider text-[#1E40AF] dark:text-blue-400"
            >
              Featured Field Guide
            </h2>
          </div>

          <article className="overflow-hidden rounded-2xl border border-blue-200/80 bg-white shadow-sm transition-colors duration-200 hover:border-[#2563EB] dark:border-slate-800 dark:bg-slate-900">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="relative block aspect-[16/9] lg:aspect-auto lg:col-span-6 overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
              >
                {featuredPost.featuredImage ? (
                  <Image
                    src={featuredPost.featuredImage.src}
                    alt={featuredPost.featuredImage.alt}
                    width={featuredPost.featuredImage.width}
                    height={featuredPost.featuredImage.height}
                    priority
                    unoptimized={
                      featuredPost.featuredImage.src.startsWith("data:") ||
                      featuredPost.featuredImage.src.startsWith("http")
                    }
                    sizes="(max-width: 1024px) 100vw, 600px"
                    className="h-full w-full object-cover"
                  />
                ) : null}
                <span className="absolute left-4 top-4 inline-flex items-center rounded-full bg-[#1E40AF] px-3 py-1 text-xs font-semibold text-white">
                  {featuredPost.category}
                </span>
              </Link>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                <div>
                  <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                      <time dateTime={featuredPost.publishedAt}>
                        {featuredPost.publishedDate}
                      </time>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                      {featuredPost.readTimeMinutes} min read
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {featuredPost.language}
                    </span>
                  </div>

                  <h3 className="font-heading text-2xl sm:text-3xl font-bold leading-tight text-slate-900 dark:text-white mb-3">
                    <Link
                      href={`/blog/${featuredPost.slug}`}
                      className="hover:text-[#1E40AF] dark:hover:text-blue-400 transition-colors cursor-pointer"
                    >
                      {featuredPost.title}
                    </Link>
                  </h3>

                  <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 mb-5">
                    {featuredPost.excerpt}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {featuredPost.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-[#EFF6FF] px-2.5 py-1 text-xs font-medium text-[#1E40AF] dark:bg-blue-950/60 dark:text-blue-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E40AF] text-xs font-bold text-white">
                      {featuredPost.author.initials}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {featuredPost.author.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {featuredPost.author.role}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    Read Full Guide
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        </section>
      ) : null}

      {/* Filter & Search Bar */}
      <section aria-label="Filter blog articles" className="space-y-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 md:flex-row md:items-center md:justify-between dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Blog categories">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#1E40AF] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#1E40AF] dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pipe fixes, tips, stories..."
              aria-label="Search blog articles"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-9 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E40AF] focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Articles Grid */}
        {gridPosts.length > 0 ? (
          <div>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-slate-900 dark:text-white">
                {isFiltering ? "Matching Articles" : "More Plumbing Articles & Stories"}
              </h2>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Showing {gridPosts.length}{" "}
                {gridPosts.length === 1 ? "article" : "articles"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {gridPosts.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="font-heading text-lg font-semibold text-slate-900 dark:text-white">
              No articles matched your filter
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Try clearing your search term or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setQuery("");
              }}
              className="mt-5 inline-flex items-center rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
            >
              Show All Articles
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
