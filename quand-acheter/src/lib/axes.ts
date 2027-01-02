// Lit un nom de produit : le modèle d'un côté, ce qui change d'une version à l'autre de l'autre.
export type Axe = "Taille" | "Écran" | "Stockage" | "Connexion" | "Puce" | "Clavier" | "Couleur" | "Bracelet" | "Tour de poignet" | "Conditionnement";
export type Lu = { base: string; axes: Partial<Record<Axe, string>> };
export const ORDRE: Axe[] = ["Taille", "Écran", "Puce", "Stockage", "Connexion", "Conditionnement", "Couleur", "Bracelet", "Tour de poignet", "Clavier"];
const C1 = "noir|noire|blanc|blanche|gris|grise|argent|argenté|bleu|bleue|rouge|vert|verte|rose|or|violet|violette|mauve|orange|beige|crème|jaune|titane|titanium|bordeaux|graphite|anthracite|minuit|bronze|menthe|turquoise|brun|cerise|acier|inox|naturel|lavande|chrome|ivoire|sable|corail|lilas|taupe|kaki|saumon|céramique|cuivre|champagne|perle|prune|moka|mocca|granite|granit|indigo|fuchsia|olive|marine|black|white|grey|gray|silver|blue|green|red|pink|gold|cream|mint|navy|purple|yellow|sand|copper|zwart|wit|grijs|graphit|obsidian|porcelain";
const C2 = "lumière stellaire|bleu nuit|noir absolu|gris sidéral|vert d[´'’]eau|bleu azur";
const C3 = "sidéral|clair|claire|foncé|foncée|sombre|naturel|nuit|mat|matte|brillant|stellaire|pastel|poudré|cosmique|glacé|ciel|minéral|royal|profond|marine|somptueux|brilliant|aluminium|menthe|rosé|toscane|champagne|métal|métallisé|chaud|lumière";
// Couleurs des noms de marchands absentes de la première liste (relevé du 1/01/2027 sur tout le catalogue) : « iPhone 17 Sage », « Black PXM », « Cobalt Violet »
// étaient lus comme des modèles à part. AVANT : nuance anglaise placée devant la couleur.
const C4 = /^(?:sage|sauge|salie|marron|charcoal|creme|brown|starlight|lila|lavender|lavanda|midnight|burgundy|brume|walnut|lavendel|mistblauw|violeta|cobalto|pistacho|pistache)$/i, AVANT = /^(?:cosmic|kosmisch|donker|licht|diep|zacht|mist|desert|natural|dark|light|soft|deep|space|sky|cobalt|crimson|pearl|nordic|bone|petrol|shadow|orient|sapphire)$/i;
const COUL = { test: (x: string) => BASE.test(x) || C4.test(x) }, BASE = new RegExp(`^(?:${C2}|${C1})$`, "i"), SUITE = new RegExp(`^(?:${C3}|${C1}|sideral|désert|desert|natural|jais|pêche)$`, "i");
const SYN: Record<string, string> = { sage: "sauge", starlight: "stellaire", midnight: "minuit", burgundy: "bordeaux", brown: "brun", lavender: "lavande", lavanda: "lavande", lila: "lilas", violeta: "violet", cobalto: "cobalt", pistacho: "pistache", creme: "crème", sideral: "sidéral", jet: "noir" };
const FR: Record<string, string> = { black: "noir", white: "blanc", grey: "gris", gray: "gris", silver: "argent", blue: "bleu", green: "vert", gold: "or", red: "rouge", pink: "rose", cream: "crème", mint: "menthe", navy: "marine", purple: "violet", yellow: "jaune", sand: "sable", copper: "cuivre", zwart: "noir", wit: "blanc", grijs: "gris", titanium: "titane" };
const CODE = /^(?=.*\d)[A-Z0-9][A-Z0-9./-]{4,}$/;
const MODE: Record<string, string[]> = { // rayon -> lectures permises
  "montres-connectees": ["mm", "co", "br"], smartphones: ["go", "co"], tablettes: ["go", "co", "po"], "ordinateurs-portables": ["go", "po", "cl", "pu"], televiseurs: ["tv"], consoles: ["go"],
  "litieres-chat": ["kg", "nc"], "croquettes-chat": ["kg", "nc"], "croquettes-chien": ["kg", "nc"], "patees-chat": ["kg", "nc"], "cartes-memoire": ["go"], stockage: ["go"], "jeux-pc": ["rien"],
};
// « S26+ » garde son « + » : c'est un autre modèle que le S26.
const net = (t: string) => t.replace(/(?:\s\|)+(?=\s\||\s*$)/g, "").replace(/\s+/g, " ").replace(/\s+([,)])/g, "$1").replace(/\(\s*\)/g, " ").replace(/^[\s,/+–-]+|(?:[\s,/–-]|(?<![a-z0-9])\+)+$/gi, "").trim();
export function lire(name: string, cat: string): Lu {
  const m = MODE[cat] ?? [], axes: Lu["axes"] = {}; let t = name.replace(/\s+/g, " ").replace(/ PXM\b/, "").replace(/\u00edndigo/gi, "indigo").replace(/\bvioleta cobalto\b/i, "cobalt violet").replace(/\b(noir|jet) de jais\b/i, "$1 jais").trim();
  if (m.includes("rien")) return { base: t, axes };
  const prend = (a: Axe, re: RegExp, f: (x: RegExpMatchArray) => string) => { const x = t.match(re); if (!x) return false; axes[a] = f(x); t = net(t.replace(re, " ")); return true; };
  if (m.includes("mm")) prend("Taille", /\b(\d{2}) ?mm\b/i, (x) => `${x[1]} mm`);
  if (m.includes("br")) {
    prend("Connexion", /\b(?:4G|5G|LTE|Cellular)\b/i, () => "Avec 4G"); axes.Connexion ??= "Sans 4G";
    if (/^Apple Watch/i.test(t)) { prend("Tour de poignet", /\s(S\/M|M\/L|S|M|L)$/, (x) => x[1]); prend("Bracelet", /\s((?:Bracelet|Boucle) [A-ZÉÀa-zéèô]+)\b/, (x) => x[1].replace(/^Bracelet (\w)/, "$1")); t = net(t.replace(/\bAluminium\b/i, " ")); }
  }
  if (m.includes("pu")) prend("Puce", /\s*\((CPU[^)]*)\)/i, (x) => x[1]);
  if (m.includes("co") && cat !== "montres-connectees") {
    if (cat === "tablettes") { prend("Connexion", /\bWi-?fi \+ (?:4G|5G|Cellular)\b|\b(?:4G|5G|Cellular)\b/i, () => "Wifi et 5G") || prend("Connexion", /\bWi-?fi\b/i, () => "Wifi"); axes.Connexion ??= "Wifi"; }
    else { prend("Connexion", /\b5G\b/, () => "5G") || prend("Connexion", /\b4G\b/, () => "4G"); axes.Connexion ??= "4G"; }
  }
  // Noms bol : « S26 Plus 5G 12GB 512GB 6.7" », « S26+, Téléphone mobile, 6,7 pouces, 256 GB 12 GB RAM ». La mémoire vive n'est pas le stockage ; écran et genre ne changent pas de modèle.
  // Un nom qui commence par l'écran ne dit pas quel téléphone c'est : on n'y touche pas.
  if (cat === "smartphones" && !/^[\d.,]+ ?(?:pouces?|''|")/i.test(t)) {
    if (/\b(?:32|64|128|256|512) ?(?:Go|GB)\b|\b[12] ?(?:To|TB)\b/i.test(t)) t = net(t.replace(/(?<![\/+] ?)\b(?:[2-9]|1[0-8]|24) ?(?:Go|GB)(?: ?RAM)?\b(?! ?[\/+])/i, " "));
    t = net(t.replace(/,? ?\bTéléphone mobile\b/i, " ").replace(/,? ?\b[4-8][.,]\d{1,2} ?(?:pouces?\b|''|")/i, " ").replace(/(?:\s,)+(?=\s|,|$)/g, ","));
  }
  if (m.includes("go")) prend("Stockage", /\b(\d+) ?(Go|To|GB|TB)(?: ?\/ ?(\d+) ?(Go|To|GB|TB))?(?: (?:SSD|RAM))?\b/i, (x) => { const u = (s0: string) => { const s = s0[0] + s0.slice(1).toLowerCase(); /* « 2 TO » et « 2 To » : un seul choix de stockage */ return s.replace(/B$/i, "o").replace(/^g/, "G").replace(/^t/, "T"); }; return `${x[1]} ${u(x[2])}${x[3] ? ` / ${x[3]} ${u(x[4])}` : ""}`; });
  if (m.includes("po")) prend("Écran", /\b(\d{1,2}(?:[.,]\d)?) ?(?:pouces?\b|''|")/i, (x) => `${x[1]}"`);
  if (m.includes("cl")) prend("Clavier", /\b(AZERTY|QWERTY)\b/i, (x) => x[1].toUpperCase());
  if (m.includes("tv")) prend("Écran", /\b(\d{2,3}) ?(?:pouces\b|")/i, (x) => `${x[1]}"`) || prend("Écran", /(?<=\s)(\d{2,3})(?=(?:OLED|PUS|PML|MLED|[A-Z]\d)[A-Z0-9]*\b)/, (x) => `${x[1]}"`) || (/\b(QE|UE|TQ|GQ)\d{2}/.test(t) && prend("Écran", /(?<=\b(?:QE|UE|TQ|GQ))(\d{2})/, (x) => `${x[1]}"`));
  if (m.includes("kg")) prend("Conditionnement", /\b((?:\d+ ?x ?)?\d+(?:[.,]\d+)? ?(?:kg|l|litres?|g))\b/i, (x) => x[1].replace(/ ?x ?/, " x ").replace(/(\d) ?(kg|l|g)\b/i, "$1 $2"));
  // Couleur : une suite de mots de couleur, jamais le début du nom ; un code de référence peut la suivre.
  if (cat !== "televiseurs" && !m.includes("nc")) {
    const w = t.replace(/ ?\/ ?/g, "/").split(" "); let end = w.length;
    // « … Noir (2024) » et « … White 18590B »
    let queue = ""; if (/^\(20\d\d\)$/.test(w[end - 1])) queue = w[--end]; else if (end > 3 && CODE.test(w[end - 1]) && w[end - 2].split("/").every((x) => COUL.test(x))) end--;
    let k = end; const ok = (x: string, p?: string) => x.split("/").every((y) => COUL.test(y) || SUITE.test(y)) && (x.split("/").some((y) => COUL.test(y)) || !!p);
    while (k > 1 && ok(w[k - 1], w[k - 2])) k--;
    while (k < end && !w[k].split("/").some((y) => COUL.test(y)) && !/^lumière$/i.test(w[k])) k++;
    // Le premier mot retiré doit être une couleur, et il doit rester un vrai nom.
    if (k < end && k > 2 && AVANT.test(w[k - 1])) k--;
    if (k < end && k >= 2) { axes.Couleur = w.slice(k, end).join(" ").replace(/\//g, " / ").toLowerCase().split(" ").map((x) => FR[x] ?? SYN[x] ?? x).join(" ").replace("noir jais", "noir de jais").replace(/^./, (x) => x.toUpperCase()); t = net([...w.slice(0, k), queue].filter(Boolean).join(" ")); }
  }
  return { base: net(t), axes };
}
// « S26 Plus » chez Coolblue, « S26+ » chez bol : un seul modèle.
export const plus = (cat: string, b: string) => cat === "smartphones" || cat === "tablettes" ? b.replace(/(?<=\b[a-z]{0,2}\d{1,3}) plus\b/, "+") : b;
export const cle = (cat: string, brand: string | null | undefined, l: Lu) => `${cat}|${(brand ?? "").toLowerCase().replace(/ by anker/, "")}|${plus(cat, l.base.toLowerCase()).normalize("NFD").replace(/[^a-z0-9"+]+/g, " ").trim()}`;
// Fiches dont le nom complet est le même et dont rien ne dit ce qui change (bol : couleur ou taille absente du nom). Une seule carte pour elles : 556 modèles
// occupaient 1 318 cartes identiques le 1/01/2027. Le nom doit désigner un vrai modèle : un chiffre, et 30 caractères ou deux magasins ; les prix restent à 30 % près (au-delà : une batterie ou deux, un coffret).
export const jumelles = (l: { name: string; price: number; merchant: string }[]) => { const ps = l.map((x) => x.price); return l.every((x) => /\d/.test(x.name) && (x.name.length >= 30 || new Set(l.map((y) => y.merchant)).size > 1)) && Math.max(...ps) <= 1.3 * Math.min(...ps); };
// bol coupe les noms longs : l'adresse de la page garde la capacité, la taille ou le nombre de batteries. Deux adresses aux nombres différents sont deux produits
// (clé USB de 32 Go et de 1 To, matelas de 11 et de 21 cm, sous le même nom affiché). Vide pour les autres magasins, dont l'adresse porte un numéro interne.
export const chiffres = (url: string) => [...new Set(/bol\.com\/.*?\/p\/([^/]+)/.exec(url)?.[1].match(/\d+/g) ?? [])].sort().join(" ");
// « Orange » chez un magasin et « Orange cosmique » chez un autre : la même couleur, si une seule nuance existe et si aucun magasin ne vend les deux.
export function unirCouleurs(l: [string | undefined, string][]): Record<string, string> {
  const c = [...new Set(l.map(([x]) => x).filter((x): x is string => !!x))], chez = (x: string) => new Set(l.filter(([y]) => y === x).map(([, m]) => m)), out: Record<string, string> = {};
  for (const x of c) { const longs = c.filter((y) => y.startsWith(`${x} `) || y.endsWith(` ${x.toLowerCase()}`)); if (longs.length === 1 && ![...chez(x)].some((m) => chez(longs[0]).has(m))) out[x] = longs[0]; }
  return out;
}
