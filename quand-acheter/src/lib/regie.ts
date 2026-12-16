// Régie des espaces publicitaires (components/EspacePub.tsx) : pour un emplacement, un format, un rayon et le pays du site,
// la création à montrer, par ordre de priorité :
//   1. une campagne d'annonceur datée et ciblée (config/bannieres.mjs, CAMPAGNES : visuels officiels LG…) ;
//   2. les promotions des partenaires déjà à l'affiche (offres Awin du rayon, puis PROMOS de config/bannieres.mjs) ;
//   3. les baisses du moment (rayon, univers, puis tout le site).
// Mêmes sources et mêmes règles que le défilement des bannières (components/Banniere.tsx, casesPour) : une campagne finie,
// une promo hors de ses dates ou d'un autre pays disparaissent à la publication suivante (date du jour de la construction, en UTC).
// Variante France : ni campagne ni promo de partenaire belge (pays), seulement les baisses.
import { CAMPAGNES } from "../../config/bannieres.mjs";
import { casesPour } from "@/components/Banniere";
import type { Case } from "@/components/Defil";
import { PAYS } from "./pays-site";
import { LANGUE } from "./langue";

export type Format = "970x250" | "970x90" | "728x90" | "336x280" | "300x250" | "320x50";
export type Page = "accueil" | "rayon" | "selection" | "fiche" | "guide";
// Écrans : o ordinateur (1060 px et plus, la place d'un 970), t tablette (761 à 1059 px), ot les deux, m téléphone (760 px et moins).
export type Ecran = "o" | "t" | "ot" | "m";
// Formats de chaque type de page, du plus large au plus étroit. Un seul espace par page : il change de format avec l'écran.
export const EMPLACEMENTS: Record<Page, { f: Format; e: Ecran }[]> = {
  accueil: [{ f: "970x250", e: "o" }, { f: "728x90", e: "t" }, { f: "320x50", e: "m" }],
  rayon: [{ f: "970x90", e: "o" }, { f: "728x90", e: "t" }, { f: "320x50", e: "m" }],
  selection: [{ f: "970x90", e: "o" }, { f: "728x90", e: "t" }, { f: "320x50", e: "m" }],
  fiche: [{ f: "336x280", e: "ot" }, { f: "300x250", e: "m" }],
  guide: [{ f: "336x280", e: "ot" }, { f: "300x250", e: "m" }],
};
export const dims = (f: string): [number, number] => f.split("x").map(Number) as [number, number];
// Emplacement du défilement (config/bannieres.mjs, PROMOS) dont l'espace reprend les promotions.
const DEFIL: Record<Page, string> = { accueil: "accueil", rayon: "rayon", selection: "rayon", fiche: "fiche", guide: "fiche" };
// Format de visuel accepté quand l'annonceur n'a pas le format exact (320 × 50 : la bannière mobile de 300 × 50).
const PROCHE: Partial<Record<Format, string>> = { "320x50": "300x50" };

// Pas de littéral "fr" ici : scripts/nl.mjs le traduirait en "nl".
type Visuel = { fr: [number, string]; nl: [number, string] };
type Campagne = { id: string; marchand: string; du: string; au: string; pays?: string[]; pages: string[]; rayons: string[]; lien: string; alt: string; mention?: string; visuels: Record<string, Visuel> };
export type Creation =
  | { k: "visuel"; campagne: string; marchand: string; href: string; src: string; format: string; alt: string; mention?: string }
  | { k: "promo"; c: Case & { ext: string } }
  | { k: "baisse"; c: Case };

const LISTE = CAMPAGNES as unknown as Campagne[];
const jour = () => new Date().toISOString().slice(0, 10);
const nl = () => (LANGUE as string) === "nl";
// Petit hachage stable : les rayons ne montrent pas tous la même promotion.
const h = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

// Campagnes en cours pour ce pays (la date est celle de la publication).
export const campagnes = (j = jour()) => LISTE.filter((c) => c.du <= j && j <= c.au && (!c.pays || c.pays.includes(PAYS)));

export function creation(page: Page, format: Format, cat?: string, j = jour()): Creation | null {
  const actives = campagnes(j);
  // 1. Campagne : accueil, ou page d'un rayon ciblé ; visuel au format (ou au format proche).
  for (const c of actives) {
    if (!c.pages.includes(page) || (page !== "accueil" && !(cat && c.rayons.includes(cat)))) continue;
    const v = c.visuels[format] ?? (PROCHE[format] ? c.visuels[PROCHE[format]!] : undefined); if (!v) continue;
    const [id, src] = nl() ? v.nl : v.fr;
    return { k: "visuel", campagne: c.id, marchand: c.marchand, href: c.lien.replace("{id}", String(id)), src, format: c.visuels[format] ? format : PROCHE[format]!, alt: c.alt, mention: c.mention };
  }
  // Hors de leur cible, les annonceurs d'une campagne ne passent pas en création maison : la page garde ses promos et ses baisses.
  const exclus = new Set(LISTE.map((c) => c.marchand));
  const { offres, baisses } = casesPour(DEFIL[page], cat);
  // 2. Promotions des partenaires (Belgique seulement) : celles du rayon d'abord, sinon une promo générale, différente d'un rayon à l'autre.
  if ((PAYS as string) === "BE") {
    const l = offres.filter((x): x is Case & { ext: string } => !!x.ext && !exclus.has(x.ext));
    const rayon = l.filter((x) => x.cle.startsWith("awin-")), autres = l.filter((x) => !x.cle.startsWith("awin-"));
    const x = rayon[0] ?? autres[h(`${page}|${cat ?? ""}`) % Math.max(1, autres.length)];
    if (x) return { k: "promo", c: x };
  }
  // 3. Baisses : au-delà de celles que montrent déjà le défilement (4 cases) et les cases de la grille d'un rayon (2), pour ne pas répéter la page.
  const b = baisses.filter((x) => x.pr && x.image), i = page === "rayon" ? 6 : 4, x = b[i] ?? b[b.length - 1];
  return x ? { k: "baisse", c: x } : null;
}
