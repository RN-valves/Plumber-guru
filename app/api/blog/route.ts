import { NextRequest, NextResponse } from "next/server";
import { getPublishedBlogPostsFromDb } from "@/lib/blog-store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const limitParam = parseInt(searchParams.get("limit") || "50", 10);
  const limit = Number.isNaN(limitParam)
    ? 50
    : Math.min(100, Math.max(1, limitParam));

  try {
    const posts = await getPublishedBlogPostsFromDb();
    return NextResponse.json({
      posts: posts.slice(0, limit),
      total: posts.length,
    });
  } catch (err) {
    console.error("[api/blog GET]", err);
    return NextResponse.json(
      { error: "Failed to load blog posts" },
      { status: 500 }
    );
  }
}
