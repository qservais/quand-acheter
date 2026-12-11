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
  // Pages fabriquées en parallèle : Next en lance un de moins que de cœurs (3 sur les machines GitHub à 4 cœurs).
  // NEXT_CPUS (publier.yml) les utilise tous ; sans la variable, le réglage de Next reste.
  ...(Number(process.env.NEXT_CPUS) > 0 ? { experimental: { cpus: Number(process.env.NEXT_CPUS) } } : {}),
  // Variantes néerlandaise (.nl/) et France (.france/) : construites dans un sous-dossier, avec le node_modules du dossier parent.
  turbopack: { root: /\/\.(nl|france)$/.test(process.cwd()) ? path.dirname(process.cwd()) : process.cwd() },
};
export default nextConfig;
