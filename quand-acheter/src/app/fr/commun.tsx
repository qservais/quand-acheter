// Section France : outils communs aux pages de quandacheter.com/fr/ (absente du site néerlandais, voir scripts/nl.mjs).
import LogoMarchand from "@/components/LogoMarchand";
import { page as share } from "@/lib/share";
import { groupe, MONTHS } from "@/lib/data";
import { blackFriday, cyberMonday } from "@/lib/events";
import { feteDesMeres, feteDesPeres, frenchDays, rayonsFr, soldesFr } from "@/lib/france";
import type { Category } from "@/lib/data";
import { lienFr, MARCHANDS_FR, PAR_UNIVERS } from "../../../config/marchands-fr.mjs";
import "./fr.css";

// Métadonnées : celles du site, en français de France.
export function pageFr(x: { path: string; title: string; description: string; img?: string; absolute?: boolean }) {
  const m = share(x);
  return { ...m, openGraph: { ...m.openGraph, locale: "fr_FR" } };
}
export const jourFr = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const jourCourt = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
export const du = (a: string, b: string) => `du ${Number(a.slice(8)) === 1 ? "1er" : Number(a.slice(8))}${a.slice(5, 7) === b.slice(5, 7) ? "" : " " + new Date(a).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" })} au ${jourFr(b)}`;
export const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
export const liste = (l: string[]) => l.length > 1 ? `${l.slice(0, -1).join(", ")} et ${l.at(-1)}` : l[0] ?? "";
export const moisDe = (l: number[]) => liste(l.map((x) => MONTHS[x - 1]));

// Noms de rayons à la française (le site belge dit « taque »).
const MOTS: [RegExp, string][] = [[/\bTaques de cuisson\b/g, "Plaques de cuisson"], [/\btaque de cuisson\b/g, "plaque de cuisson"]];
export const nomFr = <T extends Category>(c: T): T => ({ ...c, name: MOTS.reduce((t, [a, b]) => t.replace(a, b), c.name), one: MOTS.reduce((t, [a, b]) => t.replace(a, b), c.one) });
export const rayons = () => rayonsFr().map(nomFr);
// Les grands rendez-vous de l'année en France, dans l'ordre, à partir d'aujourd'hui.
export type Rdv = { id: string; nom: string; from: string; to?: string; estime?: boolean; texte: string; lien?: string };
export function rendezVous(now = new Date()) {
  const t = now.toISOString().slice(0, 10), y = now.getUTCFullYear(), out: Rdv[] = [];
  for (const a of [y, y + 1]) {
    const [h, e] = soldesFr(a), fd = frenchDays(a);
    out.push({ id: `soldes-hiver-${a}`, nom: "Soldes d’hiver", from: h.from, to: h.to, texte: "Quatre semaines de soldes partout en France, en magasin comme en ligne.", lien: "/fr/soldes/" });
    out.push({ id: `saint-valentin-${a}`, nom: "Saint-Valentin", from: `${a}-02-14`, texte: "Bijoux, parfums et petits cadeaux : la demande tient les prix." });
    out.push({ id: `french-days-p-${a}`, nom: "French Days de printemps", from: fd.printemps[0], to: fd.printemps[1], estime: fd.estime, texte: "Une semaine de promotions lancée par les grands sites français.", lien: "/fr/french-days/" });
    out.push({ id: `fete-meres-${a}`, nom: "Fête des mères", from: feteDesMeres(a), texte: "Beauté, petit électroménager, cuisine : les offres arrivent deux semaines avant." });
    out.push({ id: `fete-peres-${a}`, nom: "Fête des pères", from: feteDesPeres(a), texte: "Rasoirs, high-tech et outillage en promotion les jours précédents." });
    out.push({ id: `soldes-ete-${a}`, nom: "Soldes d’été", from: e.from, to: e.to, texte: "Les soldes d’été démarrent fin juin pour quatre semaines.", lien: "/fr/soldes/" });
    out.push({ id: `prime-day-${a}`, nom: "Prime Day", from: `${a}-07-08`, estime: true, texte: "Les offres Amazon réservées aux membres Prime, en juillet. Les dates sont annoncées quelques semaines avant." });
    out.push({ id: `rentree-${a}`, nom: "Rentrée", from: `${a}-08-20`, estime: true, texte: "Ordinateurs, tablettes et fournitures : offres étudiantes de fin août à mi-septembre." });
    if (fd.automne) out.push({ id: `french-days-a-${a}`, nom: "French Days de la rentrée", from: fd.automne[0], to: fd.automne[1], texte: "La deuxième édition des French Days, en septembre.", lien: "/fr/french-days/" });
    else out.push({ id: `french-days-a-${a}`, nom: "French Days de la rentrée", from: `${a}-09-08`, estime: true, texte: "La deuxième édition des French Days, en septembre. Les dates sont annoncées pendant l’été.", lien: "/fr/french-days/" });
    out.push({ id: `singles-day-${a}`, nom: "Singles Day", from: `${a}-11-11`, texte: "Le 11 novembre, AliExpress et quelques sites français lancent les promotions de fin d’année." });
    out.push({ id: `black-friday-${a}`, nom: "Black Friday", from: blackFriday(a), to: cyberMonday(a), texte: "Le vendredi après Thanksgiving, jusqu’au Cyber Monday. Les plus fortes remises de l’année en high-tech.", lien: "/fr/black-friday/" });
    out.push({ id: `noel-${a}`, nom: "Noël", from: `${a}-12-25`, texte: "Commandez avant la mi-décembre : passé cette date, les prix remontent et les délais s’allongent." });
  }
  return out.filter((r) => (r.to ?? r.from) >= t).sort((a, b) => a.from.localeCompare(b.from));
}
export const quand = (r: Rdv) => r.to ? du(r.from, r.to) : `le ${jourFr(r.from)}`;
export const quandCourt = (r: Rdv) => r.estime ? `vers le ${jourCourt(r.from)}` : r.to ? `${jourCourt(r.from)} – ${jourCourt(r.to)}` : jourCourt(r.from);

