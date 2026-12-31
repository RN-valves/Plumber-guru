import { revalidatePath } from "next/cache";
import { ObjectId, type Db, type Document } from "mongodb";
import { getDb } from "@/lib/mongodb";
import {
  BLOG_ARTICLES,
  EDITORIAL_AUTHORS,
  authorInitials,
  estimateReadTimeMinutes,
  getArticlePlainText,
  getBlogPostBySlug,
  getPublishedBlogPosts,
  getRelatedBlogPosts,
  slugifyBlog,
  type BlogArticle,
  type BlogAuthor,
  type BlogCategory,
  type BlogContentStatus,
  type BlogFaq,
  type BlogImage,
  type BlogSection,
} from "@/lib/blog-posts";

export const BLOG_COLLECTION = "blog_posts";

let seedPromise: Promise<void> | null = null;

function formatPublishedLabel(dateInput?: Date | string | null): string {
  if (!dateInput) return "—";
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function normalizeCategory(value: unknown): BlogCategory {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }
  return "Tips";
}

function normalizeStatus(value: unknown): BlogContentStatus {
  if (
    value === "published" ||
    value === "draft" ||
    value === "scheduled" ||
    value === "pending_review"
  ) {
    return value;
  }
  return "draft";
}

function normalizeAuthor(raw: unknown): BlogAuthor {
  const fallback = EDITORIAL_AUTHORS[0];
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Record<string, unknown>;
  const name =
    typeof obj.name === "string" && obj.name.trim()
      ? obj.name.trim()
      : fallback.name;
  return {
    name,
    role:
      typeof obj.role === "string" && obj.role.trim()
        ? obj.role.trim()
        : fallback.role,
    bio:
      typeof obj.bio === "string" && obj.bio.trim()
        ? obj.bio.trim()
        : fallback.bio,
    initials:
      typeof obj.initials === "string" && obj.initials.trim()
        ? obj.initials.trim().slice(0, 3).toUpperCase()
        : authorInitials(name),
    city:
      typeof obj.city === "string" && obj.city.trim()
        ? obj.city.trim()
        : fallback.city,
    experience:
      typeof obj.experience === "string" && obj.experience.trim()
        ? obj.experience.trim()
        : fallback.experience,
  };
}

function normalizeFeaturedImage(raw: unknown): BlogImage | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  const src = typeof obj.src === "string" ? obj.src.trim() : "";
  if (!src) return undefined;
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

