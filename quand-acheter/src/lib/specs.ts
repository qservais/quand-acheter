import { couleursFr } from "../../config/noms-nl.mjs";
import fs from "node:fs";
import path from "node:path";
import type { Product } from "@/lib/data";
import { PAYS } from "./pays-site";
// Fiche technique d'un produit (catalogue bol, par code-barres) : data/specs/NN.json, rempli par scripts/specs.mjs.
// Le même code-barres vendu ailleurs (Coolblue, MediaMarkt…) a la même fiche technique.
// src : « bol » (fiche technique de bol) ou « magasin » (flux produits d'un magasin : Coolblue, DreamLand, Costway…).
export type Specs = { d?: string; g?: [string, [string, string][]][]; src?: "bol" | "magasin" };
// Fiche produit des flux des magasins (scripts/awin-flux.mjs → scripts/bol-flux-appliquer.mjs) : marque, rayon du magasin, couleur, dimensions,
// caractéristiques (texte du flux), modèle, référence fabricant, note et nombre d'avis, et par magasin du site délai (l) et frais (f) de livraison.
type Flux = { m?: string; c?: string; co?: string; dim?: string; s?: string; mo?: string; mpn?: string; n?: string; r?: string; o?: Record<string, { l?: string; f?: string }> };
// t : date de lecture bol, x : rien chez bol, m : marque publiée par bol, a : description d’un magasin (flux Awin ou Effinity), w : fiche produit des flux.
type Entree = Specs & { t?: string; x?: 1; a?: string; m?: string; w?: Flux };
// Contenus de bol (description, fiche technique, marque) : jamais sur la variante France, où bol ne livre pas (PAS_EN_FRANCE, config/merchants.mjs).
const BOL_ICI = PAYS !== "FR";
const paquets = new Map<string, Record<string, Entree>>();
const lire = (n: string) => {
  if (!paquets.has(n)) { let v: Record<string, Entree> = {}; try { v = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "specs", `${n}.json`), "utf8")); } catch { /* pas encore lu */ } paquets.set(n, v); }
  return paquets.get(n)!;
};
const ean = (g?: string | null) => { const e = String(g ?? "").replace(/\D/g, "").padStart(13, "0"); return /^\d{13}$/.test(e) && !/^0+$/.test(e) ? e : null; };
const entree = (gtin?: string | null): Entree | null => { const e = ean(gtin); return e ? lire(e.slice(-2))[e] ?? null : null; };
// « Couleur : noir | Poids : 2 kg » (colonne specifications des flux) : paires nom / valeur ; un texte sans paires n'est pas repris.
const paires = (t?: string): [string, string][] => (t ?? "").split(/\s*[|;\n]\s*/).map((l) => l.match(/^([^:]{2,60}?)\s*:\s*(.{1,200})$/)).filter((m) => !!m).map((m) => [m![1].trim(), m![2].trim()] as [string, string]);
// Caractéristiques des flux des magasins, quand bol n'a pas de fiche technique pour ce code-barres.
function duFlux(w?: Flux): Specs["g"] {
  if (!w) return undefined;
  // La marque est dans la fiche produit (marqueCode), pas répétée ici.
  const l: [string, string][] = [["Modèle", w.mo ?? ""], ["Référence fabricant", w.mpn ?? ""], ["Couleur", w.co ?? ""], ["Dimensions", w.dim ?? ""], ...paires(w.s)];
  const vus = new Set<string>(), out = l.filter(([k, v]) => v && !vus.has(k.toLowerCase()) && vus.add(k.toLowerCase()));
  return out.length ? [["Caractéristiques du magasin", out]] : undefined;
}
// Lignes qui n’apprennent rien à l’acheteur (catalogue bol) : valeur « Non applicable », tiret, ou absence d’une chose sans rapport avec le produit ;
// « Sex » et l’âge maximal (99 ans). Les autres « Pas de… » restent : « Pas de Bluetooth » décide d’un achat. « 6 an » s’écrit « 6 ans ».
const VIDE = /^(non applicable|n\/?a|niet van toepassing|-+|pas de (type d.alimentation|plateforme|th[èe]me sp[ée]cifique)|pas d.options|geen caract[ée]ristique produit sp[ée]cifique)$/i;
const SANS_INTERET = /^(sexe?|geslacht|[âa]ge maximal recommand[ée])$/i;
const utiles = (g: Specs["g"]): Specs["g"] => g?.map(([t, l]) => [t, l.filter(([k, v]) => !SANS_INTERET.test(k.trim()) && !VIDE.test(String(v).trim())).map(([k, v]) => [k, String(v).replace(/^(\d+) an$/, (m, n) => (Number(n) > 1 ? `${n} ans` : m))])] as [string, [string, string][]]).filter(([, l]) => l.length);
export function specs(p: Pick<Product, "gtin">): Specs | null {
  const x = entree(p.gtin); if (!x) return null;
  const gb = BOL_ICI && !x.x && x.g?.length ? utiles(x.g) : undefined, g = gb?.length ? gb : utiles(duFlux(x.w));
  const d = (BOL_ICI ? x.d : undefined) || x.a;
  return d || g?.length ? { d, g, src: gb?.length ? "bol" : "magasin" } : null;
}
// Marque connue par le code-barres (bol, sinon un flux de magasin), pour les fiches qui n'en ont pas (fiches bol).
export const marqueCode = (gtin?: string | null): string | null => { const x = entree(gtin); return (BOL_ICI ? x?.m : undefined) || x?.w?.m || null; };
// Délai et frais de livraison annoncés par le flux du magasin de la fiche.
export const livraison = (p: Pick<Product, "gtin" | "merchant">): { l?: string; f?: string } | null => entree(p.gtin)?.w?.o?.[p.merchant] ?? null;

