import type { Metadata } from "next";
import Partager from "@/components/Partager";
// Cible « Partager » du téléphone (manifest.ts, share_target) : une fiche magasin partagée vers QuandAcheter ouvre notre fiche.
export const metadata: Metadata = { title: "Partager vers QuandAcheter", robots: { index: false, follow: true } };
export default function Page() {
  return <main className="wrap partager"><h1>Partager vers QuandAcheter</h1><Partager /></main>;
}
