// Textes repris des catalogues et des flux des magasins (description, caractéristiques) : nettoyage avant affichage.
// Sans import : utilisable partout et mesurable hors du site (node src/lib/texte-flux.ts ne dépend de rien).
const ENTITES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: "\u00a0", euro: "€", deg: "°", laquo: "«", raquo: "»", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", hellip: "…", ndash: "–", mdash: "—", times: "×", oelig: "œ", OElig: "Œ", reg: "®", trade: "™", copy: "©", sup2: "²", sup3: "³", micro: "µ", frac12: "½", middot: "·", bull: "•" };
const ACCENTS: Record<string, string> = { grave: "\u0300", acute: "\u0301", circ: "\u0302", tilde: "\u0303", uml: "\u0308", cedil: "\u0327", ring: "\u030a" };
// Entités HTML laissées telles quelles par un flux (« al&eacute;atoire », « &#233; », « &amp; ») : rendues en caractères. Une entité inconnue reste.
export const decoder = (t: string) => t.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z][a-z0-9]{1,9});/gi, (m, e: string) => {
  if (e[0] === "#") { const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1)); return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : m; }
  if (ENTITES[e]) return ENTITES[e];
  const a = e.match(/^([a-z])(grave|acute|circ|tilde|uml|cedil|ring)$/i);
  return a ? (a[1] + ACCENTS[a[2].toLowerCase()]).normalize("NFC") : m;
});
// (Listes écrites en expressions régulières : scripts/nl.mjs ne traduit pas les expressions régulières, il traduirait une chaîne de mots.)
// Mots-outils qui n'existent que dans une des deux langues (« de », « en », « met », « van », « of », « is », « op » sont écartés : français, anglais ou ambigus),
// plus des mots courants des fiches en style télégraphique (« Aantal spelers : 4 », « Capaciteit : 128 GB »), qui n'ont pas de mots-outils.
const MOTS_NL = /^(als|altijd|ben|bij|bijvoorbeeld|daardoor|dankzij|dat|deze|die|dit|door|een|elke|geen|heb|hebben|heeft|het|hierdoor|je|jouw|kan|kun|kunt|maar|meer|met|naar|niet|nog|onze|ook|tijdens|tot|uit|uw|voor|waardoor|waarmee|wel|wij|worden|wordt|zeer|zijn|zodat|zonder|zowel|aanbevolen|aansluitingen|aantal|bekijk|bevat|breedte|capaciteit|draadloos|eenvoudig|gebruik|geheugen|geleverd|geschikt|geslacht|gewicht|hoogte|jaar|kaart|kleur|leeftijd|mogelijk|nieuwe|omschrijving|schokbestendig|speelgoed|spelers|stuks|uitgerust|verschillende|waterdicht)$/;
const MOTS_FR = /^(au|aussi|aux|avec|avoir|ce|ces|cette|chez|comme|dans|des|du|elle|entre|est|et|grâce|il|la|le|les|mais|ne|notre|nous|ont|ou|par|pas|peut|plus|pour|que|qui|sa|sans|se|ses|son|sont|sur|tout|très|un|une|vos|votre|vous|être)$/;
// Texte rédigé en néerlandais ? Compte les mots-outils des deux langues. Seuil prudent (au moins 3 mots-outils néerlandais, 8 % des mots, et deux fois
// plus que de français) : dans le doute le texte est gardé. Un texte de moins de 6 mots n'est jamais jugé (noms de produits, valeurs courtes).
export function neerlandais(t: string): boolean {
  const mots = t.toLowerCase().match(/[a-zà-ÿ]+/g) ?? []; if (mots.length < 6) return false;
  let nl = 0, fr = 0; for (const m of mots) { if (MOTS_NL.test(m)) nl++; else if (MOTS_FR.test(m)) fr++; }
  return nl >= 3 && nl >= mots.length * 0.08 && nl > fr * 2;
}
// Valeur courte d'une fiche technique restée en néerlandais sur le site français (« Geen batterij », « Niet van toepassing », « Ja ») : la ligne n'est pas montrée.
export const valeurNl = (v: string) => /^(geen|niet|ja|nee|zonder|onbekend|inclusief|exclusief)\b/i.test(v.trim()) || neerlandais(v);
// Description d'un magasin : les titres collés à la phrase suivante (« …à portée de mainUne montre », « …dédié.Les recettes ») reprennent leur coupure,
// et un texte arrêté au milieu d'une phrase (les flux sont coupés à 1 500 signes) finit à sa dernière phrase entière. Rien n'est ajouté ni réécrit.
const DEBUT = /(?<=[a-zà-ÿ]{3}|[a-zà-ÿ]{2}»|[A-Z]{2}|\d|Hz|Go|To)(?=(?:Une?|Les?|La|Des|Du|En|Au|Avec|Pour|Vous|Votre|Vos|Cette?|Grâce|Il|Elle|Sans|Son|Sa|Ses)\s|(?:L|D|C|Qu)['’][a-zà-ÿ])/g;
export function phrases(t: string): string {
  const x = t.replace(/(?<=[a-zà-ÿ»)]{2}[.!?])(?=[A-ZÀ-Þ][a-zà-ÿ'’ ])/g, " ").replace(DEBUT, "\n").replace(/(?<![\d ]|\d )(\s\d{1,2}) (\d)(?= pouces)/g, "$1,$2").trimEnd();
  if (x.length < 400 || /[.!?…:;)»”"]$/.test(x)) return x;
  const i = Math.max(...[...x.matchAll(/[.!?…](?=\s)/g)].map((m) => m.index + 1), x.lastIndexOf("\n"));
  return i > x.length * 0.5 ? x.slice(0, i).trimEnd() : `${x.slice(0, x.lastIndexOf(" ")).replace(/[\s,;:–-]+$/, "")}…`;
}
