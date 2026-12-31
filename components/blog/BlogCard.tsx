import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, ChevronRight, Globe } from "lucide-react";
import type { BlogArticle } from "@/lib/blog-posts";

type BlogCardProps = {
  post: BlogArticle;
};

export function BlogCard({ post }: BlogCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors duration-200 hover:border-[#2563EB] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600 h-full">
      <Link
        href={`/blog/${post.slug}`}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
      >
        {post.featuredImage ? (
          <Image
            src={post.featuredImage.src}
            alt={post.featuredImage.alt}
            width={post.featuredImage.width}
            height={post.featuredImage.height}
            unoptimized={
              post.featuredImage.src.startsWith("data:") ||
              post.featuredImage.src.startsWith("http")
            }
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
            className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-95"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#EFF6FF] dark:bg-slate-800">
            <span className="text-sm font-semibold text-[#1E40AF] dark:text-blue-300">
              Plumber Guru Guide
            </span>
          </div>
        )}
        <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#1E40AF] border border-blue-100 shadow-sm dark:bg-slate-950/90 dark:text-blue-300 dark:border-slate-700">
          {post.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <time dateTime={post.publishedAt}>{post.publishedDate}</time>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            {post.readTimeMinutes} min read
          </span>
          <span className="inline-flex items-center gap-1">
            <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {post.language}
          </span>
        </div>

        <h3 className="font-heading text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#1E40AF] dark:text-white dark:group-hover:text-blue-400 mb-2.5">
          <Link href={`/blog/${post.slug}`} className="cursor-pointer">
            {post.title}
          </Link>
        </h3>

        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3 flex-1">
          {post.excerpt}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E40AF] text-xs font-bold text-white">
              {post.author.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                {post.author.name}
              </p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {post.author.city}
              </p>
            </div>
          </div>

          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1E40AF] dark:text-blue-400 dark:hover:text-blue-300 transition-colors cursor-pointer"
          >
            Read Guide
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
