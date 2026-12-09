import path from "node:path";
import type { NextConfig } from "next";
// Export 100 % statique (dossier out/) pour Cloudflare Pages.
// Les en-têtes HTTP (CORS de l'API) sont dans public/_headers.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // Identifiant fixe : une page inchangée garde le même contenu, Cloudflare ne la renvoie pas.
  generateBuildId: () => "qa",
  images: { unoptimized: true },
  // Variantes néerlandaise (.nl/) et France (.france/) : construites dans un sous-dossier, avec le node_modules du dossier parent.
  turbopack: { root: /\/\.(nl|france)$/.test(process.cwd()) ? path.dirname(process.cwd()) : process.cwd() },
};
export default nextConfig;
