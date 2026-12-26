import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Used by /api/export to make videos, pictures and PDFs; they ship native binaries, so leave them unbundled.
  serverExternalPackages: ['@remotion/bundler', '@remotion/renderer'],
  compiler: {
    styledComponents: true,
  },
};

export default nextConfig;