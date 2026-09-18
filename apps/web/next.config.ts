import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@gah/ui", "@gah/types", "@gah/config"],
  output: "standalone",
};

export default nextConfig;