// Caractéristiques qui décident d'un achat, par rayon : motifs cherchés dans les noms de la fiche bol (français, sinon néerlandais),
// dans l'ordre d'affichage. Le libellé affiché est le nôtre, court et constant d'une fiche à l'autre.
type Cle = [libelle: string, motif: RegExp, exclu?: RegExp];
const ECRAN: Cle = ["Écran", /^((taille|dimensions?) (de l'|d'|de l’)?ecran|diagonale|schermdiagonaal|beeldschermdiagonaal|schermgrootte)/];
const RESOL: Cle = ["Résolution", /^(resolution|resolutie|beeldresolutie)( (de l'|d'|de l’)?ecran)?$/];
const BATT: Cle = ["Batterie", /(capacite (de la )?batterie|batterijcapaciteit|accucapaciteit|capaciteit (van de )?(accu|batterij))/];
const AUTO: Cle = ["Autonomie", /(autonomie|gebruiksduur|batterijduur|accuduur|speeltijd|looptijd)/, /veille|stand-?by|charge|opladen/];
const STOCK: Cle = ["Stockage", /^(capacite (de )?(stockage|memoire interne)|memoire interne|stockage|opslagcapaciteit|intern geheugen|totale opslagcapaciteit|capaciteit ssd|ssd capaciteit|capacite ssd)/];
const RAM: Cle = ["Mémoire vive", /^(memoire vive|memoire ram|ram|werkgeheugen|intern werkgeheugen|geheugen \(ram\)|ram-geheugen|capacite (de la )?ram)/];
// « Mémoire interne » : le stockage d'un téléphone, mais la mémoire vive d'un ordinateur (16 GB à côté d'un SSD de 512 GB).
const DISQUE: Cle = ["Stockage", /^(capacite (totale )?(de )?stockage|stockage|opslagcapaciteit|totale opslagcapaciteit|capaciteit ssd|ssd capaciteit|capacite ssd)/];
const RAM_PC: Cle = ["Mémoire vive", /^(memoire interne|intern geheugen)$/];
const PROC: Cle = ["Processeur", /^(processeur|modele (du )?processeur|processor|processormodel|type processor|chipset)$/];
const OS: Cle = ["Système", /^(systeme d'exploitation|systeme d’exploitation|besturingssysteem|os)$/];
const POIDS: Cle = ["Poids", /^(poids( du produit| net)?|gewicht( van het product)?|productgewicht)$/];
const DIM: Cle = ["Dimensions", /^(dimensions|afmetingen)( du produit| van het product)?$/];
const PUISS: Cle = ["Puissance", /^(puissance( maximale| nominale)?|vermogen|maximaal vermogen|opgenomen vermogen)$/];
const ENERGIE: Cle = ["Classe énergétique", /(classe energetique|classe d'efficacite energetique|energieklasse|energielabel|energie-efficientieklasse)/];
const BRUIT: Cle = ["Bruit", /(niveau sonore|niveau de bruit|geluidsniveau|geluidsproductie)/];
const CAPA: Cle = ["Capacité", /^(capacite( de chargement| du tambour| nette| totale| utile)?|capaciteit|inhoud|netto inhoud|vulgewicht|laadvermogen)$/];
const COUL: Cle = ["Couleur", /^(couleur|kleur)$/];
const PHOTO: Cle = ["Appareil photo", /(^megapixels$|resolution (de l'|de l’)?appareil photo (arriere|principal)|appareil photo arriere|camera ?resolutie|hoofdcamera|achtercamera)/];
const RECH: Cle = ["Charge rapide", /(charge rapide|chargement rapide|snelladen|snellaad)/];
const ANC: Cle = ["Réduction de bruit", /(reduction (active )?(du )?bruit|noise cancelling|ruisonderdrukking)/];
const ASP: Cle = ["Aspiration", /(puissance d'aspiration|puissance d’aspiration|zuigkracht)/];
const HZ: Cle = ["Fréquence", /(frequence de rafraichissement|taux de rafraichissement|verversingssnelheid|refresh rate)/];
const DALLE: Cle = ["Dalle", /^(technologie (de l'|d'|de l’)?(ecran|affichage)|type (d'|de l’)?ecran|schermtype|displaytype|paneltype|beeldschermtechnologie)$/];
const CONNEX: Cle = ["Connexion", /^(connectivite|type de connexion|connectiviteit|verbinding|aansluitingen)$/];
const GPU: Cle = ["Carte graphique", /^(carte graphique|modele (de la )?carte graphique|videokaart|grafische kaart|gpu)/];
const EAU: Cle = ["Résistance à l'eau", /(etanch|waterbesten|waterdicht|indice ip|ip-?(klasse|code))/];
const PAR: Record<string, Cle[]> = {
  smartphones: [STOCK, RAM, ECRAN, BATT, PHOTO, PROC, OS, RECH, POIDS],
  tablettes: [DISQUE, STOCK, RAM, ECRAN, RESOL, BATT, PROC, OS, POIDS],
  "ordinateurs-portables": [PROC, RAM, RAM_PC, DISQUE, ECRAN, RESOL, GPU, AUTO, OS, POIDS],
  "pc-bureau": [PROC, RAM, RAM_PC, DISQUE, GPU, OS],
  televiseurs: [ECRAN, RESOL, DALLE, HZ, ["HDR", /^(hdr|formats? hdr|hdr-formaat)/], ["Smart TV", /^(systeme smart tv|smart tv-platform|smart tv)/], ENERGIE],
  ecrans: [ECRAN, RESOL, DALLE, HZ, ["Temps de réponse", /(temps de reponse|reactietijd|responstijd)/], CONNEX],
  "ecouteurs-casques": [ANC, AUTO, CONNEX, EAU, POIDS, COUL],
  "casques-gaming": [CONNEX, AUTO, ["Micro", /^(microphone|microfoon)/], POIDS],
  "montres-connectees": [ECRAN, AUTO, ["GPS", /^gps/], EAU, OS],
  "aspirateurs-robots": [ASP, AUTO, ["Lavage", /(fonction (de )?lavage|serpillere|dweilfunctie|dweil)/], ["Navigation", /(navigation|navigatie)/], BRUIT, CAPA],
  "aspirateurs-balais": [ASP, AUTO, PUISS, POIDS, BRUIT, CAPA],
  "aspirateurs-main": [ASP, AUTO, POIDS],
  "aspirateurs-traineaux": [PUISS, ASP, ENERGIE, BRUIT, CAPA],
  "lave-linge": [CAPA, ENERGIE, ["Essorage", /(vitesse (d'|d’)?essorage|centrifugetoerental|toerental)/], BRUIT, DIM],
  "seche-linge": [CAPA, ENERGIE, ["Technologie", /(type de sechage|technologie de sechage|droogtechniek|type droger)/], BRUIT, DIM],
  "lave-linge-sechants": [CAPA, ENERGIE, BRUIT, DIM],
  "lave-vaisselle": [["Couverts", /(nombre de couverts|aantal couverts|couverts)/], ENERGIE, BRUIT, DIM],
  refrigerateurs: [CAPA, ENERGIE, ["No Frost", /no ?frost/], BRUIT, DIM],
  congelateurs: [CAPA, ENERGIE, BRUIT, DIM],
  "machines-a-cafe": [["Pression", /^(pression( de la pompe)?|pompdruk|druk)$/], ["Broyeur", /(broyeur|moulin|maalwerk|bonenmaler)/], CAPA, PUISS],
  "friteuses-air": [CAPA, PUISS, DIM],
  enceintes: [AUTO, PUISS, CONNEX, EAU],
  "barres-de-son": [PUISS, ["Canaux", /(nombre de canaux|audiokanalen|kanalen)/], ["Caisson", /(caisson|subwoofer)/], CONNEX],
  consoles: [STOCK, RESOL, CONNEX],
  "appareils-photo": [["Capteur", /^(resolution( du capteur)?|nombre de pixels|megapixels|effectieve resolutie|resolutie)$/], ["Vidéo", /(resolution video|videoresolutie)/], POIDS],
  liseuses: [ECRAN, STOCK, EAU, AUTO],
  stockage: [STOCK, ["Vitesse", /(vitesse de lecture|leessnelheid)/], CONNEX],
  powerbanks: [BATT, ["Puissance de sortie", /(puissance de sortie|uitgangsvermogen)/], CONNEX],
};
const COMMUNS: Cle[] = [PUISS, CAPA, ENERGIE, DIM, POIDS, COUL];
// Valeurs de bol à la française : « 64 GB » → « 64 Go », « 4.7 in » → « 4,7″ », « 12 Megapixel » → « 12 Mpx ».
export const joli = (v: string) => v
  .replace(/(\d)\s*TB\b/g, "$1 To").replace(/(\d)\s*GB\b/g, "$1 Go").replace(/(\d)\s*MB\b/g, "$1 Mo")
  .replace(/^(\d+(?:\.\d+)?)\s*(?:in|inch|")$/i, (_, n) => `${n.replace(".", ",")}″`)
  .replace(/(\d)\s*Mega ?pixels?\b/gi, "$1 Mpx").replace(/^(\d+)\.(\d+)(\s|$)/, "$1,$2$3");
// Couleur du catalogue bol : la capacité s'y glisse parfois devant (« 512 Go Wit ») et le mot reste en néerlandais. Sur le site belge et français :
// capacité retirée, couleur traduite (config/noms-nl, couleursFr). fr = false sur le site néerlandais, qui garde le mot d'origine.
export const couleur = (v: string, fr = true) => { const t = v.replace(/^\s*\d+\s*(?:Go|GB|To|TB)\s+(?=\p{L})/iu, ""); return fr ? couleursFr(t) : t; };
const sans = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
// Les caractéristiques à montrer en premier : celles du rayon trouvées dans la fiche, puis les communes (puissance, poids…).
// Site néerlandais : la fiche technique est relevée en français (catalogue bol lu en français, flux français). Une valeur n'y est gardée que si elle se lit
// dans les deux langues : oui / non et couleur simple, rendus par TRAD (ces libellés sont traduits avec le reste du site) ; chiffres et unités courtes
// (« 256 Go », « 5000 mAh », « 120 Hz ») ; nom propre d'une caractéristique qui n'en porte que (processeur, système, dalle…). Tout le reste est écarté
// (« Rouge bordeaux », « 30 heures », « Sans fil »).
const TRAD: Record<string, string> = { oui: "Oui", non: "Non", noir: "Noir", blanc: "Blanc", gris: "Gris", bleu: "Bleu", rouge: "Rouge", vert: "Vert", jaune: "Jaune", rose: "Rose", argent: "Argent", orange: "Orange", violet: "Violet", beige: "Beige", marron: "Marron" };
const FRANCAIS = /[àâçéèêëîïôùûüœ]|\b(oui|non|avec|sans|et|ou|de|du|des|le|la|les|un|une|en|par|pour|sur|pas|aucune?|inclus|pouce(s)?|heures?|jours?|ans?|noir|blanc|gris|bleu|rouge|vert|jaune|rose|argent|or|classe|type|fil|oreille|tactile|couleurs?)\b/i;
const NOMS = new Set<Cle>([PROC, OS, DALLE, GPU, RESOL, CONNEX]);
const dansLesDeuxLangues = (c: Cle, v: string): string | null => {
  const t = TRAD[v.trim().toLowerCase()]; if (t) return t;
  if (FRANCAIS.test(v)) return null;
  return NOMS.has(c) || /^[A-G]\+{0,3}$/.test(v.trim()) || (/\d/.test(v) && (v.match(/[A-Za-zÀ-ÿ]+/g) ?? []).every((m) => m.length <= 4)) ? v : null;
};
// neutre : site néerlandais, seulement les valeurs lisibles dans les deux langues.
export function cles(cat: string, s: Specs | null, n = 8, neutre = false): [string, string][] {
  if (!s?.g?.length) return [];
  const tout = s.g.flatMap(([, l]) => l).map(([k, v]) => [sans(k), v] as const), out: [string, string][] = [], vus = new Set<string>();
  for (const c of [...(PAR[cat] ?? []), ...COMMUNS]) {
    const [lib, re, ex] = c;
    if (out.length >= n || vus.has(lib)) continue;
    const t = tout.find(([k, v]) => re.test(k) && !ex?.test(k) && v.length <= 80), x = t ? (c === COUL ? couleur(joli(t[1]), !neutre) : joli(t[1])) : null, v = x ? (neutre ? dansLesDeuxLangues(c, x) : x) : null;
    if (v) { out.push([lib, v]); vus.add(lib); }
  }
  return out;
}

// Valeur chiffrée d'une caractéristique clé (filtres des rayons) : Go pour la mémoire et le stockage (1 To = 1 024 Go), mAh pour la batterie.
export function mesure(p: Pick<Product, "gtin" | "category">, lib: "Stockage" | "Mémoire vive" | "Batterie"): number | null {
  const v = cles(p.category, specs(p), 12).find(([k]) => k === lib)?.[1]; if (!v) return null;
  const m = v.replace(/\s/g, "").match(/^(\d+(?:[.,]\d+)?)(to|tb|go|gb|mo|mb|mah)?/i); if (!m) return null;
  const n = Number(m[1].replace(",", ".")), u = (m[2] ?? "").toLowerCase();
  if (lib === "Batterie") return u === "mah" || (!u && n >= 500) ? n : null;
  return u === "to" || u === "tb" ? n * 1024 : u === "go" || u === "gb" ? n : null;
}

// Code-barres pour les données lues par Google : treize chiffres. Les flux perdent les zéros de tête (« 45496337506 »).
export const gtin13 = (g?: string | null): string | undefined => g && /^\d{8,13}$/.test(g) ? g.padStart(13, "0") : undefined;
