export const dynamic = "force-static";
import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "QuandAcheter", short_name: "QuandAcheter", start_url: "/", display: "standalone", lang: "fr-BE", background_color: "#ffffff", theme_color: "#e8190c",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/apple-icon", sizes: "180x180", type: "image/png" }],
    shortcuts: [{ name: "Mes prix suivis", url: "/suivi/" }, { name: "Tous les produits", url: "/produits/" }] };
}
