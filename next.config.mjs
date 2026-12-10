/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      {
        source: "/icon",
        destination: "/icon-192.png",
        permanent: true,
      },
      {
        source: "/apple-icon",
        destination: "/apple-touch-icon.png",
        permanent: true,
      },
      {
        source: "/icon.png",
        destination: "/icon-512.png",
        permanent: true,
      },
      {
        source: "/apple-icon.png",
        destination: "/apple-touch-icon.png",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
