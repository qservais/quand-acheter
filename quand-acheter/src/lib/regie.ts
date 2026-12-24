// Régie des espaces publicitaires (components/EspacePub.tsx) : pour une page, un format et son contexte (rayon, fiche, ce que la page montre déjà),
// la création à montrer, par ordre de priorité :
//   1. une campagne d'annonceur datée et ciblée (config/bannieres.mjs, CAMPAGNES : visuels officiels LG…) ;
//   2. les promotions des partenaires ciblées sur le rayon (offres Awin du rayon, puis PROMOS de config/bannieres.mjs, dans leur ordre) ;
//   3. une baisse du moment du même rayon, sinon du même univers (jamais d'un autre univers, sauf sur l'accueil) ;
//   rien de pertinent : pas d'espace.
// Un annonceur au plus une fois par page : l'espace laisse de côté les marchands que montrent déjà le défilement (Banniere) et les cases de la grille,
// et une baisse déjà montrée (ou le produit de la fiche) n'est pas reprise.
// Mêmes sources que le défilement (components/Banniere.tsx, casesPour) : une campagne finie, une promo hors de ses dates ou d'un autre pays
// disparaissent à la publication suivante (date du jour de la construction, en UTC).
// Variante France : ni campagne ni promo de partenaire belge (pays), seulement les baisses dont la meilleure offre livre la France.
import { CAMPAGNES } from "../../config/bannieres.mjs";
import { casesPour, defilement } from "@/components/Banniere";
import type { Case } from "@/components/Defil";
import { deals, offreBaisse } from "./deals";
import { groupe, stale, type Product } from "./data";
import { offers } from "./offers";
import { offresPays } from "./fiche-pays";
import { photos } from "./photos";
import { brief } from "./title";
import { PAYS } from "./pays-site";
import { LANGUE } from "./langue";

export type Format = "970x90" | "728x90" | "336x280" | "300x250" | "320x50";
export type Page = "accueil" | "rayon" | "selection" | "fiche" | "guide";
// Écrans : o ordinateur (1060 px et plus, la place d'un 970), t tablette (761 à 1059 px), ot les deux, m téléphone (760 px et moins).
export type Ecran = "o" | "t" | "ot" | "m";
// Formats de chaque type de page, du plus large au plus étroit. Un seul espace par page : il change de format avec l'écran.
export const EMPLACEMENTS: Record<Page, { f: Format; e: Ecran }[]> = {
  accueil: [{ f: "970x90", e: "o" }, { f: "728x90", e: "t" }, { f: "320x50", e: "m" }],
  rayon: [{ f: "970x90", e: "o" }, { f: "728x90", e: "t" }, { f: "320x50", e: "m" }],
  selection: [{ f: "970x90", e: "o" }, { f: "728x90", e: "t" }, { f: "320x50", e: "m" }],
  fiche: [{ f: "336x280", e: "ot" }, { f: "300x250", e: "m" }],
  guide: [{ f: "336x280", e: "ot" }, { f: "300x250", e: "m" }],
};
export const dims = (f: string): [number, number] => f.split("x").map(Number) as [number, number];
// Emplacement du défilement (config/bannieres.mjs, PROMOS) dont l'espace reprend les promotions.
const DEFIL: Record<Page, string> = { accueil: "accueil", rayon: "rayon", selection: "rayon", fiche: "fiche", guide: "fiche" };
// Visuel pris pour un format, dans l'ordre. Bandeau du téléphone (320 × 50) : le visuel 728 × 90, affiché sur la largeur de l'écran, reste net
// sur un écran à haute densité (le 300 × 50 des annonceurs n'existe qu'en simple résolution, flou sur téléphone) ; sinon le 300 × 50.
// Grands formats absents chez l'annonceur (Prime Video) : le format juste en dessous.
const PROCHE: Partial<Record<Format, string[]>> = { "970x90": ["970x90", "728x90"], "336x280": ["336x280", "300x250"], "320x50": ["728x90", "300x50"] };

// Pas de littéral "fr" ici : scripts/nl.mjs le traduirait en "nl".
type Visuel = { fr: [number, string]; nl?: [number, string] };
type Campagne = { id: string; marchand: string; marque?: string; du: string; au: string; pays?: string[]; pages: string[]; rayons: string[]; lien: string; alt: string; mention?: string; visuels: Record<string, Visuel> };
// id : identifiant court de la création (data-c), pour la mesure.
export type Creation =
  | { k: "visuel"; id: string; campagne: string; marchand: string; href: string; src: string; format: string; alt: string; mention?: string }
  | { k: "promo"; id: string; c: Case & { ext: string } }
  | { k: "baisse"; id: string; c: Case };
// Contexte de la page : rayon, produit de la fiche, cases de la grille montrées (page rayon), fiches déjà montrées ailleurs dans la page (guide).
export type Contexte = { cat?: string; produit?: Product; grille?: Case[]; exclure?: string[] };

const LISTE = CAMPAGNES as unknown as Campagne[];
const jour = () => new Date().toISOString().slice(0, 10);
const nl = () => (LANGUE as string) === "nl";
const court = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24);

