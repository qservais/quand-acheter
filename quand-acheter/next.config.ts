import type { NextConfig } from "next";
// Export 100 % statique (dossier out/) pour Cloudflare Pages.
// Les en-têtes HTTP (CORS de l'API) sont dans public/_headers.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: process.cwd() },
};
export default nextConfig;
