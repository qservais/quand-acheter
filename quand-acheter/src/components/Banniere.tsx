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
type Promo = { emplacements: string[]; du: string; au: string; lien: string; marchand?: string; pleine?: boolean; image: string; texte?: string;
  accroche?: string; sous?: string; etiquette?: string; titre?: string; detail?: string; bouton?: string;
  // pays : variantes où l'offre s'affiche (marchand qui ne livre pas partout) ; nl : textes pour wanneerkopen.com.
  pays?: string[]; nl?: Partial<Pick<Promo, "accroche" | "sous" | "etiquette" | "titre" | "detail" | "bouton" | "lien">> };
const N = 4;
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
    .map((x) => ((LANGUE as string) === "nl" && x.nl ? { ...x, ...x.nl } : x));
  const offres: Case[] = actives.filter((x) => !x.pleine).map(simbye).map((x) => ({ cle: x.lien, href: x.lien, ext: x.marchand, gauche: x.accroche ?? "", sous: x.sous ?? "", etiquette: x.etiquette ?? "Offre", titre: x.titre ?? "", bas: x.detail, image: x.image, bouton: x.bouton ?? "Voir l’offre" }));
  // Offres des annonceurs Awin qui concernent ce rayon (lib/offres-awin), avant les offres générales de config/bannieres.mjs.
  if (cat && emplacement !== "accueil") offres.unshift(...offresRayon(cat));
  const g = cat ? groupe(cat) : null, ici = cat ? deals.filter((x) => x.p.category === cat) : [], famille = g ? deals.filter((x) => groupe(x.p.category) === g) : [];
  // Au-delà de 70 % sous le prix habituel, c'est presque toujours un prix de référence erroné : écarté.
  const vu = new Set<string>(), baisses: Case[] = [...ici, ...famille, ...deals].filter((x) => x.d.off < 0.7 && !vu.has(x.p.id) && !!vu.add(x.p.id)).slice(0, 12)
    .map((x) => ({ cle: x.p.id, href: `/produit/${x.p.slug}/`, gauche: `−${Math.round(x.d.off * 100)} %`, sous: "sous le prix habituel", etiquette: "Au plus bas connu", titre: brief(x.p.name, 54), bas: <span className="bn-p"><s>{eur(x.d.median)}</s><b>{eur(x.p.v.current)}</b></span>, image: photos(x.p)[0], bouton: "Voir le prix" }));
  return { actives, offres, baisses };
}
// Cases grand format dans la grille d'un rayon (CaseGrille) : les offres partenaires d'abord, sinon des baisses que la bannière ne montre pas.
export const pourGrille = (cat: string): Case[] => { const { offres, baisses } = casesPour("grille", cat), l = baisses.slice(N); return [offres[0] ?? l.shift(), offres[1] ?? l.shift()].filter((x): x is Case => !!x); };
export default function Banniere({ emplacement, cat, produit }: { emplacement: string; cat?: string; produit?: string }) {
  const { actives, offres: toutes, baisses: b } = casesPour(emplacement, cat), pleine = actives.find((x) => x.pleine);
  if (pleine) return <aside className="bn bn-promo" aria-label="Offre"><a href={pleine.lien} rel="sponsored nofollow noopener" target="_blank" data-m={pleine.marchand} data-z={`banniere-${emplacement}`}><img src={pleine.image} alt={pleine.texte ?? ""} width={1200} height={200} loading="lazy" /></a></aside>;
  const offres = toutes.slice(0, 2), baisses = b.slice(0, N - offres.length);
  // Une offre en deuxième position, l'autre en quatrième : les baisses ouvrent le défilement.
  const l = [...baisses]; offres.forEach((o, i) => l.splice(Math.min(1 + 2 * i, l.length), 0, o));
  if (l.length < N) return null;
  // Accueil, fiches et rayons : le défilement s'adapte à l'historique du visiteur (Defil, perso).
  return <Defil l={l} emplacement={emplacement} perso={emplacement === "accueil" || emplacement === "fiche" || emplacement === "rayon" ? emplacement : undefined} cat={cat} ici={produit} />;
}
