import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  //  output: "export",    

  compress: true,
  images: {
    domains: ["images.unsplash.com", "picsum.photos"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
    ],
    unoptimized: true,
  },
};

export default nextConfig;


