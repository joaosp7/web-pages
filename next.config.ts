import type { NextConfig } from "next";

// Export 100% estático: o build gera a pasta `out/`, que é exatamente
// o que o Cloudflare Pages publica. Sem SSR, sem adapter, sem worker.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