export function serializeBlogDoc(doc: Document): BlogArticle {
  const featuredImage = normalizeFeaturedImage(doc.featuredImage);
  const sections = Array.isArray(doc.sections)
    ? (doc.sections as BlogSection[])
    : [];
  const faqs = Array.isArray(doc.faqs)
    ? (doc.faqs as BlogFaq[]).filter(
        (f) => f && typeof f.question === "string" && f.question.trim()
      )
    : [];
  const keyTakeaways = Array.isArray(doc.keyTakeaways)
    ? (doc.keyTakeaways as unknown[])
        .map((v) => String(v ?? "").trim())
        .filter(Boolean)
    : [];
  const tags = Array.isArray(doc.tags)
    ? (doc.tags as unknown[])
        .map((v) => String(v ?? "").trim())
        .filter(Boolean)
    : [];
  const secondaryKeywords = Array.isArray(doc.secondaryKeywords)
    ? (doc.secondaryKeywords as unknown[])
        .map((v) => String(v ?? "").trim())
        .filter(Boolean)
    : [];

  const content = typeof doc.content === "string" ? doc.content : undefined;
  const publishedAt =
    doc.publishedAt instanceof Date
      ? doc.publishedAt.toISOString()
      : typeof doc.publishedAt === "string" && doc.publishedAt
        ? doc.publishedAt
        : undefined;
  const updatedAt =
    doc.updatedAt instanceof Date
      ? doc.updatedAt.toISOString()
      : typeof doc.updatedAt === "string" && doc.updatedAt
        ? doc.updatedAt
        : undefined;
  const scheduledAt =
    doc.scheduledAt instanceof Date
      ? doc.scheduledAt.toISOString()
      : typeof doc.scheduledAt === "string" && doc.scheduledAt
        ? doc.scheduledAt
        : undefined;

  const status = normalizeStatus(doc.status);
  const publishedDate =
    typeof doc.publishedDate === "string" && doc.publishedDate.trim()
      ? doc.publishedDate
      : status === "published"
        ? formatPublishedLabel(publishedAt ?? (doc.createdAt as Date))
        : status === "scheduled" && scheduledAt
          ? formatPublishedLabel(scheduledAt)
          : "—";

  const baseArticle: BlogArticle = {
    id: doc._id.toString(),
    title: typeof doc.title === "string" ? doc.title : "Untitled Post",
    slug: typeof doc.slug === "string" ? doc.slug : "",
    excerpt: typeof doc.excerpt === "string" ? doc.excerpt : "",
    content,
    language: typeof doc.language === "string" && doc.language ? doc.language : "English",
    status,
    featured: Boolean(doc.featured),
    views: typeof doc.views === "number" ? doc.views : 0,
    publishedDate,
    publishedAt,
    updatedAt,
    scheduledAt,
    readTimeMinutes:
      typeof doc.readTimeMinutes === "number" && doc.readTimeMinutes > 0
        ? doc.readTimeMinutes
        : 1,
    category: normalizeCategory(doc.category),
    tags,
    author: normalizeAuthor(doc.author),
    featuredImage,
    metaTitle:
      typeof doc.metaTitle === "string" && doc.metaTitle
        ? doc.metaTitle
        : typeof doc.title === "string"
          ? doc.title
          : "",
    metaDescription:
      typeof doc.metaDescription === "string" ? doc.metaDescription : "",
    focusKeyword: typeof doc.focusKeyword === "string" ? doc.focusKeyword : "",
    secondaryKeywords,
    canonicalUrl:
      typeof doc.canonicalUrl === "string" ? doc.canonicalUrl : "",
    robots:
      typeof doc.robots === "string" && doc.robots.trim()
        ? doc.robots.trim()
        : "index, follow",
    seoScore: typeof doc.seoScore === "number" ? doc.seoScore : undefined,
    readabilityScore:
      typeof doc.readabilityScore === "number"
        ? doc.readabilityScore
        : undefined,
    keyTakeaways,
    sections,
    faqs,
    hasFeaturedImage: Boolean(featuredImage?.src),
    hasImageAlt: Boolean(featuredImage?.alt && featuredImage.alt.trim().length > 0),
  };

  if (!doc.readTimeMinutes) {
    baseArticle.readTimeMinutes = estimateReadTimeMinutes(
      getArticlePlainText(baseArticle)
    );
  }

  return baseArticle;
}

export async function ensureBlogSeeded(db?: Db): Promise<void> {
  if (seedPromise) {
    await seedPromise;
    return;
  }

  seedPromise = (async () => {
    try {
      const database = db ?? (await getDb());
      const collection = database.collection(BLOG_COLLECTION);
      const existingCount = await collection.countDocuments({});

      if (existingCount === 0) {
        const now = new Date();
        const docs = BLOG_ARTICLES.map((article) => ({
          legacyId: article.id,
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          content: article.content ?? "",
          language: article.language,
          status: article.status,
          featured: Boolean(article.featured),
          views: article.views,
          publishedDate: article.publishedDate,
          publishedAt: article.publishedAt ? new Date(article.publishedAt) : null,
          updatedAt: article.updatedAt ? new Date(article.updatedAt) : now,
          scheduledAt:
            article.status === "scheduled" && article.publishedAt
              ? new Date(article.publishedAt)
              : null,
          readTimeMinutes: article.readTimeMinutes,
          category: article.category,
          tags: article.tags,
          author: article.author,
          featuredImage: article.featuredImage ?? null,
          metaTitle: article.metaTitle,
          metaDescription: article.metaDescription,
          focusKeyword: article.focusKeyword,
          secondaryKeywords: article.secondaryKeywords,
          keyTakeaways: article.keyTakeaways,
          sections: article.sections,
          faqs: article.faqs,
          hasFeaturedImage: article.hasFeaturedImage,
          hasImageAlt: article.hasImageAlt,
          createdAt: article.publishedAt ? new Date(article.publishedAt) : now,
          deleted: false,
        }));

        if (docs.length > 0) {
          await collection.insertMany(docs);
        }
      }

      await collection
        .createIndex({ slug: 1 }, { name: "blog_slug_idx" })
        .catch(() => {});
      await collection
        .createIndex({ status: 1, publishedAt: -1 }, { name: "blog_status_pub_idx" })
        .catch(() => {});
    } catch (err) {
      seedPromise = null;
      throw err;
    }
  })();

  await seedPromise;
}

