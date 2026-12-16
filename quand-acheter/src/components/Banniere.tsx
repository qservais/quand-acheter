import { deals } from "@/lib/deals";
import { eur, groupe } from "@/lib/data";
import { photos } from "@/lib/photos";
import { brief } from "@/lib/title";
import { PROMOS } from "../../config/bannieres.mjs";
import "./banniere.css";
import Defil, { type Case } from "./Defil";
import { codeGeneral, offresRayon } from "@/lib/offres-awin";
import { PAYS } from "@/lib/pays-site";
import { LANGUE } from "@/lib/langue";
import { live } from "@/lib/data";
import { offers } from "@/lib/offers";
// Concept B du test : trois produits que le marchand a en stock, de préférence dans le rayon, avec leur photo et son prix.
const chez = (m: string, cat?: string) => { const l = live().flatMap((p) => { const o = p.image ? offers(p).find((x) => x.name === m && x.stock) : undefined; return o ? [{ n: brief(p.name, 32), i: p.image!, p: o.price, c: p.category }] : []; });
  const vu = new Set<string>(); return [...l.filter((x) => x.c === cat), ...l.filter((x) => x.c !== cat)].filter((x) => !vu.has(x.i) && !vu.has(x.n) && !!vu.add(x.i).add(x.n)).slice(0, 3).map(({ n, i, p }) => ({ n, i, p })); };
type Promo = { emplacements: string[]; du: string; au: string; lien: string; marchand?: string; pleine?: boolean; image: string; texte?: string; rayons?: string[]; univers?: string[];
  accroche?: string; sous?: string; etiquette?: string; titre?: string; detail?: string; bouton?: string;
  // pays : variantes où l'offre s'affiche (marchand qui ne livre pas partout) ; nl : textes pour wanneerkopen.com.
  pays?: string[]; test?: TestPromo; nl?: Partial<Pick<Promo, "accroche" | "sous" | "etiquette" | "titre" | "detail" | "bouton" | "lien" | "test" | "image">> };
