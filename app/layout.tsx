import type { Metadata, Viewport } from "next";
import { Open_Sans, Poppins } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getRootMetadata,
  organizationJsonLd,
  webPageJsonLd,
  websiteJsonLd,
} from "@/lib/seo";
import { getSeoContext } from "@/lib/site-settings";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-heading",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1120" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  return getRootMetadata();
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getSeoContext();

  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${openSans.variable} ${poppins.variable}`}
    >
      <head>
        <meta
          name="google-site-verification"
          content="JulE9y7Zxa34giZI3nrx0Mh4r0u-kCTydiUutCbI6XE"
        />
        <JsonLd
          data={[
            organizationJsonLd(ctx),
            websiteJsonLd(ctx),
            webPageJsonLd("home", undefined, ctx),
          ]}
        />
      </head>
      <body className="min-h-screen min-h-[100dvh] flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <SessionProvider>
            <SiteChrome>{children}</SiteChrome>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
