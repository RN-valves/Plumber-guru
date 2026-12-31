"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit2,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { analyzeBlogSeo } from "@/lib/blog-seo-analyzer";
import {
  BLOG_LANGUAGES,
  sectionsToHtml,
  type BlogArticle,
  type BlogContentStatus,
} from "@/lib/blog-posts";
import type { AdminBlogListResponse } from "@/types/admin-api";

function scoreColor(score: number): string {
  if (score >= 75) return "#16A34A";
  if (score >= 50) return "#D97706";
  return "#DC2626";
}

function statusMeta(status: BlogContentStatus): {
  label: string;
  className: string;
} {
  if (status === "published") {
    return {
      label: "Published",
      className:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300",
    };
  }
  if (status === "pending_review") {
    return {
      label: "Pending Review",
      className:
        "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
    };
  }
  if (status === "scheduled") {
    return {
      label: "Scheduled",
      className:
        "bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300",
    };
  }
  return {
    label: "Draft",
    className:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  };
}

export default function AdminBlogStudioPage() {
  const router = useRouter();

  const [blogs, setBlogs] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [languageFilter, setLanguageFilter] = useState("All");
  const [page, setPage] = useState(1);
  const perPage = 12;

  const [deleteTarget, setDeleteTarget] = useState<BlogArticle | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/blog?limit=100", {
        cache: "no-store",
      });
      const data = (await res.json()) as AdminBlogListResponse & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to load blog articles");
      }
      setBlogs(data.posts || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load blog articles"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(
        `/api/admin/blog/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || "Failed to delete blog article.");
      }
      setNotice(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await fetchBlogs();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete blog article."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Compute live SEO & Readability scores for every blog row (including legacy seeded ones)
  const enrichedBlogs = useMemo(() => {
    return blogs.map((b) => {
      if (
        typeof b.seoScore === "number" &&
        b.seoScore > 0 &&
        typeof b.readabilityScore === "number"
      ) {
        return {
          ...b,
          computedSeo: b.seoScore,
          computedRead: b.readabilityScore,
        };
      }
      const htmlForAnalysis =
        b.content?.trim() || sectionsToHtml(b.sections || []);
      const res = analyzeBlogSeo({
        title: b.title || "",
        seoTitle: b.metaTitle || "",
        slug: b.slug || "",
        focusKeyword: b.focusKeyword || "",
        metaDescription: b.metaDescription || "",
        summary: b.excerpt || "",
        contentHtml: htmlForAnalysis,
        canonicalUrl: b.canonicalUrl || "",
        robots: b.robots || "index, follow",
        publishedAt: b.publishedAt ? String(b.publishedAt).slice(0, 10) : "",
        author: b.author?.name || "",
        category: b.category || "",
        tags: Array.isArray(b.tags) ? b.tags.join(", ") : "",
        image: b.featuredImage?.src || "",
        imageAlt: b.featuredImage?.alt || "",
      });
      return {
        ...b,
        computedSeo: res.seoScore,
        computedRead: res.readabilityScore,
      };
    });
  }, [blogs]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const b of blogs) {
      if (b.category) set.add(b.category);
    }
    return Array.from(set).sort();
  }, [blogs]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedBlogs.filter((b) => {
      const matchQ =
        !q ||
        b.title?.toLowerCase().includes(q) ||
        b.slug?.toLowerCase().includes(q) ||
        b.category?.toLowerCase().includes(q) ||
        b.focusKeyword?.toLowerCase().includes(q) ||
        b.author?.name?.toLowerCase().includes(q);
      const matchCat =
        categoryFilter === "All" || (b.category || "") === categoryFilter;
      const matchStatus =
        statusFilter === "All" || b.status === statusFilter;
      const matchLang =
        languageFilter === "All" || (b.language || "English") === languageFilter;
      return matchQ && matchCat && matchStatus && matchLang;
    });
  }, [enrichedBlogs, searchQuery, categoryFilter, statusFilter, languageFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * perPage,
    safePage * perPage
  );

  const publishedCount = blogs.filter((b) => b.status === "published").length;
  const draftCount = blogs.length - publishedCount;
  const avgSeo =
    enrichedBlogs.length > 0
      ? Math.round(
          enrichedBlogs.reduce((sum, b) => sum + (b.computedSeo || 0), 0) /
            enrichedBlogs.length
        )
      : 0;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Blogs & SEO Content Studio"
        description="Create, optimize, and publish SEO-ready plumbing articles with live Yoast-grade scoring & schema."
      >
        <Button
          variant="outline"
          className="gap-1.5"
          render={
            <Link href="/blog" target="_blank" rel="noopener noreferrer" />
          }
        >
          <ExternalLink className="size-4" />
          View Public Blog
        </Button>
        <Button className="gap-1.5" render={<Link href="/admin/blog/new" />}>
          <Plus className="size-4" />
          Create New Article
        </Button>
      </AdminPageHeader>

      {/* Top KPI Strip (Matching RN-Faucets Studio) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Blog Articles",
            value: String(blogs.length),
            sub: `${categories.length} Categories`,
            icon: FileText,
            color: "#2563EB",
          },
          {
            label: "Published Live",
            value: String(publishedCount),
            sub: "Indexed on plumber-guru.com/blog",
            icon: CheckCircle2,
            color: "#16A34A",
          },
          {
            label: "Drafts & Review",
            value: String(draftCount),
            sub: "Unpublished works in progress",
            icon: Clock,
            color: "#D97706",
          },
          {
            label: "Average SEO Score",
            value: `${avgSeo}/100`,
            sub:
              avgSeo >= 75
                ? "Strong search health"
                : "Open articles to boost SEO",
            icon: Sparkles,
            color: scoreColor(avgSeo),
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center gap-3.5 rounded-xl border border-border bg-card p-4 shadow-xs"
            >
              <div
                className="flex size-11 shrink-0 items-center justify-center rounded-xl"
                style={{
                  background: `${stat.color}18`,
                  color: stat.color,
                }}
              >
                <Icon className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-muted-foreground">
                  {stat.label}
                </p>
                <p className="text-2xl font-extrabold leading-tight text-foreground">
                  {stat.value}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {stat.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          <AlertCircle className="size-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <Button size="xs" variant="outline" onClick={fetchBlogs}>
            Retry
          </Button>
        </div>
      ) : null}

      {notice ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span className="flex-1">{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss"
            className="rounded p-0.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      {/* Filter Bar */}
      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search articles by title, slug, focus keyword, category, or author..."
              className="pl-9"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="All">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="pending_review">Pending Review</option>
            <option value="scheduled">Scheduled</option>
          </select>

          <select
            value={languageFilter}
            onChange={(e) => {
              setLanguageFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by language"
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="All">All Languages</option>
            {BLOG_LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          <Button
            variant="outline"
            size="icon"
            onClick={fetchBlogs}
            disabled={loading}
            title="Refresh blogs"
            aria-label="Refresh blogs"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
          </Button>
        </CardContent>
      </Card>

      {/* Articles Table */}
      <Card>
        <CardContent className="p-0">
          {loading && blogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <Loader2 className="size-6 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Loading blog articles…
              </p>
            </div>
          ) : paginated.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <BookOpen className="size-10 text-muted-foreground/50" />
              <div>
                <p className="font-semibold text-foreground">
                  No blog articles found
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try clearing your filters or create a new SEO-optimized
                  article.
                </p>
              </div>
              <Button render={<Link href="/admin/blog/new" />} className="gap-1.5">
                <Plus className="size-4" />
                Create New Article
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[290px]">Article</TableHead>
                    <TableHead>Category &amp; Author</TableHead>
                    <TableHead>SEO &amp; Readability</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.map((b) => {
                    const sCol = scoreColor(b.computedSeo);
                    const rCol = scoreColor(b.computedRead);
                    const st = statusMeta(b.status);
                    return (
                      <TableRow key={b.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                              {b.featuredImage?.src ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={b.featuredImage.src}
                                  alt={b.featuredImage.alt || b.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <BookOpen className="size-4 text-muted-foreground" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/admin/blog/${encodeURIComponent(b.id)}/edit`}
                                className="line-clamp-2 font-bold text-foreground hover:text-primary"
                              >
                                {b.title}
                              </Link>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <span className="font-mono text-[11px] text-muted-foreground">
                                  /blog/{b.slug}
                                </span>
                                {b.focusKeyword ? (
                                  <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[10.5px] font-bold text-blue-600 dark:text-blue-400">
                                    KW: {b.focusKeyword}
                                  </span>
                                ) : null}
                                {b.featured ? (
                                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                    Featured
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="text-xs font-bold text-foreground">
                            {b.category || "Tips"}
                          </div>
                          <div className="mt-0.5 text-[11.5px] text-muted-foreground">
                            {b.author?.name || "Plumber Guru"} ·{" "}
                            {b.publishedDate} · {b.language}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              title="Live SEO Score"
                              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold"
                              style={{
                                background: `${sCol}18`,
                                color: sCol,
                                border: `1px solid ${sCol}40`,
                              }}
                            >
                              <span
                                className="size-1.5 rounded-full"
                                style={{ background: sCol }}
                              />
                              SEO {b.computedSeo}
                            </span>
                            <span
                              title="Live Readability Score"
                              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold"
                              style={{
                                background: `${rCol}18`,
                                color: rCol,
                                border: `1px solid ${rCol}40`,
                              }}
                            >
                              <span
                                className="size-1.5 rounded-full"
                                style={{ background: rCol }}
                              />
                              Read {b.computedRead}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge variant="secondary" className={st.className}>
                            {st.label}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={`/blog/${encodeURIComponent(b.slug)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="View Live Article"
                              className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                            >
                              <ExternalLink className="size-3.5" />
                            </a>
                            <Button
                              variant="secondary"
                              size="sm"
                              className="gap-1.5"
                              onClick={() =>
                                router.push(
                                  `/admin/blog/${encodeURIComponent(b.id)}/edit`
                                )
                              }
                            >
                              <Edit2 className="size-3.5" />
                              Edit SEO
                            </Button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(b)}
                              title="Delete blog article"
                              aria-label="Delete blog article"
                              className="inline-flex size-8 items-center justify-center rounded-md border border-red-500/30 bg-red-500/10 text-red-600 transition-colors hover:bg-red-500/20"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
          <span>
            Showing {(safePage - 1) * perPage + 1}–
            {Math.min(safePage * perPage, filtered.length)} of {filtered.length}{" "}
            articles
          </span>
          <div className="inline-flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="size-4" /> Prev
            </Button>
            <span className="font-semibold text-foreground">
              Page {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Blog Article?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                &ldquo;{deleteTarget?.title}&rdquo;
              </span>
              ? This will remove it from the Blog Studio and public website.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={confirmDelete}
              className="gap-1.5"
            >
              {deleting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              Delete Article
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
