import { NextRequest, NextResponse } from "next/server";
import { recordAdminAction, requireAdminPermission } from "@/lib/admin-auth";
import { getDb } from "@/lib/mongodb";
import {
  EDITORIAL_AUTHORS,
  authorInitials,
  estimateReadTimeMinutes,
  type BlogAuthor,
  type BlogContentStatus,
  type BlogFaq,
  type BlogImage,
} from "@/lib/blog-posts";
import { analyzeBlogSeo, stripTagsToText } from "@/lib/blog-seo-analyzer";
import { sanitizeHtmlContent } from "@/lib/html-sanitizer";
import {
  BLOG_COLLECTION,
  ensureBlogSeeded,
  revalidateBlogCache,
  sanitizeSlug,
  serializeBlogDoc,
} from "@/lib/blog-store";
import type { AdminBlogListResponse } from "@/types/admin-api";

export const dynamic = "force-dynamic";

function formatPublishedLabel(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseStringArray(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input.map((v) => String(v ?? "").trim()).filter(Boolean);
  }
  if (typeof input === "string") {
    return input
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function parseFaqs(input: unknown): BlogFaq[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const obj = item as Record<string, unknown>;
      const question = typeof obj.question === "string" ? obj.question.trim() : "";
      const answer = typeof obj.answer === "string" ? obj.answer.trim() : "";
      if (!question || !answer) return null;
      return { question, answer };
    })
    .filter((f): f is BlogFaq => f !== null);
}

function parseAuthor(input: unknown, fallbackName?: string | null): BlogAuthor {
  const defaultAuthor = EDITORIAL_AUTHORS[0];
  if (!input || typeof input !== "object") {
    const name = fallbackName?.trim() || defaultAuthor.name;
    return {
      ...defaultAuthor,
      name,
      initials: authorInitials(name),
    };
  }
  const obj = input as Record<string, unknown>;
  const name =
    typeof obj.name === "string" && obj.name.trim()
      ? obj.name.trim()
      : fallbackName?.trim() || defaultAuthor.name;
  return {
    name,
    role:
      typeof obj.role === "string" && obj.role.trim()
        ? obj.role.trim()
        : defaultAuthor.role,
    bio:
      typeof obj.bio === "string" && obj.bio.trim()
        ? obj.bio.trim()
        : defaultAuthor.bio,
    initials:
      typeof obj.initials === "string" && obj.initials.trim()
        ? obj.initials.trim().slice(0, 3).toUpperCase()
        : authorInitials(name),
    city:
      typeof obj.city === "string" && obj.city.trim()
        ? obj.city.trim()
        : defaultAuthor.city,
    experience:
      typeof obj.experience === "string" && obj.experience.trim()
        ? obj.experience.trim()
        : defaultAuthor.experience,
  };
}

