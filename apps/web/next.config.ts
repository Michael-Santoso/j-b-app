import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@job-helper/shared", "@job-helper/storage"],
};

export default nextConfig;
