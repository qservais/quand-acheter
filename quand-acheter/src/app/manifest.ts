export const dynamic = "force-static";
import type { MetadataRoute } from "next";
// Application installée (Chrome, Edge, Android ; iPhone : « Sur l'écran d'accueil »). Icônes PNG : src/app/icones/.
export default function manifest(): MetadataRoute.Manifest {
  return { id: "/", name: "QuandAcheter", short_name: "QuandAcheter", description: "Vos produits suivis et les vraies promos, relevées chaque jour en Belgique.",
    start_url: "/", scope: "/", display: "standalone", lang: "fr-BE", dir: "ltr", background_color: "#ffffff", theme_color: "#e8190c",
    icons: [{ src: "/icones/192.png", sizes: "192x192", type: "image/png", purpose: "any" }, { src: "/icones/512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icones/masque-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }, { src: "/icon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/icones/180.png", sizes: "180x180", type: "image/png" }],
    // Android : « Partager → QuandAcheter » depuis une fiche magasin (src/app/partager/).
    share_target: { action: "/partager/", method: "GET", enctype: "application/x-www-form-urlencoded", params: { title: "title", text: "text", url: "url" } },
    shortcuts: [{ name: "Mes produits", short_name: "Mes produits", description: "Vos produits suivis et leurs baisses", url: "/mes-produits/", icons: [{ src: "/icones/192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Baisses du jour", short_name: "Baisses", description: "Les vraies promos du jour", url: "/baisses/", icons: [{ src: "/icones/192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Tous les produits", url: "/produits/" }] };
}