function parseFeaturedImage(input: unknown): BlogImage | null {
  if (!input || typeof input !== "object") return null;
  const obj = input as Record<string, unknown>;
  const src = typeof obj.src === "string" ? obj.src.trim() : "";
  if (!src) return null;
  return {
    src,
    alt: typeof obj.alt === "string" ? obj.alt.trim() : "",
    width: typeof obj.width === "number" && obj.width > 0 ? obj.width : 1344,
    height: typeof obj.height === "number" && obj.height > 0 ? obj.height : 756,
    caption:
      typeof obj.caption === "string" && obj.caption.trim()
        ? obj.caption.trim()
        : undefined,
  };
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminPermission("content.blog");
  if (auth.error) return auth.error;

  const { searchParams } = req.nextUrl;
  const search = (searchParams.get("search") || "").trim();
  const status = (searchParams.get("status") || "all").trim();
  const category = (searchParams.get("category") || "all").trim();
  const language = (searchParams.get("language") || "all").trim();
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, parseInt(searchParams.get("limit") || "50", 10) || 50)
  );

  try {
    const db = await getDb();
    await ensureBlogSeeded(db);
    const collection = db.collection(BLOG_COLLECTION);

    const baseFilter: Record<string, unknown> = { deleted: { $ne: true } };
    const filter: Record<string, unknown> = { ...baseFilter };

    if (
      status === "published" ||
      status === "draft" ||
      status === "scheduled" ||
      status === "pending_review"
    ) {
      filter.status = status;
    }
    if (category !== "all" && category) {
      filter.category = category;
    }
    if (language !== "all" && language) {
      filter.language = language;
    }
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { title: regex },
        { slug: regex },
        { focusKeyword: regex },
        { excerpt: regex },
        { tags: regex },
      ];
    }

    const skip = (page - 1) * limit;

    const [docs, totalCount, allDocsForStats] = await Promise.all([
      collection
        .find(filter)
        .sort({ updatedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      collection.countDocuments(filter),
      collection
        .find(baseFilter, { projection: { status: 1, views: 1 } })
        .toArray(),
    ]);

    const stats = allDocsForStats.reduce(
      (acc, doc) => {
        acc.total += 1;
        if (doc.status === "published") acc.published += 1;
        else if (doc.status === "scheduled") acc.scheduled += 1;
        else acc.drafts += 1;
        acc.totalViews += typeof doc.views === "number" ? doc.views : 0;
        return acc;
      },
      { total: 0, published: 0, drafts: 0, scheduled: 0, totalViews: 0 }
    );

    const body: AdminBlogListResponse = {
      posts: docs.map(serializeBlogDoc),
      stats,
      totalCount,
      totalPages: Math.max(1, Math.ceil(totalCount / limit)),
      page,
      limit,
    };

    return NextResponse.json(body);
  } catch (err) {
    console.error("[admin/blog GET]", err);
    return NextResponse.json(
      { error: "Failed to load blog posts" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminPermission("content.blog");
  if (auth.error) return auth.error;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const status: BlogContentStatus =
    body.status === "published" ||
    body.status === "draft" ||
    body.status === "scheduled" ||
    body.status === "pending_review"
      ? body.status
      : "draft";

  const category =
    typeof body.category === "string" && body.category.trim()
      ? body.category.trim()
      : "Tips";

  const rawSlug = typeof body.slug === "string" ? body.slug.trim() : "";
  let slug = sanitizeSlug(rawSlug, title);

  const rawContent = typeof body.content === "string" ? body.content.trim() : "";
  const content = sanitizeHtmlContent(rawContent);
  const excerptInput =
    typeof body.excerpt === "string" ? body.excerpt.trim() : "";
  const excerpt =
    excerptInput ||
    stripTagsToText(content)
      .replace(/[#*_`>\-|[\]()]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 220);

  const metaTitle =
    typeof body.metaTitle === "string" && body.metaTitle.trim()
      ? body.metaTitle.trim()
      : title.slice(0, 60);
  const metaDescription =
    typeof body.metaDescription === "string" && body.metaDescription.trim()
      ? body.metaDescription.trim()
      : excerpt.slice(0, 160);
  const focusKeyword =
    typeof body.focusKeyword === "string" ? body.focusKeyword.trim() : "";
  const secondaryKeywords = parseStringArray(body.secondaryKeywords);
  const canonicalUrl =
    typeof body.canonicalUrl === "string" ? body.canonicalUrl.trim() : "";
  const robots =
    typeof body.robots === "string" && body.robots.trim()
      ? body.robots.trim()
      : "index, follow";
  const tags = parseStringArray(body.tags);
  const keyTakeaways = parseStringArray(body.keyTakeaways);
  const faqs = parseFaqs(body.faqs);
  const featuredImage = parseFeaturedImage(body.featuredImage);
  const author = parseAuthor(body.author, auth.session?.user?.name);
  const language =
    typeof body.language === "string" && body.language.trim()
      ? body.language.trim()
      : "English";
  const featured = Boolean(body.featured);

  const customPubAtRaw =
    typeof body.publishedAt === "string" && body.publishedAt.trim()
      ? new Date(body.publishedAt)
      : null;
  const customPubAt =
    customPubAtRaw && !Number.isNaN(customPubAtRaw.getTime())
      ? customPubAtRaw
      : null;

  const scheduledAtRaw =
    typeof body.scheduledAt === "string" && body.scheduledAt.trim()
      ? new Date(body.scheduledAt)
      : null;
  const scheduledAt =
    scheduledAtRaw && !Number.isNaN(scheduledAtRaw.getTime())
      ? scheduledAtRaw
      : null;

  if (status === "scheduled" && !scheduledAt) {
    return NextResponse.json(
      { error: "A valid schedule date is required for scheduled posts" },
      { status: 400 }
    );
  }

  try {
    const db = await getDb();
    await ensureBlogSeeded(db);
    const collection = db.collection(BLOG_COLLECTION);

    // Ensure slug uniqueness among active posts
    const existing = await collection.findOne({
      slug,
      deleted: { $ne: true },
    });
    if (existing) {
      slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    }

    const now = new Date();
    const publishedAt =
      status === "published"
        ? customPubAt ?? now
        : status === "scheduled" && scheduledAt
          ? scheduledAt
          : customPubAt;
    const publishedDate =
      status === "published"
        ? formatPublishedLabel(publishedAt ?? now)
        : status === "scheduled" && scheduledAt
          ? formatPublishedLabel(scheduledAt)
          : "—";

    const analysis = analyzeBlogSeo({
      title,
      seoTitle: metaTitle,
      slug,
      focusKeyword,
      metaDescription,
      summary: excerpt,
      contentHtml: content,
      canonicalUrl,
      robots,
      publishedAt: (publishedAt ?? now).toISOString().slice(0, 10),
      author: author.name,
      category,
      tags: tags.join(", "),
      image: featuredImage?.src || "",
      imageAlt: featuredImage?.alt || "",
    });

    const plainForReadTime = [
      title,
      excerpt,
      stripTagsToText(content),
      ...keyTakeaways,
      ...faqs.map((f) => `${f.question} ${f.answer}`),
    ].join(" ");
    const readTimeMinutes = estimateReadTimeMinutes(plainForReadTime);

    const doc = {
      title,
      slug,
      excerpt,
      content,
      language,
      status,
      featured,
      views: 0,
      publishedDate,
      publishedAt,
      scheduledAt: status === "scheduled" ? scheduledAt : null,
      readTimeMinutes,
      category,
      tags,
      author,
      featuredImage,
      metaTitle,
      metaDescription,
      focusKeyword,
      secondaryKeywords,
      canonicalUrl,
      robots,
      seoScore:
        typeof body.seoScore === "number" ? body.seoScore : analysis.seoScore,
      readabilityScore:
        typeof body.readabilityScore === "number"
          ? body.readabilityScore
          : analysis.readabilityScore,
      keyTakeaways,
      sections: [],
      faqs,
      hasFeaturedImage: Boolean(featuredImage?.src),
      hasImageAlt: Boolean(featuredImage?.alt),
      createdAt: now,
      updatedAt: now,
      createdBy: auth.session?.user?.name || auth.session?.user?.email || "Admin",
      deleted: false,
    };

    const result = await collection.insertOne(doc);
    const inserted = await collection.findOne({ _id: result.insertedId });

    if (auth.session) {
      await recordAdminAction(
        auth.session,
        "blog.create",
        `Created ${status} blog post "${title}" (/${slug})`
      ).catch(() => {});
    }

    revalidateBlogCache(slug);

    return NextResponse.json(serializeBlogDoc(inserted!), { status: 201 });
  } catch (err) {
    console.error("[admin/blog POST]", err);
    return NextResponse.json(
      { error: "Failed to create blog post" },
      { status: 500 }
    );
  }
}
