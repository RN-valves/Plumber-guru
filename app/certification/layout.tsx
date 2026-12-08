import { createPageLayout } from "@/lib/page-layout";

const { generateMetadata, default: CertificationLayout } = createPageLayout({
  page: "certification",
  breadcrumbs: [
    { name: "Home", path: "/" },
    { name: "Certification", path: "/certification" },
  ],
});

export { generateMetadata };
export default CertificationLayout;
