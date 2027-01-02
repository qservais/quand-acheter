// « Meilleure machine à café entre 100 et 300 € » : une page par rayon et par fourchette de prix, telle qu'on la cherche (ou la demande à un assistant).
// Le choix se fonde sur les prix relevés (plus bas connu, écart entre marchands), pas sur des tests : la page le dit.
import { category, live, withVerdict, type Category } from "./data";
import { best } from "./offers";
import { buyable, nomMarque, off, order, price, solo, type Item } from "./collections";
import { murie } from "./murie";

// Bornes des fourchettes, d'après la répartition des prix en stock de chaque rayon.
const BORNES: Record<string, number[]> = {
  "machines-a-cafe": [50, 100, 300, 600, 1000, 2000], televiseurs: [300, 500, 800, 1200, 2000, 3000], smartphones: [200, 400, 700, 1000, 1500],
  "ordinateurs-portables": [400, 700, 1000, 1500, 2500], "ecouteurs-casques": [50, 100, 200, 300, 500], tablettes: [150, 300, 500, 800, 1200],
  "montres-connectees": [150, 300, 500, 800], ecrans: [100, 200, 400, 800], "aspirateurs-robots": [200, 400, 700, 1200], "aspirateurs-balais": [150, 300, 500, 800],
  "aspirateurs-traineaux": [100, 200, 300, 500], "friteuses-air": [50, 100, 150, 250], enceintes: [50, 100, 200, 400, 700], "barres-de-son": [100, 200, 400, 800],
  "appareils-photo": [200, 500, 1000, 2000], consoles: [200, 400, 600], "lave-linge": [300, 500, 800, 1200], "seche-linge": [400, 700, 1000, 1500],
  "lave-vaisselle": [400, 600, 900, 1300], refrigerateurs: [400, 800, 1300, 2000], "robots-cuisine": [100, 300, 600, 1000], "robots-patissiers": [200, 400, 600, 900], blenders: [50, 100, 200, 400],
  imprimantes: [50, 100, 200, 400], projecteurs: [150, 300, 600, 1200], "casques-gaming": [40, 80, 150, 300], liseuses: [100, 150, 250, 400],
  "perceuses-visseuses": [50, 100, 200, 350], "tondeuses-gazon": [150, 300, 600, 1200], "nettoyeurs-haute-pression": [100, 200, 400], trottinettes: [250, 400, 700],
  "seche-cheveux": [30, 60, 150, 400], rasoirs: [40, 80, 150, 300], "brosses-a-dents": [40, 80, 150, 300], matelas: [100, 250, 500, 800], canapes: [300, 600, 1000, 2000],
  "purificateurs-air": [100, 250, 500], "micro-ondes": [100, 200, 400, 800], "platines-vinyles": [100, 200, 350], drones: [300, 600, 1000, 1800],
};
const MAX = 1e6;
// Ce qu'un budget permet en général, rayon par rayon : [de, à, texte].
const REPERES: Record<string, [number, number, string][]> = {
  "machines-a-cafe": [[0, 100, "Sous 100 €, on trouve surtout des machines à capsules (Nespresso, Dolce Gusto, Senseo) et des cafetières filtre."], [100, 300, "Entre 100 et 300 €, les machines à capsules les mieux équipées, les expressos manuels avec buse vapeur et, en promotion, les premières machines à grains."], [300, 600, "Entre 300 et 600 €, les machines à grains automatiques : broyeur intégré, mouture réglable et, souvent, un mousseur à lait."], [600, MAX, "Au-delà de 600 €, les machines à grains avec écran, carafe à lait automatique et nombreuses recettes, ou les expressos manuels avec moulin."]],
  televiseurs: [[0, 500, "Sous 500 €, des téléviseurs LED 4K de 43 à 55 pouces : image correcte, contraste et son limités."], [500, 1000, "Entre 500 et 1 000 €, des QLED ou Mini LED de 55 à 65 pouces, et les premiers OLED de 48 à 55 pouces en promotion."], [1000, 2000, "Entre 1 000 et 2 000 €, l’OLED en 55 ou 65 pouces et les meilleurs Mini LED : noirs profonds et 120 Hz pour les consoles."], [2000, MAX, "Au-delà de 2 000 €, les grandes tailles (75 pouces et plus) et les OLED haut de gamme, plus lumineux."]],
  smartphones: [[0, 300, "Sous 300 €, des smartphones Android d’entrée et de milieu de gamme : bon écran et bonne autonomie, photo plus modeste."], [300, 700, "Entre 300 et 700 €, le milieu de gamme solide et les modèles haut de gamme de l’an dernier, souvent les plus intéressants."], [700, MAX, "Au-delà de 700 €, les modèles phares (iPhone Pro, Galaxy S Ultra, Pixel Pro) : meilleure photo et plus d’années de mises à jour."]],
  "ordinateurs-portables": [[0, 600, "Sous 600 €, des portables pour la bureautique et le web ; visez 16 Go de mémoire et un SSD de 512 Go si le budget le permet."], [600, 1200, "Entre 600 et 1 200 €, des portables plus légers et plus endurants, dont les MacBook Air de génération précédente en promotion."], [1200, MAX, "Au-delà de 1 200 €, les ultraportables haut de gamme, les MacBook Pro et les portables gaming avec carte graphique dédiée."]],
  "ecouteurs-casques": [[0, 100, "Sous 100 €, des écouteurs sans fil corrects, parfois avec une réduction de bruit d’entrée de gamme."], [100, 250, "Entre 100 et 250 €, une réduction de bruit efficace et de bons micros, dont beaucoup de modèles phares de l’an dernier."], [250, MAX, "Au-delà de 250 €, les casques et écouteurs phares de Sony, Bose ou Apple : la meilleure réduction de bruit et le meilleur confort."]],
  "aspirateurs-robots": [[0, 300, "Sous 300 €, des robots qui aspirent et lavent, sans station de vidage ; la navigation est souvent moins précise."], [300, 700, "Entre 300 et 700 €, la navigation laser, le plan des pièces dans l’application et souvent une station de vidage."], [700, MAX, "Au-delà de 700 €, les stations complètes qui vident le robot, lavent et sèchent les serpillières, avec détection d’obstacles."]],
  "aspirateurs-balais": [[0, 250, "Sous 250 €, des balais sans fil pour l’entretien rapide ; l’autonomie dépasse rarement 40 minutes."], [250, 500, "Entre 250 et 500 €, plus de puissance, une batterie amovible et des brosses adaptées aux poils d’animaux."], [500, MAX, "Au-delà de 500 €, les modèles haut de gamme avec capteur de poussière et longue autonomie."]],
  "friteuses-air": [[0, 100, "Sous 100 €, des airfryers à un tiroir de 4 à 6 litres, assez pour deux à quatre personnes."], [100, 200, "Entre 100 et 200 €, des modèles plus grands ou à deux tiroirs, pour cuire deux aliments en même temps."], [200, MAX, "Au-delà de 200 €, des airfryers multifonctions avec fenêtre, sonde ou fonction four."]],
  "lave-linge": [[0, 500, "Sous 500 €, des lave-linge de 7 à 8 kg, souvent moins bien classés en énergie."], [500, 900, "Entre 500 et 900 €, des modèles de 8 à 10 kg classés A, avec moteur à induction et parfois dosage automatique."], [900, MAX, "Au-delà de 900 €, des modèles connectés, plus silencieux, avec dosage automatique et longues garanties moteur."]],
  tablettes: [[0, 300, "Sous 300 €, des tablettes pour la vidéo et la lecture, dont l’iPad d’entrée de gamme en promotion."], [300, 700, "Entre 300 et 700 €, les iPad Air, les Galaxy Tab S d’entrée et les tablettes compatibles stylet."], [700, MAX, "Au-delà de 700 €, les iPad Pro et les grandes Galaxy Tab S, capables de remplacer un ordinateur."]],
};
export type Tranche = { slug: string; path: string; cat: string; c: Category; a: number; b: number; items: Item[]; ok: boolean; title: string; h1: string; short: string; q: string };
// Accord du titre : « Meilleure machine à café », « Meilleur airfryer », « Meilleurs écouteurs », « Meilleures croquettes » ; « pas cher », « pas chère »…
export const accord = (c: Category) => { const pl = c.one.startsWith("des "), f = c.one.startsWith("une ") || c.one.startsWith("de la ") || pl && /^des (croquettes|cartouches|cartes|poêles)\b/.test(c.one), nom = c.one.replace(/^(une|un|des|de la|een|de|het) /, "").replace(/ ou une? | of een /, " ou ");
  return { nom, meilleur: f ? pl ? "Meilleures" : "Meilleure" : pl ? "Meilleurs" : "Meilleur", quel: f ? pl ? "Quelles sont les meilleures" : "Quelle est la meilleure" : pl ? "Quels sont les meilleurs" : "Quel est le meilleur", pas: f ? pl ? "pas chères" : "pas chère" : pl ? "pas chers" : "pas cher" }; };
