import { MORE } from "./guides-data";
export type Guide = { slug: string; topic: string; cat?: string | null; short: string; title: string; description: string; updated: string; answer: string; sections: { h: string; p: string[] }[]; sources: { name: string; url: string }[] };
const FIRST: Guide[] = [
  { slug: "soldes-belgique", topic: "Prix et promos", short: "Soldes en Belgique", title: "Quand ont lieu les soldes en Belgique ?", updated: "2026-11-29",
    description: "Dates des soldes d’hiver et d’été en Belgique, et ce qu’elles changent pour l’électronique.",
    answer: "Les soldes belges ont lieu deux fois par an : du 3 au 31 janvier et du 1er au 31 juillet. Si le 3 janvier ou le 1er juillet tombe un dimanche, elles commencent un jour plus tôt.",
    sections: [
      { h: "Les soldes concernent-elles l’électronique ?", p: ["Les périodes légales de soldes visent les vêtements, les chaussures et la maroquinerie. Les marchands d’électronique peuvent faire des promotions toute l’année, et beaucoup en lancent aux mêmes dates."] },
      { h: "Soldes ou Black Friday ?", p: ["Pour une console, un casque ou un robot aspirateur, les offres se concentrent en novembre. Pour un téléviseur, janvier et mars comptent aussi, quand les modèles de l’année précédente laissent la place."] }],
    sources: [{ name: "SPF Économie", url: "https://economie.fgov.be/fr/themes/ventes" }] },
  { slug: "vraie-promo", topic: "Prix et promos", short: "Reconnaître une vraie promo", title: "Comment reconnaître une vraie promotion ?", updated: "2026-11-29",
    description: "Prix barré, règle des 30 jours et historique : trois vérifications avant d’acheter.",
    answer: "Une vraie promotion se mesure au prix le plus bas des 30 jours précédents, que le vendeur doit prendre comme référence en Europe. Un prix conseillé barré ne prouve pas une baisse.",
    sections: [
      { h: "Regardez le prix des 30 derniers jours", p: ["La directive européenne dite Omnibus oblige le vendeur qui annonce une réduction à indiquer le prix antérieur le plus bas pratiqué pendant au moins 30 jours."] },
      { h: "Comparez le modèle exact", p: ["Deux références presque identiques peuvent différer par la mémoire, la taille ou l’année. Vérifiez le code du produit avant de comparer deux prix."] },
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
export const GUIDES: Guide[] = [...FIRST, ...MORE];
export const TOPICS = [...new Set(GUIDES.map((g) => g.topic))];
export const FEATURED = ["vraie-promo", "soldes-belgique", "eviter-faux-sites", "garantie-legale", "taille-televiseur", "reconditionne-ou-neuf"].map((s) => GUIDES.find((g) => g.slug === s)!);
