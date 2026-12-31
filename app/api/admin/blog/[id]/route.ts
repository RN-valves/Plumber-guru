import { NextRequest, NextResponse } from "next/server";
import { recordAdminAction, requireAdminPermission } from "@/lib/admin-auth";
import { getDb } from "@/lib/mongodb";
import {
  EDITORIAL_AUTHORS,
  authorInitials,
  estimateReadTimeMinutes,
  sectionsToHtml,
  type BlogAuthor,
  type BlogContentStatus,
  type BlogFaq,
  type BlogImage,
} from "@/lib/blog-posts";
import { stripTagsToText } from "@/lib/blog-seo-analyzer";
import { sanitizeHtmlContent } from "@/lib/html-sanitizer";
import {
  BLOG_COLLECTION,
  buildBlogLookupFilter,
  ensureBlogSeeded,
  revalidateBlogCache,
  sanitizeSlug,
  serializeBlogDoc,
} from "@/lib/blog-store";

export const dynamic = "force-dynamic";

type RouteContext = { params: { id: string } };

function formatPublishedLabel(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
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

function parseAuthor(input: unknown): BlogAuthor {
  const defaultAuthor = EDITORIAL_AUTHORS[0];
  if (!input || typeof input !== "object") return defaultAuthor;
  const obj = input as Record<string, unknown>;
  const name =
    typeof obj.name === "string" && obj.name.trim()
      ? obj.name.trim()
      : defaultAuthor.name;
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

export async function GET(_req: NextRequest, { params }: RouteContext) {
  const auth = await requireAdminPermission("content.blog");
  if (auth.error) return auth.error;

  try {
    const db = await getDb();
    await ensureBlogSeeded(db);

    const doc = await db
      .collection(BLOG_COLLECTION)
      .findOne(buildBlogLookupFilter(params.id));

    if (!doc) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }

    const serialized = serializeBlogDoc(doc);
    // If legacy seeded post has structured sections but no HTML yet, populate rich HTML for the visual editor
    if (!serialized.content && serialized.sections.length > 0) {
      serialized.content = sectionsToHtml(serialized.sections);
    }

    return NextResponse.json(serialized);
  } catch (err) {
    console.error("[admin/blog/[id] GET]", err);
    return NextResponse.json(
      { error: "Failed to load blog post" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const auth = await requireAdminPermission("content.blog");
  if (auth.error) return auth.error;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  try {
    const db = await getDb();
    await ensureBlogSeeded(db);
    const collection = db.collection(BLOG_COLLECTION);

    const existing = await collection.findOne(buildBlogLookupFilter(params.id));
    if (!existing) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }

    const now = new Date();
    const updates: Record<string, unknown> = {
      updatedAt: now,
      updatedBy: auth.session?.user?.name || auth.session?.user?.email || "Admin",
    };

    if (typeof body.title === "string") {
      const title = body.title.trim();
      if (!title) {
        return NextResponse.json({ error: "Title cannot be empty" }, { status: 400 });
      }
      updates.title = title;
    }

    const previousSlug = typeof existing.slug === "string" ? existing.slug : "";
    let nextSlug = previousSlug;
    if (typeof body.slug === "string") {
      nextSlug = sanitizeSlug(
        body.slug,
        (updates.title as string) || (existing.title as string) || "post"
      );
      if (nextSlug !== previousSlug) {
        const conflict = await collection.findOne({
          slug: nextSlug,
          _id: { $ne: existing._id },
          deleted: { $ne: true },
        });
        if (conflict) {
          return NextResponse.json(
            { error: "Another blog post already uses this slug" },
            { status: 409 }
          );
        }
        updates.slug = nextSlug;
      }
    }

    if (typeof body.excerpt === "string") {
      updates.excerpt = body.excerpt.trim();
    }

    if (typeof body.content === "string") {
      updates.content = sanitizeHtmlContent(body.content.trim());
      // When edited in the Blog SEO Studio, render from rich HTML/content going forward
      updates.sections = [];
    }

    if (typeof body.language === "string" && body.language.trim()) {
      updates.language = body.language.trim();
    }

    if (typeof body.category === "string" && body.category.trim()) {
      updates.category = body.category.trim();
    }

    if (typeof body.featured === "boolean") {
      updates.featured = body.featured;
    }

    if (typeof body.metaTitle === "string") {
      updates.metaTitle = body.metaTitle.trim();
    }

    if (typeof body.metaDescription === "string") {
      updates.metaDescription = body.metaDescription.trim();
    }

    if (typeof body.focusKeyword === "string") {
      updates.focusKeyword = body.focusKeyword.trim();
    }

    if (typeof body.canonicalUrl === "string") {
      updates.canonicalUrl = body.canonicalUrl.trim();
    }

    if (typeof body.robots === "string" && body.robots.trim()) {
      updates.robots = body.robots.trim();
    }

    if (typeof body.seoScore === "number") {
      updates.seoScore = body.seoScore;
    }

    if (typeof body.readabilityScore === "number") {
      updates.readabilityScore = body.readabilityScore;
    }

    if ("secondaryKeywords" in body) {
      updates.secondaryKeywords = parseStringArray(body.secondaryKeywords);
    }

    if ("tags" in body) {
      updates.tags = parseStringArray(body.tags);
    }

    if ("keyTakeaways" in body) {
      updates.keyTakeaways = parseStringArray(body.keyTakeaways);
    }

    if ("faqs" in body) {
      updates.faqs = parseFaqs(body.faqs);
    }

    if ("author" in body) {
      updates.author = parseAuthor(body.author);
    }

    if ("featuredImage" in body) {
      const img = parseFeaturedImage(body.featuredImage);
      updates.featuredImage = img;
      updates.hasFeaturedImage = Boolean(img?.src);
      updates.hasImageAlt = Boolean(img?.alt);
    }

    const customPubAtRaw =
      typeof body.publishedAt === "string" && body.publishedAt.trim()
        ? new Date(body.publishedAt)
        : null;
    const customPubAt =
      customPubAtRaw && !Number.isNaN(customPubAtRaw.getTime())
        ? customPubAtRaw
        : null;

    if (
      body.status === "published" ||
      body.status === "draft" ||
      body.status === "scheduled" ||
      body.status === "pending_review"
    ) {
      const nextStatus: BlogContentStatus = body.status;
      updates.status = nextStatus;

      if (nextStatus === "published") {
        const pubDate =
          customPubAt ??
          (existing.publishedAt
            ? new Date(existing.publishedAt as Date | string)
            : now);
        updates.publishedAt = pubDate;
        updates.publishedDate = formatPublishedLabel(pubDate);
        updates.scheduledAt = null;
      } else if (nextStatus === "scheduled") {
        const schedRaw =
          typeof body.scheduledAt === "string" && body.scheduledAt.trim()
            ? new Date(body.scheduledAt)
            : existing.scheduledAt
              ? new Date(existing.scheduledAt as Date | string)
              : null;
        if (!schedRaw || Number.isNaN(schedRaw.getTime())) {
          return NextResponse.json(
            { error: "A valid schedule date is required" },
            { status: 400 }
          );
        }
        updates.scheduledAt = schedRaw;
        updates.publishedAt = schedRaw;
        updates.publishedDate = formatPublishedLabel(schedRaw);
      } else {
        updates.scheduledAt = null;
        if (customPubAt) {
          updates.publishedAt = customPubAt;
          updates.publishedDate = formatPublishedLabel(customPubAt);
        }
      }
    } else if (customPubAt) {
      updates.publishedAt = customPubAt;
      updates.publishedDate = formatPublishedLabel(customPubAt);
    }

    // Recompute read time if content/title/excerpt/faqs changed
    if (
      "content" in updates ||
      "title" in updates ||
      "excerpt" in updates ||
      "keyTakeaways" in updates ||
      "faqs" in updates
    ) {
      const combined = [
        (updates.title as string) ?? (existing.title as string) ?? "",
        (updates.excerpt as string) ?? (existing.excerpt as string) ?? "",
        stripTagsToText(
          (updates.content as string) ?? (existing.content as string) ?? ""
        ),
        ...((updates.keyTakeaways as string[]) ??
          (existing.keyTakeaways as string[]) ??
          []),
        ...(((updates.faqs as BlogFaq[]) ?? (existing.faqs as BlogFaq[]) ?? []).map(
          (f) => `${f.question} ${f.answer}`
        )),
      ].join(" ");
      updates.readTimeMinutes = estimateReadTimeMinutes(combined);
    }

    await collection.updateOne({ _id: existing._id }, { $set: updates });
    const updated = await collection.findOne({ _id: existing._id });

    if (auth.session) {
      await recordAdminAction(
        auth.session,
        "blog.update",
        `Updated blog post "${(updated?.title as string) || existing.title}" (/${nextSlug})`
      ).catch(() => {});
    }

    revalidateBlogCache(nextSlug, previousSlug);

    return NextResponse.json(serializeBlogDoc(updated!));
  } catch (err) {
    console.error("[admin/blog/[id] PATCH]", err);
    return NextResponse.json(
      { error: "Failed to update blog post" },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  const auth = await requireAdminPermission("content.blog");
  if (auth.error) return auth.error;

  try {
    const db = await getDb();
    await ensureBlogSeeded(db);
    const collection = db.collection(BLOG_COLLECTION);

    const existing = await collection.findOne(buildBlogLookupFilter(params.id));
    if (!existing) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }

    const now = new Date();
    await collection.updateOne(
      { _id: existing._id },
      { $set: { deleted: true, deletedAt: now, updatedAt: now } }
    );

    if (auth.session) {
      await recordAdminAction(
        auth.session,
        "blog.delete",
        `Deleted blog post "${(existing.title as string) || existing.slug}"`
      ).catch(() => {});
    }

    revalidateBlogCache(existing.slug as string);

    return NextResponse.json({ ok: true, deleted: true });
  } catch (err) {
    console.error("[admin/blog/[id] DELETE]", err);
    return NextResponse.json(
      { error: "Failed to delete blog post" },
      { status: 500 }
    );
  }
}
