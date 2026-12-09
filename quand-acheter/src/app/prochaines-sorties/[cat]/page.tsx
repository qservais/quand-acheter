import { notFound } from "next/navigation";
import { jeu, jeux } from "@/lib/tcg-sorties";
import { metaJeu, PageJeu } from "../vue";
export const dynamicParams = false;
// Une page par jeu (adresse : son rayon), même sans fiche : noindex tant qu'elle n'a pas 2 dates officielles à venir et un rayon garni.
export const generateStaticParams = () => jeux().map((j) => ({ cat: j.cat }));
export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }) { const j = jeu((await params).cat); return j ? metaJeu(j) : {}; }
export default async function Page({ params }: { params: Promise<{ cat: string }> }) { const j = jeu((await params).cat); if (!j) notFound(); return <PageJeu j={j} />; }
