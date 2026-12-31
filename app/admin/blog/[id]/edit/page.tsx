"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BlogSeoEditor } from "@/components/admin/blog/BlogSeoEditor";
import type { BlogArticle } from "@/lib/blog-posts";

export default function EditBlogPostPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [post, setPost] = useState<BlogArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPost = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/blog/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load blog post");
      }
      setPost(data as BlogArticle);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load blog post"
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <Loader2 className="size-7 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Loading Blog SEO Studio…
        </p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <p className="text-lg font-semibold text-foreground">
          Could not load blog post
        </p>
        <p className="max-w-md text-sm text-muted-foreground">
          {error || "The requested article was not found."}
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" render={<Link href="/admin/blog" />}>
            <ArrowLeft className="size-4" />
            Back to Blogs
          </Button>
          <Button onClick={loadPost} className="gap-1.5">
            <RefreshCw className="size-4" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return <BlogSeoEditor mode="edit" initialBlog={post} />;
}