// Campagnes en cours pour ce pays (la date est celle de la publication).
export const campagnes = (j = jour()) => LISTE.filter((c) => c.du <= j && j <= c.au && (!c.pays || c.pays.includes(PAYS)));
// Fiche de la marque de la campagne, ou sans offre rémunérée en stock : seules fiches où un visuel de marque peut passer.
const marqueOk = (c: Campagne, p?: Product) => !p || !c.marque || (p.brand ?? "").toLowerCase() === c.marque.toLowerCase() || new RegExp(`^${c.marque}\\b`, "i").test(p.name) || !offers(p).some((o) => o.stock && o.aff);

// Ce que la page montre déjà : défilement (accueil, rayon, fiche) et cases de la grille (rayon). Marchands et fiches (identifiants).
function deja(page: Page, x: Contexte) {
  const emp = page === "accueil" || page === "rayon" || page === "fiche" ? page : null;
  const l = [...(x.grille ?? []), ...(emp ? defilement(emp, x.cat, x.grille) ?? [] : [])];
  return { marchands: new Set(l.flatMap((c) => c.ext ? [c.ext] : [])), fiches: new Set([...l.filter((c) => !c.ext).map((c) => c.cle), ...(x.exclure ?? []), ...(x.produit ? [x.produit.id] : [])]) };
}

// Baisses du rayon, sinon de son univers ; sur l'accueil, de tout le site. Variante France : seulement si la meilleure offre livre la France
// (prix et magasin de cette offre). Au-delà de 70 % sous le prix habituel, c'est presque toujours un prix de référence erroné : écarté.
const baissesCache = new Map<string, Case[]>();
function baisses(cat: string | undefined, j: string): Case[] {
  const k = `${cat}|${j}`; let r = baissesCache.get(k); if (r) return r;
  const g = cat ? groupe(cat) : null, ok = deals.filter((x) => x.d.off < 0.7 && x.p.image);
  const l = !cat ? ok : [...ok.filter((x) => x.p.category === cat), ...(g ? ok.filter((x) => x.p.category !== cat && groupe(x.p.category) === g) : [])];
  r = l.flatMap((x): Case[] => {
    const be = (PAYS as string) === "BE" ? offreBaisse(x) : null, o = be ? { stock: !!be.mag, name: be.mag ?? "", price: be.prix } : offresPays(x.p)[0], prix = be ? be.prix : o?.stock ? o.price : 0;
    if ((PAYS as string) !== "BE" && (!o?.stock || prix > x.d.median * 0.95)) return [];
    const off = Math.round((1 - prix / x.d.median) * 100);
    return [{ cle: x.p.id, href: `/produit/${x.p.slug}/`, gauche: `−${off} %`, sous: "sous le prix habituel", etiquette: "Au plus bas connu", titre: brief(x.p.name, 54), bas: "", image: photos(x.p)[0], bouton: "Voir le prix",
      pr: [x.d.median, prix], mag: o?.stock ? o.name : undefined }];
  }).filter((x) => x.image);
  baissesCache.set(k, r); return r;
}

export function creation(page: Page, format: Format, x: Contexte = {}, j = jour()): Creation | null {
  const { cat, produit } = x;
  // Fiche périmée (plus relevée depuis 10 jours) : pas d'espace.
  if (produit && stale(produit)) return null;
  const vu = deja(page, x);
  // 1. Campagne : accueil, ou page d'un rayon ciblé ; sur une fiche, de la marque ou sans offre rémunérée ; visuel au format (ou au format proche).
  for (const c of campagnes(j)) {
    if (!c.pages.includes(page) || (page !== "accueil" && !(cat && c.rayons.includes(cat))) || !marqueOk(c, produit) || vu.marchands.has(c.marchand)) continue;
    const pris = [...(PROCHE[format] ?? []), format].find((f) => c.visuels[f]), v = pris ? c.visuels[pris] : undefined, vl = nl() ? v?.nl : v?.fr; if (!vl || !pris) continue;
    const [id, src] = vl;
    return { k: "visuel", id: c.id, campagne: c.id, marchand: c.marchand, href: c.lien.replace("{id}", String(id)), src, format: pris, alt: c.alt, mention: c.mention };
  }
  // Hors de leur cible, les annonceurs d'une campagne ne passent pas en création maison.
  const exclus = new Set(LISTE.map((c) => c.marchand));
  // 2. Promotions des partenaires (Belgique seulement), déjà ciblées par rayon et univers (Banniere, casesPour) : celles du rayon d'abord.
  // Sans rayon, seulement sur l'accueil.
  if ((PAYS as string) === "BE" && (cat || page === "accueil")) {
    const l = casesPour(DEFIL[page], cat).offres.filter((o): o is Case & { ext: string } => !!o.ext && !exclus.has(o.ext) && !vu.marchands.has(o.ext));
    const o = l.find((y) => y.cle.startsWith("awin-")) ?? l[0];
    if (o) return { k: "promo", id: o.cle.startsWith("awin-") ? o.cle : `promo-${court(o.ext)}`, c: o };
  }
  // 3. Baisse : même rayon, sinon même univers (tout le site sur l'accueil), pas déjà montrée sur la page.
  if (!cat && page !== "accueil") return null;
  const b = baisses(cat, j).find((y) => !vu.fiches.has(y.cle));
  return b ? { k: "baisse", id: `baisse-${b.cle}`.slice(0, 40), c: b } : null;
}