function isLiveArticle(article: BlogArticle): boolean {
  if (article.status === "published") return true;
  if (article.status === "scheduled" && article.scheduledAt) {
    const t = Date.parse(article.scheduledAt);
    return !Number.isNaN(t) && t <= Date.now();
  }
  return false;
}

export async function getPublishedBlogPostsFromDb(): Promise<BlogArticle[]> {
  try {
    const db = await getDb();
    await ensureBlogSeeded(db);

    const now = new Date();
    const docs = await db
      .collection(BLOG_COLLECTION)
      .find({
        deleted: { $ne: true },
        $or: [
          { status: "published" },
          { status: "scheduled", scheduledAt: { $lte: now } },
        ],
      })
      .sort({ featured: -1, publishedAt: -1, updatedAt: -1, createdAt: -1 })
      .toArray();

    return docs.map(serializeBlogDoc).map((post) =>
      post.status === "scheduled" ? { ...post, status: "published" } : post
    );
  } catch (err) {
    console.error("[blog-store] Falling back to static posts:", err);
    return getPublishedBlogPosts();
  }
}

export async function getBlogPostBySlugFromDb(
  slug: string,
  options?: { includeUnpublished?: boolean }
): Promise<BlogArticle | null> {
  try {
    const db = await getDb();
    await ensureBlogSeeded(db);

    const doc = await db.collection(BLOG_COLLECTION).findOne({
      slug,
      deleted: { $ne: true },
    });

    if (!doc) return null;
    const serialized = serializeBlogDoc(doc);
    if (!options?.includeUnpublished && !isLiveArticle(serialized)) {
      return null;
    }
    return serialized.status === "scheduled" && isLiveArticle(serialized)
      ? { ...serialized, status: "published" }
      : serialized;
  } catch (err) {
    console.error("[blog-store] Falling back to static slug lookup:", err);
    const staticPost = getBlogPostBySlug(slug);
    if (!staticPost) return null;
    if (!options?.includeUnpublished && staticPost.status !== "published") {
      return null;
    }
    return staticPost;
  }
}

export async function getRelatedBlogPostsFromDb(
  currentSlug: string,
  limit = 2
): Promise<BlogArticle[]> {
  try {
    const posts = await getPublishedBlogPostsFromDb();
    return posts.filter((p) => p.slug !== currentSlug).slice(0, limit);
  } catch {
    return getRelatedBlogPosts(currentSlug, limit);
  }
}

export async function incrementBlogPostViews(slug: string): Promise<void> {
  try {
    const db = await getDb();
    await db.collection(BLOG_COLLECTION).updateOne(
      { slug, deleted: { $ne: true } },
      { $inc: { views: 1 } }
    );
  } catch {
    // Non-critical analytics increment
  }
}

export function buildBlogLookupFilter(idOrSlug: string): Record<string, unknown> {
  if (ObjectId.isValid(idOrSlug)) {
    return { _id: new ObjectId(idOrSlug), deleted: { $ne: true } };
  }
  return {
    $or: [{ legacyId: idOrSlug }, { slug: idOrSlug }],
    deleted: { $ne: true },
  };
}

export function sanitizeSlug(input: string, fallbackTitle: string): string {
  const cleaned = slugifyBlog(input || fallbackTitle);
  return cleaned || `post-${Date.now()}`;
}

export function revalidateBlogCache(slug?: string, previousSlug?: string): void {
  try {
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
    if (slug) revalidatePath(`/blog/${slug}`);
    if (previousSlug && previousSlug !== slug) {
      revalidatePath(`/blog/${previousSlug}`);
    }
  } catch {
    // Ignore outside request context
  }
}
