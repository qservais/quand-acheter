// Prochaines sorties des jeux de cartes à collectionner (/prochaines-sorties/<rayon>/) : produits scellés annoncés par l'éditeur.
// Les dates viennent de data/tcg-sorties.json (relu à la main, puis chaque jour par scripts/tcg-sorties.mjs) : chacune cite sa page officielle.
// Rien n'est deviné : une date sans source officielle reste « à confirmer » ; une sortie passée descend dans « dernières sorties » le jour même.
import fs from "node:fs";
import path from "node:path";
import { byCategory, categories, category, withVerdict } from "./data";
import { best } from "./offers";
import { date } from "./market";
import { LANGUE } from "./langue";
import type { Item } from "./collections";
export type Sortie = { nom_fr: string; nom_en?: string; code?: string; type: string; date?: string; precision?: "jour" | "mois" | "trimestre"; periode?: string; langue: string; statut: "officiel" | "a_confirmer"; source: string; extrait?: string; note?: string };
type Brut = { nom: string; verifie: string; lu: string | null; modifie?: string; sorties: Sortie[]; dernieres: Sortie[]; note?: string };
// id : clé dans data/tcg-sorties.json ; cat : rayon du site (et adresse de la page).
export const JEUX = [
  { id: "pokemon", cat: "cartes-pokemon", nom: "Pokémon", quoi: "extensions et coffrets" },
  { id: "onepiece", cat: "cartes-one-piece", nom: "One Piece", quoi: "boosters et decks" },
  { id: "lorcana", cat: "cartes-lorcana", nom: "Lorcana", quoi: "extensions et coffrets" },
  { id: "magic", cat: "cartes-magic", nom: "Magic", quoi: "extensions" },
  { id: "yugioh", cat: "cartes-yu-gi-oh", nom: "Yu-Gi-Oh!", quoi: "boosters et decks" },
  { id: "dragonball", cat: "cartes-dragon-ball", nom: "Dragon Ball", quoi: "boosters et decks" },
  { id: "starwars", cat: "cartes-star-wars", nom: "Star Wars Unlimited", quoi: "extensions" },
];
export const RACINE = "/prochaines-sorties/";
// Une page n'est proposée à Google qu'avec au moins 2 extensions DISTINCTES à venir datées par l'éditeur (décision du 9 décembre 2026 : les boosters et l'ETB
// d'une même extension ne comptent qu'une fois, les decks ne comptent pas), et si le rayon a des fiches. Sinon la page reste en ligne, en noindex et hors sitemap.
const MIN = 2;
export type Fiche = { p: Item; prix: number; stock: boolean };
export type Ligne = Sortie & { nom: string; fiches: Fiche[] };
export type Jeu = (typeof JEUX)[number] & { path: string; verifie: string; modifie: string; avenir: Ligne[]; dernieres: Ligne[]; officiels: Ligne[]; rayon: boolean; ok: boolean };
const iso = (d: Date) => d.toISOString().slice(0, 10);
// Premier et dernier jour couverts par la date annoncée (un mois, un trimestre ou un jour).
const bornes = (s: Sortie): [string, string] | null => {
  if (s.precision === "jour" && s.date) return [s.date, s.date];
  const m = s.periode?.match(/^(\d{4})-(\d{2})$/), t = s.periode?.match(/^(\d{4})-T([1-4])$/);
  if (m) return [`${m[1]}-${m[2]}-01`, iso(new Date(Date.UTC(+m[1], +m[2], 0)))];
  if (t) return [iso(new Date(Date.UTC(+t[1], (+t[2] - 1) * 3, 1))), iso(new Date(Date.UTC(+t[1], +t[2] * 3, 0)))];
  return s.date ? [s.date, s.date] : null;
};
// Clé de tri : premier jour couvert par la date annoncée (sans date : à la fin).
export const debut = (s: Sortie) => bornes(s)?.[0] ?? "9999";
// La date telle qu'on peut l'écrire : jour, mois ou trimestre ; jamais plus précise que l'annonce.
export const quand = (s: Sortie) => {
  const b = bornes(s); if (!b) return "Date pas encore annoncée";
  if (s.precision === "mois") return new Date(b[0]).toLocaleDateString("fr-BE", { month: "long", year: "numeric", timeZone: "UTC" });
  if (s.precision === "trimestre") return `${s.periode!.slice(-1)}e trimestre ${s.periode!.slice(0, 4)}`;
  // « 1er octobre » en français.
  return (LANGUE as string) === "nl" ? date(b[0]) : date(b[0]).replace(/^1 /, "1er ");
};
// Valeur de <time datetime> : AAAA-MM-JJ ou AAAA-MM ; rien pour un trimestre.
export const quandIso = (s: Sortie) => s.precision === "jour" ? s.date : s.precision === "mois" ? s.periode : undefined;
export const TYPES: Record<string, string> = { extension: "Extension", coffret: "Coffret", deck: "Deck" };
export const LANGUES: Record<string, string> = { fr: "Version française", en: "Version anglaise" };
export const nomDe = (s: Sortie) => (LANGUE as string) === "nl" ? s.nom_en ?? s.nom_fr : s.nom_fr;
// Fiches du rayon dont le nom cite le set : nom (sans le préfixe de série), nom anglais, code (OP-18, FB11…). Pas les éditions japonaises ou chinoises.
const net = (t: string) => ` ${t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
const coeur = (n: string) => { n = n.replace(/\([^)]*\)/g, "").replace(/^Pok[ée]mon (?:TCG|JCC)\s*:\s*/i, ""); const m = n.match(/ -([^-]+)-/); return m ? m[1] : n.split(/[—–|]/).at(-1)!; };
const alias = (s: Sortie) => [...new Set([s.nom_fr, s.nom_en].filter((x): x is string => !!x).map((x) => net(coeur(x)))
  .concat(s.code ? [net(s.code), net(s.code.replace(/-/g, ""))] : []))].filter((a) => a.replace(/ /g, "").length >= 4 && !/^ (?:booster|deck|coffret|collection)s? $/.test(a));
const ETRANGER = /\b(?:cn|chin\w*|japan\w*|japon\w*|japanese|simplified|korean|cor[ée]en)\b/i;
const fichesDe = (s: Sortie, ps: Item[]): Fiche[] => { const a = alias(s); if (!a.length) return [];
  return ps.filter((p) => !ETRANGER.test(p.name) && a.some((x) => net(p.name).includes(x))).map((p) => { const o = best(p); return { p, prix: o.price, stock: o.stock }; })
    .sort((x, y) => Number(y.stock) - Number(x.stock) || x.prix - y.prix); };
let brut: Record<string, Brut> | null = null;
const lire = () => brut ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "tcg-sorties.json"), "utf8")).jeux; } catch { return {}; } })()!;
let cache: Jeu[] | null = null;
export const jeux = (): Jeu[] => cache ??= (() => {
  const auj = iso(new Date()), cle = debut;
  return JEUX.map((j) => {
    const b: Brut = lire()[j.id] ?? { nom: j.nom, verifie: "", lu: null, sorties: [], dernieres: [] }, ps = byCategory(j.cat).map(withVerdict);
    const ligne = (s: Sortie): Ligne => ({ ...s, nom: nomDe(s), fiches: fichesDe(s, ps) });
    // À venir : tant que la fin de la période annoncée n'est pas passée ; sans date, seulement « à confirmer ».
    const vient = (s: Sortie) => { const x = bornes(s); return x ? x[1] >= auj : s.statut === "a_confirmer"; };
    const avenir = b.sorties.filter(vient).sort((x, y) => cle(x).localeCompare(cle(y))).map(ligne);
    const dernieres = [...b.sorties.filter((s) => !vient(s)), ...b.dernieres].filter((s) => bornes(s)).sort((x, y) => cle(y).localeCompare(cle(x))).slice(0, 4).map(ligne);
    const officiels = avenir.filter((s) => s.statut === "officiel" && bornes(s)), rayon = categories.some((c) => c.slug === j.cat);
    const extensions = new Set(officiels.filter((s) => s.type === "extension").map((s) => s.code ? net(s.code) : net(coeur(s.nom_en ?? s.nom_fr))));
    const verifie = [b.verifie, b.lu?.slice(0, 10) ?? ""].sort().at(-1)!;
    return { ...j, path: `${RACINE}${j.cat}/`, verifie, modifie: b.modifie ?? b.verifie, avenir, dernieres, officiels, rayon, ok: rayon && extensions.size >= MIN };
  });
})();
export const jeu = (cat: string) => jeux().find((j) => j.cat === cat);
// L'ensemble : indexé dès qu'un jeu l'est.
export const ensembleOk = () => jeux().some((j) => j.ok);
export const verifieLe = () => jeux().map((j) => j.verifie).sort().at(-1) ?? "";
export const rayonDe = (j: Jeu) => category(j.cat)!;
