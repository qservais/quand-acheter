import { anAchat, sales } from "./events";
import { GUIDES_FR } from "../../config/langues.mjs";
import { MORE } from "./guides-data";
import { SILOS } from "./guides-silos";
import { LANGUE } from "./langue";
import { PAYS } from "./pays-site";
import { GUIDE, guideOk } from "./ecouteurs-silo";
export type Guide = { slug: string; topic: string; cat?: string | null; short: string; title: string; description: string; updated: string; answer: string; resume?: string[]; sections: { h: string; p: string[] }[]; sources: { name: string; url: string }[]; familles?: string[]; questions?: { q: string; r: string }[]; annuel?: boolean; bloc?: "decembre" | "courbe" | "bf" | "quoi";
  // Silos « quand acheter » (lib/guides-silos) : bloc de maillage du silo et bloc de données du guide (src/components/BlocSilos.tsx).
  silo?: "tv" | "apple"; donnees?: "ces" | "iphone" };
// Articles reliés au silo soldes (docs/seo/2026-12-16-silo-soldes-calendrier-editorial.md) : règles sourcées et conseils dans le texte,
// chiffres seulement dans leur bloc de données (src/components/BlocSoldes.tsx), recalculés à chaque publication.
// Site belge en français seulement : textes pas encore traduits (wanneerkopen.com) et règles belges (pas sur la variante France).
const SPF = { name: "SPF Économie : ventes en soldes", url: "https://economie.fgov.be/fr/themes/ventes/formes-de-vente/ventes-en-soldes" };
const SOLDES: Guide[] = [
  { slug: "acheter-decembre-ou-attendre-soldes", topic: "Prix et promos", short: "Décembre ou soldes de janvier ?", title: "Acheter en décembre ou attendre les soldes de janvier ?", updated: "2026-12-16", bloc: "decembre",
    description: "Ce que la loi permet en décembre, ce que les soldes changent pour le high-tech, et ce que montrent nos relevés de prix, rayon par rayon.",
    answer: "Pour le high-tech et l’électroménager, décembre n’est pas un mois perdu : la période d’attente ne vise que la mode. Achetez si le prix du jour est au plus bas des 30 derniers jours ; sinon, créez une alerte et attendez janvier.",
    sections: [
      { h: "Ce que la période d’attente interdit", p: ["Le mois qui précède les soldes, les vendeurs de vêtements, de chaussures et de maroquinerie ne peuvent pas annoncer de réductions. Les autres produits ne sont pas visés : un téléviseur ou un aspirateur peut baisser en décembre, si la réduction est calculée sur le prix le plus bas des 30 jours précédents."] },
      { h: "Ce que les soldes changent en high-tech", p: ["Les soldes d’hiver vont du 3 au 31 janvier (du 2 si le 3 est un dimanche). En high-tech, les remises portent surtout sur les fins de série et les modèles de l’année précédente, remplacés par les nouveautés présentées au CES de Las Vegas début janvier."] },
      { h: "La méthode en trois gestes", p: ["Ouvrez la fiche du produit et comparez le prix du jour avec son plus bas des 30 derniers jours. S’il est à ce niveau ou dessous, acheter maintenant ne vous fait rien perdre.", "Sinon, créez une alerte de prix sur la fiche : vous serez prévenu dès qu’il baisse, soldes compris.", "Pendant les soldes, vérifiez que le prix barré est bien le plus bas des 30 jours précédents, pas un ancien prix plus haut."] }],
    sources: [SPF] },
  { slug: "soldes-ou-black-friday", topic: "Prix et promos", short: "Soldes ou Black Friday ?", title: "Soldes ou Black Friday : quand les prix high-tech sont-ils les plus bas ?", updated: "2026-12-16", bloc: "bf",
    description: "Black Friday fin novembre, soldes en janvier et en juillet : ce que nos relevés quotidiens montrent sur les prix avant, pendant et après.",
    answer: "Nos relevés mesurent, pour chaque produit, son prix du Black Friday contre son plus bas des trois mois précédents, puis s’il repasse plus bas jusqu’à la fin des soldes d’hiver : les chiffres ci-dessous se mettent à jour chaque jour.",
    sections: [
      { h: "Deux rendez-vous, deux logiques", p: ["Le Black Friday tombe le vendredi qui suit le quatrième jeudi de novembre, le Cyber Monday trois jours plus tard ; aucune loi n’en fixe les dates. Les soldes, eux, ont des dates légales en Belgique : du 3 au 31 janvier et du 1er au 31 juillet."] },
      { h: "Comment nous comparons", p: ["Pour chaque produit, nous prenons le plus bas prix relevé en stock du lundi au Cyber Monday, et le comparons au plus bas des trois mois précédents. Puis nous regardons s’il repasse encore plus bas après le Cyber Monday, jusqu’à la fin des soldes d’hiver."] },
      { h: "Que faire de ces chiffres", p: ["Vous avez raté le Black Friday ? Regardez la courbe du produit sur sa fiche. Si son prix du Black Friday n’a pas été battu depuis, créez une alerte à ce prix : vous serez prévenu s’il y revient pendant les soldes."] }],
    sources: [SPF] },
  { slug: "quoi-acheter-soldes-hiver", topic: "Prix et promos", short: "Quoi acheter aux soldes d’hiver", title: "Quoi acheter pendant les soldes d’hiver {hiver}, et quoi attendre", updated: "2026-12-16", annuel: true, bloc: "quoi",
    description: "Rayon par rayon, les mois où les prix sont habituellement les plus bas : ce qui vaut la peine en janvier et ce qu’il vaut mieux acheter plus tard.",
    answer: "Janvier vaut la peine pour les rayons dont les meilleurs mois l’incluent ; pour les autres, comparez le prix soldé avec le plus bas des 30 jours précédents, ou attendez leur bon mois.",
    sections: [
      { h: "Ce qui baisse en janvier", p: ["Les soldes d’hiver (du 3 au 31 janvier, du 2 si le 3 est un dimanche) touchent d’abord la mode. Ailleurs, la baisse suit le cycle des produits : le tableau reprend, pour chaque rayon suivi, les mois où ses prix sont habituellement les plus bas (page « Quand acheter » du rayon)."] },
      { h: "Comment s’en servir", p: ["Rayon marqué « bon moment » : comparez le prix soldé avec le plus bas des 30 jours précédents, puis achetez.", "Autre rayon : un prix soldé peut rester plus haut que celui de son bon mois. Notez ce mois et créez une alerte de prix sur la fiche du produit."] }],
    sources: [SPF] },
];
// Article du silo écouteurs (src/lib/ecouteurs-silo.ts) : ses chiffres dans son bloc (src/components/EcouteursSilo.tsx), recalculés à chaque publication.
// Créé seulement quand les relevés le rendent vrai (guideOk) ; site belge en français seulement, comme le silo soldes.
const ECOUTEURS: Guide[] = [
  { slug: GUIDE, topic: "Son", cat: "ecouteurs-casques", short: "Génération d’avant ou nouvelle ?", title: "Écouteurs et casques : la génération d’avant est-elle moins chère ?", updated: "2026-12-17",
    description: "AirPods, Sony, Bose, Galaxy Buds, JBL : chaque jour, nous comparons l’ancienne et la nouvelle génération au prix le plus bas en stock.",
    answer: "Pas toujours. L’ancienne génération reste en vente après l’arrivée de la nouvelle, mais son prix ne suit pas forcément : comparez les deux au prix du jour, en stock, avant de choisir.",
    sections: [
      { h: "Ce que nous comparons", p: ["Pour chaque gamme numérotée par sa marque (WH-1000XM5 puis XM6, AirPods Pro 2 puis 3, Galaxy Buds3 puis Buds4…), nous prenons le prix en stock le plus bas de chaque génération, relevé chez le magasin de chaque fiche dans les deux derniers jours. L’offre d’un autre magasin affichée sur une fiche n’entre pas dans la comparaison.", "La date donnée pour la plus récente est celle de son premier prix connu sur le site, pas une date de sortie officielle."] },
      { h: "Lire l’écart", p: ["Chaque génération antérieure est comparée à la plus récente de sa gamme, pas à celle qui la suit directement : quand une gamme compte trois générations, la plus ancienne est marquée « 2 générations avant ».", "Le plus bas connu de chaque génération montre si son prix du jour a déjà été plus bas."] },
      { h: "Comment choisir", p: ["Si l’ancienne est nettement moins chère et déjà à son plus bas connu, c’est le bon moment. Sinon, suivez son prix sur sa fiche : vous serez prévenu dès qu’elle baisse."] }],
    sources: [{ name: "Comment nous relevons les prix", url: "/methodologie/" }] },
];
// « soldes-belgique » est fusionné dans /soldes/ (redirection 301) : une seule page sur les soldes.
const FIRST: Guide[] = [
  { slug: "vraie-promo", topic: "Prix et promos", short: "Reconnaître une vraie promo", title: "Comment reconnaître une vraie promotion ?", updated: "2026-12-16", bloc: "courbe",
    description: "Prix barré, règle des 30 jours et historique : trois vérifications avant d’acheter.",
    answer: "Une vraie promotion se mesure au prix le plus bas des 30 jours précédents, que le vendeur doit prendre comme référence en Europe. Un prix conseillé barré ne prouve pas une baisse.",
    sections: [
      { h: "Regardez le prix des 30 derniers jours", p: ["La directive européenne dite Omnibus oblige le vendeur qui annonce une réduction à indiquer le prix antérieur le plus bas pratiqué pendant au moins 30 jours."] },
      { h: "Comparez le modèle exact", p: ["Deux références presque identiques peuvent différer par la mémoire, la taille ou l’année. Vérifiez le code du produit avant de comparer deux prix."] },
      { h: "Exemple : une machine à café ou un petit appareil", p: ["Une machine affichée à 299 € au lieu de 449 € semble une affaire. Si elle se vendait 309 € le mois dernier, la vraie baisse est de 10 €, pas de 150 €.", "Comparez le prix à ceux des derniers mois. Ne comptez pas la valeur des cadeaux, comme du café ou des accessoires, si vous ne les auriez pas achetés."] },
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
// {hiver} : l'année des prochaines soldes d'hiver (de février à décembre, déjà l'année suivante).
const hiver = () => { const n = new Date(), t = n.toISOString().slice(0, 10), y = n.getUTCFullYear(); return (sales(y)[0].to >= t ? y : y + 1).toString(); };
const remplir = (t: string) => t.replaceAll("{an}", String(anAchat())).replaceAll("{hiver}", hiver());
const annee = (g: Guide): Guide => !g.annuel ? g : { ...g, title: remplir(g.title), description: remplir(g.description) };
export const GUIDES: Guide[] = [...FIRST, ...MORE, ...(LANGUE === "fr" && PAYS === "BE" ? [...SOLDES, ...SILOS] : []), ...(LANGUE === "fr" && PAYS === "BE" && guideOk() ? ECOUTEURS : [])].map(annee);
// Articles du silo soldes, liés depuis ses pages (src/components/SoldesSilo.tsx).
if (LANGUE === "fr") for (const g of [...SOLDES, ...SILOS]) if (!GUIDES_FR.has(g.slug)) throw new Error(`Guide « ${g.slug} » : à ajouter à GUIDES_FR (config/langues.mjs), il n’a pas de jumelle.`);
export const GUIDES_SOLDES = ["acheter-decembre-ou-attendre-soldes", "soldes-ou-black-friday", "quoi-acheter-soldes-hiver", "vraie-promo"];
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