// Les pages de la section, pour passer de l'une à l'autre.
export function NavFr({ ici }: { ici?: string }) {
  const l: [string, string][] = [["/fr/", "Quand acheter en France"], ["/fr/calendrier/", "Calendrier"], ["/fr/soldes/", "Soldes"], ["/fr/french-days/", "French Days"], ["/fr/black-friday/", "Black Friday"]];
  return <nav className="chips fr-nav" aria-label="Acheter au bon moment en France">{l.map(([h, t]) => <a key={h} href={h} aria-current={h === ici ? "page" : undefined}>{t}</a>)}</nav>;
}

// Où chercher le produit en France. Les liens deviennent affiliés quand le programme du marchand est accepté.
const UNIVERS: Record<string, keyof typeof PAR_UNIVERS> = { "Gros électroménager": "maison", "Maison et cuisine": "maison", "Soin et beauté": "maison", "Bricolage et jardin": "brico" };
const INFO = new Set(["ordinateurs-portables", "ecrans", "pc-bureau", "claviers-souris", "stockage", "routeurs", "imprimantes", "cartes-memoire", "casques-gaming", "jeux-pc"]), MOBILE = new Set(["smartphones", "tablettes", "montres-connectees"]);
export const universDe = (slug: string): keyof typeof PAR_UNIVERS => INFO.has(slug) ? "info" : MOBILE.has(slug) ? "mobile" : groupe(slug) === "High-tech" ? "tech" : UNIVERS[groupe(slug) ?? ""] ?? "autre";
export function Marchands({ requete, univers, zone }: { requete?: string; univers: keyof typeof PAR_UNIVERS; zone: string }) {
  const l = PAR_UNIVERS[univers].map((id) => MARCHANDS_FR.find((m) => m.id === id)!).filter(Boolean);
  return (<ul className="po fr-po" aria-label={requete ? `Chercher ${requete} chez un marchand français` : "Marchands français"}>{l.map((m) => { const x = lienFr(m, requete); return (
    <li key={m.id}><a href={x.url} rel={x.rel} target="_blank" data-m={m.nom} data-z={zone}><LogoMarchand nom={m.nom.replace(/\.fr$/, "")} /><span><b>{m.nom}</b><small>{requete ? `Voir les prix chez ${m.nom}` : "Voir les offres du moment"}</small></span><i aria-hidden="true">↗</i></a></li>); })}</ul>);
}
export const NOTE_LIENS = "Liens vers des marchands français. Quand un lien est affilié, le marchand nous verse une petite commission, sans rien changer à votre prix. En tant que Partenaire Amazon, nous réalisons un bénéfice sur les achats remplissant les conditions requises.";
