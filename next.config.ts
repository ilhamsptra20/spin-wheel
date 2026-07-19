import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: [
    "192.168.1.26",
    "192.168.*.*",
    "10.*.*.*",
    "172.*.*.*",
  ],
  reactCompiler: true,
};

export default nextConfig;
