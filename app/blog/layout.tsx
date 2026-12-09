import { createPageLayout } from "@/lib/page-layout";

const { generateMetadata, default: BlogLayout } = createPageLayout({
  page: "blog",
  breadcrumbs: [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ],
});

export { generateMetadata };
export default BlogLayout;
