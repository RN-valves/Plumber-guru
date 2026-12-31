"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  BLOG_CATEGORIES,
  BLOG_GALLERY_IMAGES,
  BLOG_LANGUAGES,
  EDITORIAL_AUTHORS,
  authorInitials,
  computeBlogSeoHealth,
  estimateReadTimeMinutes,
  slugifyBlog,
  type BlogArticle,
  type BlogAuthor,
  type BlogCategory,
  type BlogContentStatus,
  type BlogFaq,
  type BlogSeoStatus,
} from "@/lib/blog-posts";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

type BlogEditorFormProps = {
  mode: "create" | "edit";
  initialPost?: BlogArticle;
};

function toDateTimeLocalValue(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const maxWidth = 1280;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function SeoStatusDot({ status }: { status: BlogSeoStatus }) {
  return (
    <span
      className={cn(
        "mt-1 size-2.5 shrink-0 rounded-full",
        status === "good" && "bg-emerald-500",
        status === "warning" && "bg-amber-500",
        status === "poor" && "bg-red-500"
      )}
    />
  );
}

export function BlogEditorForm({ mode, initialPost }: BlogEditorFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [slug, setSlug] = useState(initialPost?.slug ?? "");
  const [slugManual, setSlugManual] = useState(mode === "edit");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt ?? "");
  const [language, setLanguage] = useState(initialPost?.language ?? "English");
  const [category, setCategory] = useState<BlogCategory>(
    initialPost?.category ?? "Tips"
  );
  const [featured, setFeatured] = useState(Boolean(initialPost?.featured));
  const [content, setContent] = useState(
    initialPost?.content ||
      "## Introduction\n\nWrite practical, field-tested advice for Indian plumbers and homeowners here.\n\n## Step-by-Step Guide\n\n- Step 1: Isolate the main supply valve.\n- Step 2: Inspect the joint and fittings carefully.\n\n> **Pro Tip:** Always pressure-test the line before finishing the job."
  );

  const [metaTitle, setMetaTitle] = useState(initialPost?.metaTitle ?? "");
  const [metaTitleManual, setMetaTitleManual] = useState(
    Boolean(initialPost?.metaTitle)
  );
  const [metaDescription, setMetaDescription] = useState(
    initialPost?.metaDescription ?? ""
  );
  const [metaDescManual, setMetaDescManual] = useState(
    Boolean(initialPost?.metaDescription)
  );
  const [focusKeyword, setFocusKeyword] = useState(
    initialPost?.focusKeyword ?? ""
  );
  const [secondaryKeywordsText, setSecondaryKeywordsText] = useState(
    (initialPost?.secondaryKeywords ?? []).join(", ")
  );
  const [tagsText, setTagsText] = useState((initialPost?.tags ?? []).join(", "));

  const [imageSrc, setImageSrc] = useState(
    initialPost?.featuredImage?.src ?? ""
  );
  const [imageAlt, setImageAlt] = useState(
    initialPost?.featuredImage?.alt ?? ""
  );
  const [imageCaption, setImageCaption] = useState(
    initialPost?.featuredImage?.caption ?? ""
  );
  const [uploadingImage, setUploadingImage] = useState(false);

  const [keyTakeaways, setKeyTakeaways] = useState<string[]>(
    initialPost?.keyTakeaways?.length ? initialPost.keyTakeaways : [""]
  );
  const [faqs, setFaqs] = useState<BlogFaq[]>(
    initialPost?.faqs?.length ? initialPost.faqs : []
  );

  const [author, setAuthor] = useState<BlogAuthor>(
    initialPost?.author ?? EDITORIAL_AUTHORS[0]
  );

  const [scheduleDate, setScheduleDate] = useState(
    toDateTimeLocalValue(initialPost?.scheduledAt)
  );
  const [currentStatus, setCurrentStatus] = useState<BlogContentStatus>(
    initialPost?.status ?? "draft"
  );

  const [savingAction, setSavingAction] = useState<BlogContentStatus | null>(
    null
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!slugManual && title) {
      setSlug(slugifyBlog(title));
    }
  }, [title, slugManual]);

  useEffect(() => {
    if (!metaTitleManual && title) {
      setMetaTitle(title.slice(0, 60));
    }
  }, [title, metaTitleManual]);

  useEffect(() => {
    if (!metaDescManual && excerpt) {
      setMetaDescription(excerpt.slice(0, 160));
    }
  }, [excerpt, metaDescManual]);

  const wordCount = useMemo(() => {
    const clean = content
      .replace(/[#*_`>\-|[\]()]/g, " ")
      .trim();
    if (!clean) return 0;
    return clean.split(/\s+/).filter(Boolean).length;
  }, [content]);

  const readTime = useMemo(
    () => estimateReadTimeMinutes(`${title} ${excerpt} ${content}`),
    [title, excerpt, content]
  );

  const parsedTags = useMemo(
    () =>
      tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [tagsText]
  );

  const seo = useMemo(
    () =>
      computeBlogSeoHealth({
        title,
        excerpt,
        metaTitle,
        metaDescription,
        focusKeyword,
        content,
        imageAlt,
        hasFeaturedImage: Boolean(imageSrc.trim()),
      }),
    [
      title,
      excerpt,
      metaTitle,
      metaDescription,
      focusKeyword,
      content,
      imageAlt,
      imageSrc,
    ]
  );

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose a valid image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image file must be under 5 MB.");
      return;
    }

    setError("");
    setUploadingImage(true);
    try {
      const dataUrl = await compressImageFile(file);
      setImageSrc(dataUrl);
      if (!imageAlt.trim() && title.trim()) {
        setImageAlt(title.trim());
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not process the selected image."
      );
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  function updateTakeaway(index: number, value: string) {
    setKeyTakeaways((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function addTakeaway() {
    setKeyTakeaways((prev) => [...prev, ""]);
  }

  function removeTakeaway(index: number) {
    setKeyTakeaways((prev) => prev.filter((_, i) => i !== index));
  }

  function addFaq() {
    setFaqs((prev) => [...prev, { question: "", answer: "" }]);
  }

  function updateFaq(index: number, field: "question" | "answer", value: string) {
    setFaqs((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  function removeFaq(index: number) {
    setFaqs((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(targetStatus: BlogContentStatus) {
    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Please enter a blog post title.");
      return;
    }

    if (targetStatus === "scheduled" && !scheduleDate) {
      setError("Please choose a schedule date and time before scheduling.");
      return;
    }

    setSavingAction(targetStatus);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || slugifyBlog(title),
        excerpt: excerpt.trim(),
        content,
        language,
        category,
        status: targetStatus,
        featured,
        scheduledAt:
          targetStatus === "scheduled" && scheduleDate
            ? new Date(scheduleDate).toISOString()
            : null,
        metaTitle: metaTitle.trim() || title.trim().slice(0, 60),
        metaDescription: metaDescription.trim() || excerpt.trim().slice(0, 160),
        focusKeyword: focusKeyword.trim(),
        secondaryKeywords: secondaryKeywordsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        tags: parsedTags,
        keyTakeaways: keyTakeaways.map((k) => k.trim()).filter(Boolean),
        faqs: faqs
          .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
          .filter((f) => f.question && f.answer),
        author: {
          ...author,
          initials: authorInitials(author.name),
        },
        featuredImage: imageSrc.trim()
          ? {
              src: imageSrc.trim(),
              alt: imageAlt.trim() || title.trim(),
              width: 1344,
              height: 756,
              caption: imageCaption.trim() || undefined,
            }
          : null,
      };

      const url =
        mode === "edit" && initialPost
          ? `/api/admin/blog/${initialPost.id}`
          : "/api/admin/blog";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to save blog post");
      }

      setCurrentStatus(data.status);
      setSlug(data.slug);

      const actionLabel =
        targetStatus === "published"
          ? "published"
          : targetStatus === "scheduled"
            ? "scheduled"
            : "saved as draft";

      if (mode === "create") {
        setSuccess(`Blog post ${actionLabel} successfully! Redirecting…`);
        router.push(`/admin/blog/${data.id}/edit?saved=${targetStatus}`);
        router.refresh();
      } else {
        setSuccess(`Blog post ${actionLabel} and synced with live site.`);
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save blog post"
      );
    } finally {
      setSavingAction(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 gap-1.5"
          render={<Link href="/admin/blog" />}
        >
          <ArrowLeft className="size-4" />
          Back to Blog Panel
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="secondary"
            className={cn(
              "capitalize",
              currentStatus === "published" &&
                "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
              currentStatus === "draft" &&
                "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
              currentStatus === "scheduled" &&
                "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
            )}
          >
            Status: {currentStatus}
          </Badge>
          {mode === "edit" && currentStatus === "published" && slug ? (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              render={
                <Link
                  href={`/blog/${slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <ExternalLink className="size-3.5" />
              View Live Post
            </Button>
          ) : null}
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {mode === "create" ? "Create New Blog Post" : "Edit Blog Post"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Write in Markdown, configure SEO metadata &amp; FAQs, and publish straight
          to the Plumber Guru Blog.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p className="flex-1">{error}</p>
          <button
            type="button"
            onClick={() => setError("")}
            className="rounded p-0.5 hover:bg-red-100 dark:hover:bg-red-900/40"
            aria-label="Dismiss error"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      {success ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <p className="flex-1">{success}</p>
          <button
            type="button"
            onClick={() => setSuccess("")}
            className="rounded p-0.5 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
            aria-label="Dismiss message"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Article Content</CardTitle>
              <CardDescription>
                Use ## headings in Markdown to automatically generate the article
                Table of Contents.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="blog-title">Post Title *</Label>
                <Input
                  id="blog-title"
                  placeholder="e.g. Complete Guide to CPVC Solvent Cement Joint Curing"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="blog-slug">URL Slug</Label>
                  <button
                    type="button"
                    onClick={() => {
                      setSlugManual(false);
                      setSlug(slugifyBlog(title));
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <RefreshCw className="size-3" />
                    Regenerate from title
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="shrink-0 rounded-md border bg-muted px-2.5 py-1.5 text-xs text-muted-foreground">
                    /blog/
                  </span>
                  <Input
                    id="blog-slug"
                    placeholder="your-article-slug"
                    value={slug}
                    onChange={(e) => {
                      setSlugManual(true);
                      setSlug(e.target.value);
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="blog-excerpt">Short Excerpt / Summary</Label>
                  <span className="text-xs text-muted-foreground">
                    {excerpt.length} chars
                  </span>
                </div>
                <Textarea
                  id="blog-excerpt"
                  rows={3}
                  placeholder="2–3 sentence summary displayed on the blog listing card and article intro."
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label>Markdown Content</Label>
                  <span className="text-xs text-muted-foreground">
                    {wordCount.toLocaleString("en-IN")} words · ~{readTime} min
                    read
                  </span>
                </div>
                <div
                  data-color-mode="light"
                  className="overflow-hidden rounded-lg border"
                >
                  <MDEditor
                    value={content}
                    onChange={(v) => setContent(v ?? "")}
                    height={420}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Extras: Key Takeaways, FAQs, Tags & Author */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Article Extras &amp; Rich Snippets
              </CardTitle>
              <CardDescription>
                Add key takeaways, SEO FAQ schema items, tags, and author details.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="takeaways">
                <TabsList className="mb-4">
                  <TabsTrigger value="takeaways">
                    Key Takeaways ({keyTakeaways.filter((k) => k.trim()).length})
                  </TabsTrigger>
                  <TabsTrigger value="faqs">FAQs ({faqs.length})</TabsTrigger>
                  <TabsTrigger value="author">Tags &amp; Author</TabsTrigger>
                </TabsList>

                <TabsContent value="takeaways" className="space-y-3">
                  <p className="text-xs text-muted-foreground">
                    Shown inside the highlighted blue Key Takeaways box at the top
                    of the article.
                  </p>
                  {keyTakeaways.map((point, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Input
                        placeholder={`Takeaway #${idx + 1}`}
                        value={point}
                        onChange={(e) => updateTakeaway(idx, e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Remove takeaway"
                        onClick={() => removeTakeaway(idx)}
                      >
                        <Trash2 className="size-4 text-muted-foreground" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    onClick={addTakeaway}
                  >
                    <Plus className="size-3.5" />
                    Add Takeaway
                  </Button>
                </TabsContent>

                <TabsContent value="faqs" className="space-y-4">
                  <p className="text-xs text-muted-foreground">
                    Each FAQ renders as an accordion on the post page and outputs
                    Google FAQPage JSON-LD structured data.
                  </p>
                  {faqs.length === 0 ? (
                    <p className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
                      No FAQs added yet.
                    </p>
                  ) : null}
                  {faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="space-y-2.5 rounded-xl border bg-muted/20 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-muted-foreground">
                          FAQ #{idx + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          className="text-destructive"
                          onClick={() => removeFaq(idx)}
                        >
                          <Trash2 className="size-3.5" />
                          Remove
                        </Button>
                      </div>
                      <Input
                        placeholder="Question (e.g. How long should CPVC cement cure?)"
                        value={faq.question}
                        onChange={(e) => updateFaq(idx, "question", e.target.value)}
                      />
                      <Textarea
                        rows={2}
                        placeholder="Clear, concise answer..."
                        value={faq.answer}
                        onChange={(e) => updateFaq(idx, "answer", e.target.value)}
                      />
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    onClick={addFaq}
                  >
                    <Plus className="size-3.5" />
                    Add FAQ Item
                  </Button>
                </TabsContent>

                <TabsContent value="author" className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="blog-tags">Topic Tags (comma-separated)</Label>
                    <Input
                      id="blog-tags"
                      placeholder="CPVC Repair, Bathroom Plumbing, GST Invoice"
                      value={tagsText}
                      onChange={(e) => setTagsText(e.target.value)}
                    />
                    {parsedTags.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {parsedTags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="space-y-3 border-t pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Label>Author Profile</Label>
                      <div className="flex flex-wrap gap-1.5">
                        {EDITORIAL_AUTHORS.map((preset) => (
                          <Button
                            key={preset.name}
                            type="button"
                            variant={
                              author.name === preset.name ? "default" : "outline"
                            }
                            size="xs"
                            onClick={() => setAuthor(preset)}
                          >
                            {preset.name}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="author-name" className="text-xs">
                          Name
                        </Label>
                        <Input
                          id="author-name"
                          value={author.name}
                          onChange={(e) =>
                            setAuthor((a) => ({
                              ...a,
                              name: e.target.value,
                              initials: authorInitials(e.target.value),
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="author-role" className="text-xs">
                          Role
                        </Label>
                        <Input
                          id="author-role"
                          value={author.role}
                          onChange={(e) =>
                            setAuthor((a) => ({ ...a, role: e.target.value }))
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="author-city" className="text-xs">
                          City
                        </Label>
                        <Input
                          id="author-city"
                          value={author.city}
                          onChange={(e) =>
                            setAuthor((a) => ({ ...a, city: e.target.value }))
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="author-exp" className="text-xs">
                          Experience
                        </Label>
                        <Input
                          id="author-exp"
                          value={author.experience}
                          onChange={(e) =>
                            setAuthor((a) => ({
                              ...a,
                              experience: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="author-bio" className="text-xs">
                        Author Bio
                      </Label>
                      <Textarea
                        id="author-bio"
                        rows={2}
                        value={author.bio}
                        onChange={(e) =>
                          setAuthor((a) => ({ ...a, bio: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* SEO & SERP Preview Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                SEO Metadata &amp; Google Preview
              </CardTitle>
              <CardDescription>
                Customize how this post appears in Google Search and social shares.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Live SERP Preview */}
              <div className="rounded-xl border bg-slate-50/80 p-4 dark:bg-slate-900/50">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Search Engine Preview
                </p>
                <p className="truncate text-xs text-emerald-700 dark:text-emerald-400">
                  https://plumber-guru.com/blog/{slug || "your-post-slug"}
                </p>
                <p className="mt-0.5 line-clamp-1 text-base font-semibold text-blue-700 dark:text-blue-400">
                  {metaTitle || title || "Your Blog Post Meta Title | Plumber Guru"}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {metaDescription ||
                    excerpt ||
                    "Write a compelling 130–160 character meta description to boost organic search click-through rates."}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="meta-title">Meta Title</Label>
                  <span
                    className={cn(
                      "text-xs",
                      metaTitle.length >= 45 && metaTitle.length <= 65
                        ? "text-emerald-600"
                        : "text-muted-foreground"
                    )}
                  >
                    {metaTitle.length} / 60 chars
                  </span>
                </div>
                <Input
                  id="meta-title"
                  placeholder="SEO title shown in Google results"
                  value={metaTitle}
                  onChange={(e) => {
                    setMetaTitleManual(true);
                    setMetaTitle(e.target.value);
                  }}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="meta-desc">Meta Description</Label>
                  <span
                    className={cn(
                      "text-xs",
                      metaDescription.length >= 130 &&
                        metaDescription.length <= 165
                        ? "text-emerald-600"
                        : "text-muted-foreground"
                    )}
                  >
                    {metaDescription.length} / 160 chars
                  </span>
                </div>
                <Textarea
                  id="meta-desc"
                  rows={3}
                  placeholder="Concise summary with your focus keyword (130–160 characters ideal)"
                  value={metaDescription}
                  onChange={(e) => {
                    setMetaDescManual(true);
                    setMetaDescription(e.target.value);
                  }}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="focus-keyword">Focus Keyword</Label>
                  <Input
                    id="focus-keyword"
                    placeholder="e.g. cpvc pipe leak fix"
                    value={focusKeyword}
                    onChange={(e) => setFocusKeyword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondary-keywords">
                    Secondary Keywords (comma-separated)
                  </Label>
                  <Input
                    id="secondary-keywords"
                    placeholder="plumber tips India, concealed leak repair"
                    value={secondaryKeywordsText}
                    onChange={(e) => setSecondaryKeywordsText(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <aside className="space-y-6">
          {/* Publish Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Publish &amp; Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={category}
                  onValueChange={(v) => v && setCategory(v as BlogCategory)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOG_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Language</Label>
                <Select
                  value={language}
                  onValueChange={(v) => v && setLanguage(v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOG_LANGUAGES.map((lang) => (
                      <SelectItem key={lang} value={lang}>
                        {lang}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-3 py-2.5">
                <div className="pr-3">
                  <p className="flex items-center gap-1.5 text-sm font-medium">
                    <Sparkles className="size-3.5 text-primary" />
                    Featured Spotlight
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Pin as flagship guide at top of /blog
                  </p>
                </div>
                <Switch
                  checked={featured}
                  onCheckedChange={(checked) => setFeatured(Boolean(checked))}
                  aria-label="Mark as featured post"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="schedule-date">Schedule Date (optional)</Label>
                <Input
                  id="schedule-date"
                  type="datetime-local"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                />
              </div>

              <div className="space-y-2 pt-2">
                <Button
                  type="button"
                  className="w-full gap-2"
                  disabled={savingAction !== null}
                  onClick={() => handleSubmit("published")}
                >
                  {savingAction === "published" ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  {mode === "edit" && currentStatus === "published"
                    ? "Update Live Post"
                    : "Publish Now"}
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  className="w-full gap-2"
                  disabled={savingAction !== null}
                  onClick={() => handleSubmit("draft")}
                >
                  {savingAction === "draft" ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  Save as Draft
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full gap-2"
                  disabled={savingAction !== null || !scheduleDate}
                  onClick={() => handleSubmit("scheduled")}
                >
                  {savingAction === "scheduled" ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CalendarClock className="size-4" />
                  )}
                  Schedule Post
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Featured Image */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ImageIcon className="size-4 text-primary" />
                Featured Image
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {imageSrc ? (
                <div className="relative overflow-hidden rounded-xl border bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageSrc}
                    alt={imageAlt || "Featured image preview"}
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-xs"
                    className="absolute right-2 top-2 shadow"
                    onClick={() => setImageSrc("")}
                    aria-label="Remove featured image"
                  >
                    <X className="size-3.5" />
                  </Button>
                </div>
              ) : (
                <div className="flex aspect-[16/9] flex-col items-center justify-center rounded-xl border border-dashed bg-muted/30 p-4 text-center">
                  <Upload className="mb-2 size-6 text-muted-foreground" />
                  <p className="text-xs font-medium text-muted-foreground">
                    Upload an image or paste a URL below
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="featured-upload" className="text-xs">
                  Upload image (auto-optimized, max 5MB)
                </Label>
                <Input
                  id="featured-upload"
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={handleImageUpload}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="image-url" className="text-xs">
                  Or Image URL / Path
                </Label>
                <Input
                  id="image-url"
                  placeholder="/blog/pipe-leak-fixes-hero.jpg or https://..."
                  value={imageSrc.startsWith("data:") ? "" : imageSrc}
                  onChange={(e) => setImageSrc(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  Quick Library Presets
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {BLOG_GALLERY_IMAGES.map((preset) => (
                    <button
                      key={preset.src}
                      type="button"
                      onClick={() => {
                        setImageSrc(preset.src);
                        if (!imageAlt.trim()) setImageAlt(preset.alt);
                      }}
                      className={cn(
                        "overflow-hidden rounded-lg border text-left transition-all hover:border-primary",
                        imageSrc === preset.src && "ring-2 ring-primary"
                      )}
                      title={preset.label}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preset.src}
                        alt={preset.label}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="image-alt" className="text-xs">
                  Image Alt Text (SEO)
                </Label>
                <Input
                  id="image-alt"
                  placeholder="Describe the image for search & accessibility"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="image-caption" className="text-xs">
                  Caption (optional)
                </Label>
                <Input
                  id="image-caption"
                  placeholder="Short caption under the featured image"
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* SEO Health Score */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                <span>SEO Health Score</span>
                <Badge
                  variant="secondary"
                  className={cn(
                    seo.score === "good" && "bg-emerald-100 text-emerald-800",
                    seo.score === "warning" && "bg-amber-100 text-amber-800",
                    seo.score === "poor" && "bg-red-100 text-red-800"
                  )}
                >
                  {seo.percentage}% ·{" "}
                  {seo.score === "good"
                    ? "Good"
                    : seo.score === "warning"
                      ? "Needs Work"
                      : "Poor"}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    seo.score === "good" && "bg-emerald-500",
                    seo.score === "warning" && "bg-amber-500",
                    seo.score === "poor" && "bg-red-500"
                  )}
                  style={{ width: `${seo.percentage}%` }}
                />
              </div>

              <ul className="space-y-2.5">
                {seo.checks.map((check) => (
                  <li
                    key={check.label}
                    className="flex items-start gap-2.5 text-xs"
                  >
                    <SeoStatusDot status={check.status} />
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">
                        {check.label}
                      </p>
                      <p className="text-muted-foreground">{check.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
