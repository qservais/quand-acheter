import { anAchat, sales } from "./events";
import { GUIDES_FR } from "../../config/langues.mjs";
import { MORE } from "./guides-data";
import { SILOS } from "./guides-silos";
import { LANGUE } from "./langue";
import { PAYS } from "./pays-site";
import { GUIDE, guideOk } from "./ecouteurs-silo";
export type Guide = { slug: string; topic: string; cat?: string | null; short: string; title: string; description: string; updated: string; answer: string; resume?: string[]; sections: { h: string; p: string[] }[]; sources: { name: string; url: string }[]; familles?: string[]; questions?: { q: string; r: string }[]; annuel?: boolean; bloc?: "decembre" | "courbe" | "bf" | "quoi";
  // Silos « quand acheter » (lib/guides-silos) : bloc de maillage du silo et bloc de données du guide (src/components/BlocSilos.tsx).
  silo?: "tv" | "apple"; donnees?: "ces" | "iphone";
  // Guide sans rayon (« cat ») : rayons vers lesquels il renvoie (slugs de config/categories.mjs), affichés par le gabarit.
  // « published » : date de première publication (datePublished), quand elle diffère de « updated ».
  rayons?: string[]; published?: string };
// Articles reliés au silo soldes (docs/seo/2026-12-16-silo-soldes-calendrier-editorial.md) : règles sourcées et conseils dans le texte,
// chiffres seulement dans leur bloc de données (src/components/BlocSoldes.tsx), recalculés à chaque publication.
// Site belge en français seulement : textes pas encore traduits (wanneerkopen.com) et règles belges (pas sur la variante France).
const SPF = { name: "SPF Économie : ventes en soldes", url: "https://economie.fgov.be/fr/themes/ventes/formes-de-vente/ventes-en-soldes" };
const SOLDES: Guide[] = [
  { slug: "acheter-decembre-ou-attendre-soldes", topic: "Prix et promos", short: "Décembre ou soldes de janvier ?", title: "Acheter en décembre ou attendre les soldes de janvier ?", updated: "2026-12-22", bloc: "decembre",
    description: "Ce que la loi permet en décembre, ce que les soldes changent pour le high-tech, et comment vérifier un prix sur ses 30 derniers jours.",
    answer: "Pour le high-tech et l’électroménager, décembre n’est pas un mois perdu : la période d’attente ne vise que la mode. Achetez si le prix du jour est au plus bas des 30 derniers jours ; sinon, créez une alerte et attendez janvier.",
    resume: ["En décembre : la période d’attente ne vise que les vêtements, les chaussures et la maroquinerie.", "En janvier : la réduction annoncée se calcule, comme en décembre, sur le prix le plus bas des 30 jours précédents.", "Avant d’acheter : comparez le prix du jour au plus bas des 30 derniers jours, sur la fiche du produit."],
    sections: [
      { h: "Ce que la période d’attente interdit", p: ["Le mois qui précède les soldes, les vendeurs de vêtements, de chaussures et de maroquinerie ne peuvent pas annoncer de réductions. Les autres produits ne sont pas visés : un téléviseur ou un aspirateur peut baisser en décembre, si la réduction est calculée sur le prix le plus bas des 30 jours précédents."] },
      { h: "Ce que les soldes changent en high-tech", p: ["Les soldes d’hiver vont du 3 au 31 janvier (du 2 si le 3 est un dimanche, comme en 2027). Pour un téléviseur ou un aspirateur, la règle reste celle de décembre : la réduction annoncée se calcule sur le prix le plus bas des 30 jours précédents."] },
      { h: "La méthode en trois gestes", p: ["Ouvrez la fiche du produit et comparez le prix du jour avec son plus bas des 30 derniers jours. S’il est à ce niveau ou en dessous, le prix est déjà bas : vous pouvez acheter sans attendre janvier.", "Sinon, créez une alerte de prix sur la fiche : vous serez prévenu dès qu’il baisse, soldes compris.", "Pendant les soldes, vérifiez que le prix barré est bien le plus bas des 30 jours précédents, pas un ancien prix plus haut."] }],
    sources: [SPF] },
  { slug: "soldes-ou-black-friday", topic: "Prix et promos", short: "Soldes ou Black Friday ?", title: "Soldes ou Black Friday : ce que disent nos relevés", updated: "2026-12-22", bloc: "bf",
    description: "Black Friday ou soldes de janvier : ce que nos relevés permettent de dire, produit par produit, et leurs limites.",
    answer: "Nos relevés mesurent, pour chaque produit, son prix du Black Friday contre son plus bas des trois mois précédents, puis s’il repasse plus bas jusqu’à la fin des soldes d’hiver : les chiffres ci-dessous se mettent à jour chaque jour.",
    resume: ["Black Friday : aucune loi n’en fixe la date ; les soldes ont des dates légales en Belgique.", "Notre mesure : le prix du Black Friday de chaque produit, comparé à son plus bas des trois mois précédents.", "La suite : nous regardons s’il repasse plus bas jusqu’à la fin des soldes d’hiver.", "Black Friday raté : créez une alerte au prix du Black Friday sur la fiche du produit."],
    sections: [
      { h: "Deux rendez-vous, deux logiques", p: ["Le Black Friday tombe le vendredi qui suit le quatrième jeudi de novembre, le Cyber Monday trois jours plus tard ; aucune loi n’en fixe les dates. Les soldes, eux, ont des dates légales en Belgique : du 3 au 31 janvier (dès le 2 janvier en 2027) et du 1er au 31 juillet."] },
      { h: "Comment nous comparons", p: ["Pour chaque produit, nous prenons le plus bas prix relevé en stock du lundi au Cyber Monday, et le comparons au plus bas des trois mois précédents. Puis nous regardons s’il repasse encore plus bas après le Cyber Monday, jusqu’à la fin des soldes d’hiver.", "Limites : avant le 29 novembre 2026, nos prix viennent d’archives publiques du web, souvent un seul point par produit. Pour 2026, le prix du Black Friday est celui des 29 et 30 novembre, pas celui du vendredi 27."] },
      { h: "Que faire de ces chiffres", p: ["Vous avez raté le Black Friday ? Regardez la courbe du produit sur sa fiche. Si son prix du Black Friday n’a pas été battu depuis, créez une alerte à ce prix : vous serez prévenu s’il y revient pendant les soldes."] }],
    sources: [SPF] },
  { slug: "quoi-acheter-soldes-hiver", topic: "Prix et promos", short: "Quoi acheter aux soldes d’hiver", title: "Soldes d’hiver {hiver} : quoi acheter, quoi attendre", updated: "2026-12-22", annuel: true, bloc: "quoi",
    description: "Soldes d’hiver {hiver} en Belgique : les dates, la règle des 30 jours et comment vérifier, rayon par rayon, qu’un prix soldé est une vraie baisse.",
    answer: "Les soldes d’hiver vont du 3 au 31 janvier, dès le 2 janvier en 2027. Un prix soldé ne vaut que s’il passe sous le plus bas des 30 jours précédents : vérifiez-le sur la fiche du produit avant d’acheter.",
    sections: [
      { h: "Les dates et la règle", p: ["Les soldes d’hiver vont du 3 au 31 janvier. En 2027, ils commencent le samedi 2 janvier, car le 3 tombe un dimanche.", "Pendant les soldes, une réduction annoncée se calcule sur le prix le plus bas des 30 jours précédents. Au 22 décembre 2026, nos relevés quotidiens n’ont couvert aucune période de soldes : ils ne disent pas encore quel rayon y baisse le plus."] },
      { h: "Vérifier un prix soldé", p: ["Ouvrez la fiche du produit et comparez le prix soldé avec son plus bas des 30 jours précédents. S’il n’est pas en dessous, ce n’est pas une vraie baisse.", "Le prix n’y est pas encore ? Créez une alerte de prix sur la fiche : vous serez prévenu s’il baisse pendant les soldes."] }],
    questions: [{ q: "Quand commencent les soldes d’hiver 2027 en Belgique ?", r: "Le samedi 2 janvier 2027 (le 3 tombe un dimanche), jusqu’au 31 janvier." }],
    sources: [SPF] },
];
// Article du silo écouteurs (src/lib/ecouteurs-silo.ts) : ses chiffres dans son bloc (src/components/EcouteursSilo.tsx), recalculés à chaque publication.
// Créé seulement quand les relevés le rendent vrai (guideOk) ; site belge en français seulement, comme le silo soldes.
const ECOUTEURS: Guide[] = [
  { slug: GUIDE, topic: "Son", cat: "ecouteurs-casques", short: "Génération d’avant ou nouvelle ?", title: "Écouteurs : l’ancienne génération est-elle moins chère ?", updated: "2026-12-22",
    description: "AirPods, Sony, Bose, Galaxy Buds, JBL : chaque jour, nous comparons l’ancienne et la nouvelle génération au prix le plus bas en stock.",
    answer: "Pas toujours. L’ancienne génération reste en vente après l’arrivée de la nouvelle, mais son prix ne suit pas forcément : comparez les deux au prix du jour, en stock, avant de choisir.",
    resume: ["Ce que nous comparons : le prix en stock le plus bas de chaque génération, gamme par gamme.", "L’écart : chaque génération antérieure est comparée à la plus récente de sa gamme.", "Comment choisir : l’ancienne vaut le coup si elle est nettement moins chère et déjà à son plus bas connu."],
    sections: [
      { h: "Ce que nous comparons", p: ["Pour chaque gamme numérotée par sa marque (WH-1000XM5 puis XM6, AirPods Pro 2 puis 3, Galaxy Buds3 puis Buds4…), nous prenons le prix en stock le plus bas de chaque génération, relevé chez le magasin de chaque fiche dans les deux derniers jours. L’offre d’un autre magasin affichée sur une fiche n’entre pas dans la comparaison.", "La date donnée pour la plus récente est celle de son premier prix connu sur le site, pas une date de sortie officielle."] },
      { h: "Lire l’écart", p: ["Chaque génération antérieure est comparée à la plus récente de sa gamme, pas à celle qui la suit directement : quand une gamme compte trois générations, la plus ancienne est marquée « 2 générations avant ».", "Le plus bas connu de chaque génération montre si son prix du jour a déjà été plus bas."] },
      { h: "Comment choisir", p: ["Si l’ancienne est nettement moins chère et déjà à son plus bas connu, c’est le bon moment. Sinon, suivez son prix sur sa fiche : vous serez prévenu dès qu’elle baisse."] }],
    sources: [{ name: "Comment nous relevons les prix", url: "/methodologie/" }] },
];
// « soldes-belgique » est fusionné dans /soldes/ (redirection 301) : une seule page sur les soldes.
const FIRST: Guide[] = [
  { slug: "vraie-promo", topic: "Prix et promos", short: "Reconnaître une vraie promo", title: "Comment reconnaître une vraie promotion ?", updated: "2026-12-22", bloc: "courbe", rayons: ["machines-a-cafe", "smartphones", "televiseurs"],
    description: "Règle européenne des 30 jours, modèle exact, cadeaux, frais de livraison : quatre vérifications à faire avant d’acheter en promotion.",
    answer: "Une vraie promotion se mesure au prix le plus bas des 30 jours précédents, que le vendeur doit prendre comme référence en Europe. Un prix conseillé barré ne prouve pas une baisse.",
    resume: ["Les 30 jours : une réduction se mesure au prix le plus bas des 30 jours précédents.", "Le modèle exact : vérifiez le code du produit avant de comparer deux prix.", "Cadeaux et lots : ne comptez pas leur valeur si vous ne les auriez pas achetés.", "Le panier : comparez le prix final, livraison comprise."],
    sections: [
      { h: "Regardez le prix des 30 derniers jours", p: ["La directive européenne dite Omnibus oblige le vendeur qui annonce une réduction à indiquer le prix antérieur le plus bas pratiqué pendant au moins 30 jours.", "Seul compte l’écart avec ce prix, pas l’écart avec un prix conseillé barré."] },
      { h: "Comparez le modèle exact", p: ["Deux références presque identiques peuvent différer par la mémoire, la taille ou l’année. Vérifiez le code du produit avant de comparer deux prix."] },
      { h: "Cadeaux et lots : ne les comptez pas", p: ["Ne comptez pas la valeur des cadeaux, comme du café ou des accessoires, si vous ne les auriez pas achetés. Comparez le prix de l’appareil seul à ceux des derniers mois."] },
      { h: "Ajoutez la livraison et le retour", p: ["Le prix à comparer est celui du panier. Un achat en ligne dans l’Union européenne donne en principe 14 jours pour se rétracter, et un produit neuf bénéficie d’au moins deux ans de garantie légale."] }],
    questions: [{ q: "Comment repérer une vraie réduction sur une machine à café ?", r: "Comparez le prix du jour au plus bas des 30 jours précédents, affiché sur la fiche ; ne comptez pas le café ou les accessoires offerts." }],
    sources: [{ name: "Directive (UE) 2019/2161", url: "https://eur-lex.europa.eu/eli/dir/2019/2161/oj" }, SPF] },
  { slug: "eviter-faux-sites", topic: "Sécurité", short: "Éviter les faux sites", title: "Comment repérer une fausse boutique en ligne ?", updated: "2026-12-22",
    description: "Prix très inférieur aux autres, paiement par virement seulement, aucun numéro d’entreprise : les signes d’un faux site, à vérifier avant de payer.",
    answer: "Méfiez-vous d’un prix très inférieur à tous les autres, d’un paiement par virement uniquement et d’un site sans adresse ni numéro d’entreprise. Vérifiez le vendeur avant de payer.",
    sections: [
      { h: "Vérifiez l’entreprise", p: ["Un vendeur belge affiche son nom, son adresse et son numéro d’entreprise. Vous pouvez chercher ce numéro dans la Banque-Carrefour des Entreprises."] },
      { h: "Choisissez un paiement protégé", p: ["Préférez une carte ou un service qui permet de contester le paiement. Un vendeur qui n’accepte que le virement vous laisse peu de recours."] },
      { h: "En cas de doute", p: ["Signalez le site au SPF Économie et prévenez votre banque dès que possible si vous avez payé."] }],
    sources: [{ name: "Banque-Carrefour des Entreprises", url: "https://kbopub.economie.fgov.be/kbopub/zoeknummerform.html?lang=fr" }, { name: "ConsumerConnect", url: "https://consumerconnect.be/fr" }] },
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
export const GUIDES_SOLDES = ["acheter-decembre-ou-attendre-soldes", "soldes-ou-black-friday", "quoi-acheter-soldes-hiver", "vraie-promo", "retour-article-solde"];
// Contrôle à la publication : un guide annuel dont le titre affiche une année passée bloque ; les autres sont seulement signalés.
// On juge la plus petite année du titre : un titre qui cite aussi une année future (« PS6 en 2028 ») est jugé sur l'autre.
for (const g of GUIDES) { const y = Math.min(...(g.title.match(/\b20\d\d\b/g) ?? []).map(Number)); if (y >= anAchat()) continue;
  if (g.annuel) throw new Error(`Guide annuel « ${g.slug} » : année ${y} dans le titre, l'année d'achat est ${anAchat()}.`);
  if (process.env.QA_GUIDES) console.warn(`Guide « ${g.slug} » : année ${y} dans le titre, à revoir.`); }
// Ordre des thèmes de /guides/, écrit à la main : les rayons avant les droits et la sécurité. Un thème absent de la liste passe à la fin.
const ORDRE = ["Prix et promos", "Image", "Mobile", "Jeux", "Son", "Ordinateurs et photo", "Maison", "Vos droits", "Sécurité"];
export const TOPICS = [...new Set([...ORDRE, ...GUIDES.map((g) => g.topic)])].filter((t) => GUIDES.some((g) => g.topic === t));
// Un slug absent (autre site, guide retiré) est ignoré au lieu de casser la page.
const trouver = (l: string[]) => l.map((s) => GUIDES.find((g) => g.slug === s)).filter((g): g is Guide => !!g);
// Troisième guide de tête : celui des soldes d’hiver en décembre et en janvier (site belge en français), sinon le Galaxy S du moment. Les trois premiers mènent à des produits.
const MOIS = new Date().getUTCMonth(), TETE = trouver([...(MOIS === 11 || MOIS === 0 ? ["quoi-acheter-soldes-hiver"] : []), "galaxy-s26-ou-attendre-s27"])[0]?.slug ?? "";
export const FEATURED = trouver(["vraie-promo", "ps5-ou-attendre-ps6", TETE, "eviter-faux-sites", "garantie-legale", "taille-televiseur", "reconditionne-ou-neuf"]);
// Accueil : en plus, les guides « acheter ou attendre » des téléphones phares du moment, et un guide de saison selon le mois de publication.
const PHARES = ["galaxy-s26-ou-attendre-s27", "iphone-17-ou-attendre-iphone-18"];
const SAISON: Record<number, string[]> = { 11: ["quand-acheter-lego"], 12: ["quand-acheter-lego"] };
export const featuredAccueil = (mois: number) => [...FEATURED, ...trouver([...PHARES, ...(SAISON[mois] ?? [])].filter((s) => !FEATURED.some((g) => g.slug === s)))];
