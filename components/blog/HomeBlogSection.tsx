"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { getPublishedBlogPosts, type BlogArticle } from "@/lib/blog-posts";
import { BlogCard } from "@/components/blog/BlogCard";

export function HomeBlogSection() {
  const [posts, setPosts] = useState<BlogArticle[]>(() =>
    getPublishedBlogPosts().slice(0, 3)
  );

  useEffect(() => {
    let active = true;
    fetch("/api/blog?limit=3")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { posts?: BlogArticle[] } | null) => {
        if (active && data?.posts && data.posts.length > 0) {
          setPosts(data.posts.slice(0, 3));
        }
      })
      .catch(() => {
        // Keep static fallback posts
      });
    return () => {
      active = false;
    };
  }, []);

  if (posts.length === 0) return null;

  return (
    <section
      aria-labelledby="home-blog-heading"
      className="py-20 bg-[#F8FAFC] dark:bg-slate-900 border-t border-slate-200/70 dark:border-slate-800"
    >
      <div className="container-pg">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="inline-flex items-center gap-1.5 mb-3 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-blue-50 text-[#1E40AF] border border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Plumber Guru Blog
            </span>
            <h2
              id="home-blog-heading"
              className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-2"
            >
              Latest Plumbing{" "}
              <span className="text-gradient-blue text-gradient-blue-adaptive">
                Guides &amp; Tips
              </span>
            </h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-xl text-sm sm:text-base">
              Field-tested repair techniques, tool checklists, and success
              stories for India&apos;s plumbing community.
            </p>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-blue-200 bg-white text-sm font-semibold text-[#1E40AF] hover:border-[#2563EB] hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-300 transition-colors w-fit cursor-pointer"
          >
            Explore All Articles
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-2 ${
            posts.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"
          } gap-6`}
        >
          {posts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
