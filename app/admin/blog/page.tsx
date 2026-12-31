"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Loader2,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminStatCard } from "@/components/admin/AdminStatCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  BLOG_CATEGORIES,
  BLOG_LANGUAGES,
  computeBlogSeoHealth,
  getArticlePlainText,
  type BlogArticle,
  type BlogContentStatus,
} from "@/lib/blog-posts";
import type { AdminBlogListResponse, AdminBlogStats } from "@/types/admin-api";

const STATUS_STYLES: Record<BlogContentStatus, string> = {
  published:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300",
  draft: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  scheduled:
    "bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300",
};

const STATUS_TABS: { value: "all" | BlogContentStatus; label: string }[] = [
  { value: "all", label: "All Posts" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "scheduled", label: "Scheduled" },
];

function computePostSeo(post: BlogArticle) {
  return computeBlogSeoHealth({
    title: post.title,
    excerpt: post.excerpt,
    metaTitle: post.metaTitle,
    metaDescription: post.metaDescription,
    focusKeyword: post.focusKeyword,
    content: getArticlePlainText(post),
    imageAlt: post.featuredImage?.alt ?? "",
    hasFeaturedImage: post.hasFeaturedImage,
  });
}

export default function AdminBlogPanelPage() {
  const [posts, setPosts] = useState<BlogArticle[]>([]);
  const [stats, setStats] = useState<AdminBlogStats>({
    total: 0,
    published: 0,
    drafts: 0,
    scheduled: 0,
    totalViews: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BlogContentStatus>(
    "all"
  );
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");

  const [deleteTarget, setDeleteTarget] = useState<BlogArticle | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (categoryFilter !== "all") params.set("category", categoryFilter);
      if (languageFilter !== "all") params.set("language", languageFilter);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/admin/blog?${params.toString()}`);
      const data = (await res.json()) as AdminBlogListResponse & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to load blog posts");
      }

      setPosts(data.posts ?? []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load blog posts"
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, languageFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPosts();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadPosts]);

  async function toggleStatus(post: BlogArticle) {
    const nextStatus: BlogContentStatus =
      post.status === "published" ? "draft" : "published";
    setBusyId(post.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/blog/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status");
      setNotice(
        nextStatus === "published"
          ? `"${post.title}" is now live on /blog/${data.slug}`
          : `"${post.title}" moved to drafts.`
      );
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update post");
    } finally {
      setBusyId(null);
    }
  }

  async function toggleFeatured(post: BlogArticle) {
    setBusyId(post.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/blog/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: !post.featured }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update featured flag");
      setNotice(
        !post.featured
          ? `"${post.title}" marked as Featured Spotlight.`
          : `"${post.title}" removed from Featured Spotlight.`
      );
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update post");
    } finally {
      setBusyId(null);
    }
  }

  async function duplicatePost(post: BlogArticle) {
    setBusyId(post.id);
    setError("");
    setNotice("");
    try {
      const detailRes = await fetch(`/api/admin/blog/${post.id}`);
      const detail = (await detailRes.json()) as BlogArticle & {
        error?: string;
      };
      if (!detailRes.ok) {
        throw new Error(detail.error || "Could not duplicate post");
      }

      const createRes = await fetch("/api/admin/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${detail.title} (Copy)`,
          slug: `${detail.slug}-copy`,
          excerpt: detail.excerpt,
          content: detail.content ?? "",
          language: detail.language,
          category: detail.category,
          status: "draft",
          featured: false,
          metaTitle: detail.metaTitle,
          metaDescription: detail.metaDescription,
          focusKeyword: detail.focusKeyword,
          secondaryKeywords: detail.secondaryKeywords,
          tags: detail.tags,
          keyTakeaways: detail.keyTakeaways,
          faqs: detail.faqs,
          author: detail.author,
          featuredImage: detail.featuredImage ?? null,
        }),
      });
      const created = await createRes.json();
      if (!createRes.ok) {
        throw new Error(created.error || "Failed to duplicate post");
      }
      setNotice(`Created draft copy "${created.title}".`);
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to duplicate post");
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/blog/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete post");
      setNotice(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete post");
    } finally {
      setDeleting(false);
    }
  }

  const hasActiveFilters =
    statusFilter !== "all" ||
    categoryFilter !== "all" ||
    languageFilter !== "all" ||
    search.trim().length > 0;

  const statusCounts = useMemo(
    () => ({
      all: stats.total,
      published: stats.published,
      draft: stats.drafts,
      scheduled: stats.scheduled,
    }),
    [stats]
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Blog & SEO Panel"
        description="Write, optimize, schedule, and publish articles directly to Plumber Guru Blog."
      >
        <Button
          variant="outline"
          className="gap-1.5"
          render={<Link href="/blog" target="_blank" rel="noopener noreferrer" />}
        >
          <ExternalLink className="size-4" />
          View Public Blog
        </Button>
        <Button className="gap-1.5" render={<Link href="/admin/blog/new" />}>
          <Plus className="size-4" />
          New Post
        </Button>
      </AdminPageHeader>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total Posts"
          value={stats.total}
          icon={BookOpen}
          accent="blue"
        />
        <AdminStatCard
          label="Published Live"
          value={stats.published}
          icon={CheckCircle2}
          accent="green"
        />
        <AdminStatCard
          label="Drafts & Scheduled"
          value={stats.drafts + stats.scheduled}
          icon={FileText}
          accent="orange"
        />
        <AdminStatCard
          label="Total Article Views"
          value={stats.totalViews}
          icon={Eye}
          accent="purple"
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          <AlertCircle className="size-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <Button size="xs" variant="outline" onClick={loadPosts}>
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
            aria-label="Dismiss notification"
            className="rounded p-0.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      {/* Filter & Search Toolbar */}
      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setStatusFilter(tab.value)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                      active
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {tab.label}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px]",
                        active
                          ? "bg-white/20 text-white"
                          : "bg-background text-muted-foreground"
                      )}
                    >
                      {statusCounts[tab.value]}
                    </span>
                  </button>
                );
              })}
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5"
              onClick={loadPosts}
              disabled={loading}
            >
              <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
              Refresh
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by title, slug, keyword, or tag..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="md:col-span-3">
              <Select
                value={categoryFilter}
                onValueChange={(v) => v && setCategoryFilter(v)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {BLOG_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-3">
              <Select
                value={languageFilter}
                onValueChange={(v) => v && setLanguageFilter(v)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Languages</SelectItem>
                  {BLOG_LANGUAGES.map((lang) => (
                    <SelectItem key={lang} value={lang}>
                      {lang}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Posts Table */}
      <Card>
        <CardContent className="p-0">
          {loading && posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <Loader2 className="size-6 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Loading blog posts from database…
              </p>
            </div>
          ) : posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <BookOpen className="size-10 text-muted-foreground/50" />
              <div>
                <p className="font-semibold text-foreground">
                  {hasActiveFilters
                    ? "No blog posts match your filters"
                    : "No blog posts yet"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {hasActiveFilters
                    ? "Try clearing your search term or switching filters."
                    : "Create your first SEO-optimized plumbing guide to grow organic traffic."}
                </p>
              </div>
              {hasActiveFilters ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setCategoryFilter("all");
                    setLanguageFilter("all");
                  }}
                >
                  Clear Filters
                </Button>
              ) : (
                <Button render={<Link href="/admin/blog/new" />} className="gap-1.5">
                  <Plus className="size-4" />
                  Create First Post
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">SEO</TableHead>
                    <TableHead className="min-w-[260px]">Article</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Published</TableHead>
                    <TableHead className="w-14 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts.map((post) => {
                    const seo = computePostSeo(post);
                    const isBusy = busyId === post.id;
                    return (
                      <TableRow key={post.id} className={cn(isBusy && "opacity-60")}>
                        <TableCell>
                          <div
                            className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium"
                            title={`SEO Score: ${seo.percentage}% (${seo.score})`}
                          >
                            <span
                              className={cn(
                                "size-2 rounded-full",
                                seo.score === "good" && "bg-emerald-500",
                                seo.score === "warning" && "bg-amber-500",
                                seo.score === "poor" && "bg-red-500"
                              )}
                            />
                            <span>{seo.percentage}%</span>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-start gap-3">
                            {post.featuredImage?.src ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={post.featuredImage.src}
                                alt={post.featuredImage.alt || post.title}
                                className="hidden h-11 w-16 shrink-0 rounded-lg border object-cover sm:block"
                              />
                            ) : (
                              <div className="hidden h-11 w-16 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground sm:flex">
                                <FileText className="size-4" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <Link
                                href={`/admin/blog/${post.id}/edit`}
                                className="line-clamp-2 max-w-[320px] font-semibold text-foreground hover:text-primary"
                              >
                                {post.title}
                              </Link>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <Badge variant="outline" className="text-[10px]">
                                  {post.category}
                                </Badge>
                                {post.featured ? (
                                  <Badge className="gap-1 bg-blue-600 text-[10px] text-white">
                                    <Sparkles className="size-2.5" />
                                    Featured
                                  </Badge>
                                ) : null}
                                <span className="truncate text-[11px] text-muted-foreground">
                                  /blog/{post.slug}
                                </span>
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="text-sm">{post.language}</TableCell>

                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={STATUS_STYLES[post.status]}
                          >
                            {post.status.charAt(0).toUpperCase() +
                              post.status.slice(1)}
                          </Badge>
                        </TableCell>

                        <TableCell>
                          <div className="text-sm font-medium">
                            {post.views.toLocaleString("en-IN")}
                          </div>
                          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Clock className="size-3" />
                            {post.readTimeMinutes}m read
                          </div>
                        </TableCell>

                        <TableCell className="text-sm text-muted-foreground">
                          {post.publishedDate}
                        </TableCell>

                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label="Post actions"
                                  disabled={isBusy}
                                />
                              }
                            >
                              {isBusy ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : (
                                <MoreHorizontal className="size-4" />
                              )}
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Link
                                  href={`/admin/blog/${post.id}/edit`}
                                  className="flex w-full items-center gap-2"
                                >
                                  <Edit3 className="size-3.5" />
                                  Edit Post
                                </Link>
                              </DropdownMenuItem>

                              {post.status === "published" ? (
                                <DropdownMenuItem>
                                  <Link
                                    href={`/blog/${post.slug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex w-full items-center gap-2"
                                  >
                                    <ExternalLink className="size-3.5" />
                                    View Live Post
                                  </Link>
                                </DropdownMenuItem>
                              ) : null}

                              <DropdownMenuItem
                                onClick={() => toggleStatus(post)}
                              >
                                <Send className="size-3.5" />
                                {post.status === "published"
                                  ? "Unpublish (Move to Draft)"
                                  : "Publish Now"}
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                onClick={() => toggleFeatured(post)}
                              >
                                <Sparkles className="size-3.5" />
                                {post.featured
                                  ? "Remove Featured"
                                  : "Set as Featured"}
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                onClick={() => duplicatePost(post)}
                              >
                                <Copy className="size-3.5" />
                                Duplicate as Draft
                              </DropdownMenuItem>

                              <DropdownMenuSeparator />

                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => setDeleteTarget(post)}
                              >
                                <Trash2 className="size-3.5" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Blog Post?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                &ldquo;{deleteTarget?.title}&rdquo;
              </span>
              ? It will be removed from the admin panel and public blog.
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
              Delete Post
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
