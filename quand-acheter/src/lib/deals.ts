import { uniques } from "./variantes";
import { offers, best, basTous } from "./offers";
import type { Product } from "./data";
import { mouvement } from "./prix-regles";
import { live, inStock, deal, withVerdict, type Deal } from "./data";
import { statutDe } from "./prix-fiable";
// Un prix à confirmer (lib/statut-prix) n'est pas une baisse vérifiable : ni promo du jour, ni « moins cher depuis le relevé précédent ».
// Et une baisse ne se montre que si le prix qui a baissé est le moins cher en stock : sinon la carte donne le prix d'un autre magasin
// (LEGO 30714 : 6,00 € « aujourd'hui » sur l'accueil, 4,99 € chez Brickworld sur la carte des baisses).
import { baisseMontrable } from "./baisse-montrable";
export const montrable = (p: Product) => { const o = best(p); return baisseMontrable({ confirme: statutDe(p, o).statut !== "a-confirmer", suivi: p.history.filter((x) => !x.a).at(-1)?.p ?? 0, meilleur: o.stock ? o.price : null }); };
const confirme = montrable;
// Baisses vérifiables : prix au plus bas connu et nettement sous le prix habituel. Une couleur par modèle.
const stem = (n: string) => n.split(" ").slice(0, 4).join(" ").toLowerCase();
// « Au plus bas connu » : le plus bas que la fiche affiche (basTous, tous les magasins), pas celui du seul magasin de la fiche (clavier Trust : promo −51 % à 19,49 €, plus bas affiché 18,90 €).
const baisses = live().filter((p) => p.image && inStock(p) && confirme(p)).map((p) => ({ p: withVerdict(p), d: deal(p, 2) }))
  .filter((x): x is { p: ReturnType<typeof withVerdict>; d: Deal } => !!x.d && x.p.v.current <= x.d.low && x.d.off >= 0.05 && x.p.v.tone !== "wait" && x.p.v.current <= basTous(x.p) * 1.01) /* pas de promo « au plus bas connu » sur une fiche dont l'avis dit Attendre ou Prix haut (pack PS5 à 999 € : « Prix haut » et « −8 % » sur la même page) */
  .sort((a, b) => b.d.off - a.d.off).filter((x, i, all) => all.findIndex((y) => stem(y.p.name) === stem(x.p.name) && y.p.v.current === x.p.v.current) === i);
const gardes = new Set(uniques(baisses.map((x) => x.p)).map((p) => p.id));
export const deals = baisses.filter((x) => gardes.has(x.p.id));
// Changements depuis le relevé précédent (lib/prix-regles, mouvement) : les nouveaux prix bas passent devant, les retours après une hausse le disent.
export const moves = live().filter((p) => p.image && inStock(p) && confirme(p)).map((p) => ({ p: withVerdict(p), ...mouvement(p.history.filter((x) => !x.a)) }))
  .filter((x) => x.from > 0 && x.to <= x.from * 0.97 && x.p.v.label !== "Prix haut").sort((a, b) => Number(!!a.deja) - Number(!!b.deja) || a.to / a.from - b.to / b.from);
// Prix et magasin d'une même offre : la moins chère en stock (sinon le relevé du produit, sans magasin). Évite d'afficher le prix d'un magasin sous le nom d'un autre.
export function offreBaisse(x: { p: Product & { v: { current: number } }; d: Deal }): { prix: number; mag?: string; off: number } {
  const o = offers(x.p).filter((y) => y.stock).sort((a, b) => a.price - b.price)[0];
  const prix = o ? o.price : x.p.v.current;
  return { prix, mag: o?.name, off: 1 - prix / x.d.median };
}