// Textes a, b, c : titre, sous-titre, étiquette ou mention, bouton. b[1] reçoit le montant du coupon ({0}).
export type TestPromo = { logo: string; fin: string; coupons: [string, string][]; paliers: [number, number][]; vitrine: string[]; a: string[]; b: string[]; c: string[]; produits?: { n: string; i: string; p: number }[] };
const N = 4;
// Ciblage d'une offre (config/bannieres.mjs, rayons et univers) : sans rayon (accueil), toutes les offres ; sinon celles qui visent ce rayon ou son univers.
const vise = (x: Promo, cat?: string) => !cat || (!x.rayons && !x.univers) || !!x.rayons?.includes(cat) || !!x.univers?.includes(groupe(cat) ?? "");
// Un annonceur une seule fois : la première de ses offres, sauf s'il est déjà montré ailleurs sur la page (pris).
const unParMarchand = (l: Case[], pris = new Set<string>()) => l.filter((x) => !x.ext || (!pris.has(x.ext) && !!pris.add(x.ext)));
// Simbye : si son code général (ESIM15…) est actif chez Awin, la case l'annonce et le lien l'applique.
const simbye = (x: Promo): Promo => { if (x.marchand !== "Simbye") return x; const c = codeGeneral("107814"); return c ? { ...x, accroche: `−${c.pct} %`, sous: `code ${c.code}`, lien: c.lien } : x; };
// Emplacement de bannière, ordinateur seulement : quatre cases qui défilent (5 s chacune).
// Les offres actives (config/bannieres.mjs) passent d'abord ; le reste, ce sont les baisses du moment,
// de préférence dans le rayon (ou l'univers) de la page.
// Les cases possibles d'un emplacement : offres partenaires actives, puis baisses (rayon, univers, puis tout le site).
// Gardées par emplacement, rayon et jour : promos et baisses ne changent pas pendant la publication, et les appelants ne font que copier.
const cache = new Map<string, ReturnType<typeof calculer>>();
export function casesPour(emplacement: string, cat?: string) {
  const jour = new Date().toISOString().slice(0, 10), k = `${emplacement}|${cat}|${jour}`;
  let r = cache.get(k); if (!r) cache.set(k, r = calculer(emplacement, cat, jour));
  return r;
}
function calculer(emplacement: string, cat: string | undefined, jour: string) {
  const actives = (PROMOS as Promo[]).filter((x) => x.emplacements.includes(emplacement) && x.du <= jour && jour <= x.au && (!x.pays || x.pays.includes(PAYS)))
    .filter((x) => vise(x, cat)).map((x) => ((LANGUE as string) === "nl" && x.nl ? { ...x, ...x.nl } : x));
  const offres: Case[] = actives.filter((x) => !x.pleine).map(simbye).map((x) => ({ cle: x.lien, href: x.lien, ext: x.marchand, fin: x.au, gauche: x.accroche ?? "", sous: x.sous ?? "", etiquette: x.etiquette ?? "Offre", titre: x.titre ?? "", bas: x.detail, image: x.image, test: x.test ? { ...x.test, produits: chez(x.marchand ?? "", cat) } : undefined, bouton: x.bouton ?? "Voir l’offre" }));
  // Offres des annonceurs Awin qui concernent ce rayon (lib/offres-awin), avant les offres générales de config/bannieres.mjs.
  if (cat && emplacement !== "accueil") offres.unshift(...offresRayon(cat));
  const g = cat ? groupe(cat) : null, ici = cat ? deals.filter((x) => x.p.category === cat) : [], famille = g ? deals.filter((x) => groupe(x.p.category) === g) : [];
  // Au-delà de 70 % sous le prix habituel, c'est presque toujours un prix de référence erroné : écarté.
  const vu = new Set<string>(), baisses: Case[] = [...ici, ...famille, ...deals].filter((x) => x.d.off < 0.7 && !vu.has(x.p.id) && !!vu.add(x.p.id)).slice(0, 12)
    .map((x) => ({ cle: x.p.id, href: `/produit/${x.p.slug}/`, gauche: `−${Math.round(x.d.off * 100)} %`, sous: "sous le prix habituel", etiquette: "Au plus bas connu", titre: brief(x.p.name, 54), bas: <span className="bn-p"><s>{eur(x.d.median)}</s><b>{eur(x.p.v.current)}</b></span>, image: photos(x.p)[0], bouton: "Voir le prix",
      // Pour les espaces publicitaires (lib/regie) : prix habituel et prix du jour, magasin le moins cher en stock.
      pr: [x.d.median, x.p.v.current] as [number, number], mag: ((o) => o?.stock ? o.name : undefined)(offers(x.p)[0]) }));
  return { actives, offres, baisses };
}
// Cases grand format dans la grille d'un rayon (CaseGrille) : les offres partenaires d'abord (un annonceur une fois), sinon des baisses que la bannière ne montre pas.
// n : nombre de cases que la grille montre vraiment (la 1re après la 12e carte, la 2e après la 36e) ; un annonceur d'une case non montrée reste libre.
export const pourGrille = (cat: string, n = 2): Case[] => { const { offres, baisses } = casesPour("grille", cat), o = unParMarchand(offres), l = baisses.slice(N); return [o[0] ?? l.shift(), o[1] ?? l.shift()].filter((x): x is Case => !!x).slice(0, n); };
// Cases du défilement d'un emplacement (null : pas de défilement). grille : cases déjà posées dans la grille de la même page (leurs annonceurs ne reviennent pas ici).
export function defilement(emplacement: string, cat?: string, grille: Case[] = []): Case[] | null {
  const { offres: toutes, baisses: b } = casesPour(emplacement, cat);
  const offres = unParMarchand(toutes, new Set(grille.flatMap((x) => x.ext ? [x.ext] : []))).slice(0, 2), baisses = b.slice(0, N - offres.length);
  // Une offre en deuxième position, l'autre en quatrième : les baisses ouvrent le défilement.
  const l = [...baisses]; offres.forEach((o, i) => l.splice(Math.min(1 + 2 * i, l.length), 0, o));
  return l.length < N ? null : l;
}
export default function Banniere({ emplacement, cat, produit, grille }: { emplacement: string; cat?: string; produit?: string; grille?: Case[] }) {
  const { actives } = casesPour(emplacement, cat), pleine = actives.find((x) => x.pleine);
  if (pleine) return <aside className="bn bn-promo" aria-label="Offre"><a href={pleine.lien} rel="sponsored nofollow noopener" target="_blank" data-m={pleine.marchand} data-z={`banniere-${emplacement}`}><img src={pleine.image} alt={pleine.texte ?? ""} width={1200} height={200} loading="lazy" /></a></aside>;
  const l = defilement(emplacement, cat, grille);
  if (!l) return null;
  // Accueil, fiches et rayons : le défilement s'adapte à l'historique du visiteur (Defil, perso).
  return <Defil l={l} emplacement={emplacement} perso={emplacement === "accueil" || emplacement === "fiche" || emplacement === "rayon" ? emplacement : undefined} cat={cat} ici={produit} />;
}