export const euros = (n: number) => n.toLocaleString("fr-BE");
let cache: Tranche[] | null = null;
export const tranches = (): Tranche[] => cache ??= fourchettes(live().map(withVerdict));
// Même calcul sur une autre liste de fiches (lib/langue : la page existe-t-elle sur l'autre site ?).
export const fourchettes = (ps: Item[]): Tranche[] => {
  const out: Tranche[] = [];
  for (const [cat, l] of Object.entries(BORNES)) { const c = category(cat); if (!c) continue; const mine = ps.filter((p) => p.category === cat && buyable(p)), g = accord(c);
    for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], items = solo(mine.filter((p) => price(p) >= a && price(p) <= b).sort(order)); if (items.length < 4) continue;
      out.push({ slug: `${cat}-entre-${a}-et-${b}-euros`, path: `/meilleur/${cat}-entre-${a}-et-${b}-euros/`, cat, c, a, b, items, ok: items.filter(murie).length >= 4,
        title: `${g.meilleur} ${g.nom} entre ${euros(a)} et ${euros(b)} € (Belgique) : prix du jour`, h1: `${g.meilleur} ${g.nom} entre ${euros(a)} et ${euros(b)} €`, short: `${euros(a)} à ${euros(b)} €`, q: `${g.quel} ${g.nom} entre ${euros(a)} et ${euros(b)} € ?` }); } }
  return out;
};
export const tranche = (slug: string) => tranches().find((t) => t.slug === slug);
export const duRayon = (cat: string) => tranches().filter((t) => t.cat === cat && t.ok);
export const reperesEntre = (cat: string, de: number, a: number) => (REPERES[cat] ?? []).filter(([x, y]) => x < a && y > de).map(([, , t]) => t);
export const reperes = (t: Tranche) => reperesEntre(t.cat, t.a, t.b);
// Trois choix distincts : la meilleure affaire du jour, le plus complet du budget (le plus cher, s'il n'est pas à un prix haut), le moins cher.
export function choix(t: Tranche) {
  const l = t.items.filter(buyable), pris = new Set<string>(), prendre = (p?: Item) => { if (p && !pris.has(p.id)) { pris.add(p.id); return p; } };
  const affaire = prendre(l.filter((p) => off(p) >= 0.05).sort((x, y) => off(y) - off(x))[0] ?? l.find((p) => p.v.tone === "good"));
  const haut = prendre(l.filter((p) => p.v.tone !== "wait" && !pris.has(p.id)).sort((x, y) => price(y) - price(x))[0]);
  const bas = prendre(l.filter((p) => !pris.has(p.id)).sort((x, y) => price(x) - price(y))[0]);
  const marques = [...l.reduce((m, p) => p.brand ? m.set(nomMarque(p.brand), (m.get(nomMarque(p.brand)) ?? 0) + 1) : m, new Map<string, number>())].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([b]) => b);
  return { affaire, haut, bas, marques, chez: (p: Item) => best(p).name, n: l.length };
}
