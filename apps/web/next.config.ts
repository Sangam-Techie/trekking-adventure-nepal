import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async rewrites() {
    const backendUrl = process.env.API_URL || "http://127.0.0.1:8000";
    return [
      {
        source: "/api/routes/:path*",
        destination: `${backendUrl}/api/routes/:path*`,
      },
      {
        source: "/api/routes",
        destination: `${backendUrl}/api/routes`,
      },
      {
        source: "/api/inquiries/:path*",
        destination: `${backendUrl}/api/inquiries/:path*`,
      },
      {
        source: "/api/inquiries",
        destination: `${backendUrl}/api/inquiries`,
      },
      {
        source: "/api/permits/:path*",
        destination: `${backendUrl}/api/permits/:path*`,
      },
      {
        source: "/api/permits",
        destination: `${backendUrl}/api/permits`,
      },
      {
        source: "/api/transport-options/:path*",
        destination: `${backendUrl}/api/transport-options/:path*`,
      },
      {
        source: "/api/transport-options",
        destination: `${backendUrl}/api/transport-options`,
      },
      {
        source: "/api/admin/:path*",
        destination: `${backendUrl}/api/admin/:path*`,
      },
      {
        source: "/api/health",
        destination: `${backendUrl}/health`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          {
            key: "X-Permitted-Cross-Domain-Policies",
            value: "none",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
