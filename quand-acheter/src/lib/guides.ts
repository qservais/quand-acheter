import { anAchat } from "./events";
import { MORE } from "./guides-data";
export type Guide = { slug: string; topic: string; cat?: string | null; short: string; title: string; description: string; updated: string; answer: string; resume?: string[]; sections: { h: string; p: string[] }[]; sources: { name: string; url: string }[]; familles?: string[]; questions?: { q: string; r: string }[]; annuel?: boolean };
// « soldes-belgique » est fusionné dans /soldes/ (redirection 301) : une seule page sur les soldes.
const FIRST: Guide[] = [
  { slug: "vraie-promo", topic: "Prix et promos", short: "Reconnaître une vraie promo", title: "Comment reconnaître une vraie promotion ?", updated: "2026-12-13",
    description: "Prix barré, règle des 30 jours et historique : trois vérifications avant d’acheter.",
    answer: "Une vraie promotion se mesure au prix le plus bas des 30 jours précédents, que le vendeur doit prendre comme référence en Europe. Un prix conseillé barré ne prouve pas une baisse.",
    sections: [
      { h: "Regardez le prix des 30 derniers jours", p: ["La directive européenne dite Omnibus oblige le vendeur qui annonce une réduction à indiquer le prix antérieur le plus bas pratiqué pendant au moins 30 jours."] },
      { h: "Comparez le modèle exact", p: ["Deux références presque identiques peuvent différer par la mémoire, la taille ou l’année. Vérifiez le code du produit avant de comparer deux prix."] },
      { h: "Exemple : une machine à café ou un petit appareil", p: ["Une machine affichée à 299 € au lieu de 449 € semble une affaire. Si elle se vendait 309 € le mois dernier, la vraie baisse est de 10 €, pas de 150 €.", "Une promotion dure quelques jours ; un bon prix se juge sur plusieurs mois. Retirez aussi la valeur des cadeaux, comme du café ou des accessoires, si vous ne les auriez pas achetés."] },
      { h: "Ajoutez la livraison et le retour", p: ["Le prix à comparer est celui du panier. Un achat en ligne dans l’Union européenne donne en principe 14 jours pour se rétracter, et un produit neuf bénéficie d’au moins deux ans de garantie légale."] }],
    sources: [{ name: "Directive (UE) 2019/2161", url: "https://eur-lex.europa.eu/eli/dir/2019/2161/oj" }] },
  { slug: "eviter-faux-sites", topic: "Sécurité", short: "Éviter les faux sites", title: "Comment repérer une fausse boutique en ligne ?", updated: "2026-11-29",
    description: "Les signes d’un faux site marchand et les vérifications à faire avant de payer.",
    answer: "Méfiez-vous d’un prix très inférieur à tous les autres, d’un paiement par virement uniquement et d’un site sans adresse ni numéro d’entreprise. Vérifiez le vendeur avant de payer.",
    sections: [
      { h: "Vérifiez l’entreprise", p: ["Un vendeur belge affiche son nom, son adresse et son numéro d’entreprise. Vous pouvez chercher ce numéro dans la Banque-Carrefour des Entreprises."] },
      { h: "Choisissez un paiement protégé", p: ["Préférez une carte ou un service qui permet de contester le paiement. Un vendeur qui n’accepte que le virement vous laisse peu de recours."] },
      { h: "En cas de doute", p: ["Signalez le site au SPF Économie et prévenez votre banque dès que possible si vous avez payé."] }],
    sources: [{ name: "Banque-Carrefour des Entreprises", url: "https://kbopub.economie.fgov.be/kbopub/zoeknummerform.html?lang=fr" }, { name: "ConsumerConnect", url: "https://consumerconnect.be" }] },
];
// Guides « annuels » : {an} dans le titre et la description devient l'année d'achat (en décembre, déjà l'année suivante),
// comme sur les pages « Quand acheter ». Seuls les guides marqués « annuel » (contenu revu) en profitent ; les autres gardent leur année écrite.
const annee = (g: Guide): Guide => !g.annuel ? g : { ...g, title: g.title.replaceAll("{an}", String(anAchat())), description: g.description.replaceAll("{an}", String(anAchat())) };
export const GUIDES: Guide[] = [...FIRST, ...MORE].map(annee);
// Contrôle à la publication : un guide annuel dont le titre affiche une année passée bloque ; les autres sont seulement signalés.
// On juge la plus petite année du titre : un titre qui cite aussi une année future (« PS6 en 2028 ») est jugé sur l'autre.
for (const g of GUIDES) { const y = Math.min(...(g.title.match(/\b20\d\d\b/g) ?? []).map(Number)); if (y >= anAchat()) continue;
  if (g.annuel) throw new Error(`Guide annuel « ${g.slug} » : année ${y} dans le titre, l'année d'achat est ${anAchat()}.`);
  if (process.env.QA_GUIDES) console.warn(`Guide « ${g.slug} » : année ${y} dans le titre, à revoir.`); }
export const TOPICS = [...new Set(GUIDES.map((g) => g.topic))];
// Un slug absent (autre site, guide retiré) est ignoré au lieu de casser la page.
const trouver = (l: string[]) => l.map((s) => GUIDES.find((g) => g.slug === s)).filter((g): g is Guide => !!g);
export const FEATURED = trouver(["vraie-promo", "ps5-ou-attendre-ps6", "eviter-faux-sites", "garantie-legale", "taille-televiseur", "reconditionne-ou-neuf"]);
// Accueil : en plus, les guides « acheter ou attendre » des téléphones phares du moment, et un guide de saison selon le mois de publication.
const PHARES = ["galaxy-s26-ou-attendre-s27", "iphone-17-ou-attendre-iphone-18"];
const SAISON: Record<number, string[]> = { 11: ["quand-acheter-lego"], 12: ["quand-acheter-lego"] };
export const featuredAccueil = (mois: number) => [...FEATURED, ...trouver([...PHARES, ...(SAISON[mois] ?? [])].filter((s) => !FEATURED.some((g) => g.slug === s)))];
