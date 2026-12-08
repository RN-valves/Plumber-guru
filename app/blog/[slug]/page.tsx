import { PageSeo } from "@/components/seo/PageSeo";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleJsonLd } from "@/lib/seo-article";
import { getSiteSettings } from "@/lib/site-settings";
import { MOCK_BLOG_POSTS } from "@/lib/admin-content-mock";

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const settings = await getSiteSettings();
  const siteUrl = settings.seo.siteUrl.replace(/\/$/, "");
  const post = MOCK_BLOG_POSTS.find((p) => p.slug === params.slug);
  if (!post) {
    return <div>Post not found</div>;
  }
  const jsonLd = articleJsonLd(post, siteUrl);
  return (
    <>
      {/* SEO metadata for the page */}
      <PageSeo page="blog" />
      {/* JSON‑LD Article schema */}
      <JsonLd data={jsonLd} />
      <h1>{post.title}</h1>
      <p>{post.metaDescription}</p>
    </>
  );
}
