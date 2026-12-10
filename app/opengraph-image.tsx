import { ImageResponse } from "next/og";
import { SITE } from "@/lib/seo-defaults";

export const runtime = "edge";

export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...Array.from(bytes.subarray(i, i + chunkSize)));
  }
  return btoa(binary);
}

export default async function OpenGraphImage() {
  const logoBuffer = await fetch(
    new URL("../public/icon-192.png", import.meta.url)
  ).then((res) => res.arrayBuffer());
  const logoSrc = `data:image/png;base64,${arrayBufferToBase64(logoBuffer)}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            width={96}
            height={96}
            alt={SITE.name}
            style={{
              width: 96,
              height: 96,
              borderRadius: 20,
              background: "white",
              padding: 4,
            }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 38, fontWeight: 800 }}>{SITE.name}</div>
            <div style={{ fontSize: 22, color: "#60A5FA", fontWeight: 600 }}>
              {SITE.tagline}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.2, maxWidth: 900 }}>
            Training · Certification · Tools · Find Plumbers
          </div>
          <div style={{ fontSize: 26, color: "#94a3b8", maxWidth: 820 }}>
            {SITE.taglineHi} — Built for plumbers across India
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#cbd5e1",
          }}
        >
          <span>plumber-guru.com</span>
          <span>50,000+ Plumbers · 500+ Cities</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
