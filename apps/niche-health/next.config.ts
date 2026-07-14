import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: [
    "@nexus/ui",
    "@nexus/auth",
    "@nexus/api-client",
    "@nexus/config",
    "@nexus/types",
  ],
};

export default config;
