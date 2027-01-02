// Lit le nom d'une cartouche : ce qu'il y a dans la boîte (teintes, nombre), la capacité, l'origine et la référence.
// Seul le nom sert de source : rien n'est deviné quand le nom ne le dit pas.
export type Teinte = "K" | "C" | "M" | "Y" | "CMY" | "G" | "R" | "PK";
export type Genre = "encre" | "bouteille" | "toner" | "piece";
export type Cap = "std" | "xl" | "xxl";
export type Cartouche = { genre: Genre; teintes: Teinte[]; n: number; cap: Cap; compatible: boolean; imprimante: string; ref: string | null; refs: string[]; series: string[] };

// HP : références jet d'encre dont la couleur tient dans une seule cartouche trois couleurs.
const TRI_HP = new Set(["62", "300", "301", "302", "303", "304", "305", "308", "350", "351", "652", "653", "302/304"]);
const MARQUES = ["HP", "Canon", "Epson", "Brother", "Samsung"];
const t4 = (_: Genre): Teinte[] => ["K", "C", "M", "Y"];
const mot = (t: string, re: RegExp) => re.test(t);

// Pièce d'usure (tambour, courroie, récupérateur) ou kit photo : pas d'encre à comparer.
const PIECE = /\b(drum|drumunit|tambour|waste|imag\.?\s?uni)|\bBU ?\d|\bBU\d|\bDR ?\d|\bWT ?\d|MLT-R\d|CE314A|\bTZE|\bKP\d|\bRP-\d|\bkit\b/i;
const TONER = /toner|\bTN[- ]?\d|CLT-[CMYKP]|MLT-D|\b\d{2,3}[AXH]\b|\b(?:C[BEF]|Q|W)\d{3,4}[AX]\b|\bHP\d{2,3}[AX]\b|\b\d{3} A\b|Canon (?:0\d\d|7\d\d)/i;
const BOUTEILLE = /ecotank|bottle|refill|smart tank|\bGI-?\d/i;

// Une lecture par nom : les filtres, la carte et le bloc du haut la demandent plusieurs fois.
const vu = new Map<string, Cartouche>();
export const lire = (name: string, brand?: string | null): Cartouche => { const k = `${brand ?? ""}|${name}`; let x = vu.get(k); if (!x) { x = lu(name, brand); vu.set(k, x); } return x; };
function lu(name: string, brand?: string | null): Cartouche {
  const t = name.replace(/\s+/g, " ").trim();
  const compatible = /^inkline\b/i.test(t) || /^inkline$/i.test(brand ?? "");
  const imprimante = MARQUES.find((m) => new RegExp(`\\b${m}\\b`, "i").test(compatible ? t.replace(/^inkline\s*/i, "") : (brand ?? t.split(" ")[0]))) ?? brand ?? "";
  const genre: Genre = PIECE.test(t) ? "piece" : BOUTEILLE.test(t) ? "bouteille" : TONER.test(t) ? "toner" : "encre";
  // Capacité : XL, XXL ; pour le toner, les suffixes X (HP), H (Canon), L et U (Samsung).
  const cap: Cap = /XXL|MLT-D\d+U\b/i.test(t) ? "xxl" : /XL\b|XL[/ +]|\bH?XL|\b\d{2,3}X\b|\b(?:C[EF]|W)\d{3,4}X\b|HP\d{2,3}X\b|\b0\d\dH\b|\b(?:CLT-[CMYK]\d{3}|MLT-D\d{3,4})L\b|Black High Capa/i.test(t) ? "xl" : "std";
  const ref = reference(t, imprimante, genre), refs = ref ? autres(t, ref) : [], series = [...new Set(refs.map(serie))];
  if (genre === "piece") return { genre, teintes: [], n: 1, cap, compatible, imprimante, ref, refs, series };
  const tri = imprimante === "Canon" ? /\bCL[- ]?\d/i.test(t) : imprimante === "HP" && genre === "encre" && !!ref && TRI_HP.has(ref.replace(/^HP /, ""));
  // Couleurs nommées une à une.
  const s: Teinte[] = [];
  const noir = mot(t, /\b(black|noir|bk|bl|pgbk)\b|\bPGI?[- ]?\d{2,3}|\d(BK)\b|-K\d|\bB\+/i);
  const photo = mot(t, /photo black|light black/i);
  const troisC = mot(t, /\b3 ?(col(?:ou)?rs?|cl|col\.?)\b|\b3cl\b|\+ ?3 ?cl|\bcolou?rs?\b|\bcolor\b|\bcl\b|\bCL[- ]?\d{2,3}|\+c\b|CH56[24]/i);
  if (photo) s.push("PK"); else if (noir) s.push("K");
  if (mot(t, /\bcyaa?n\b|\bcy\b|\bCN\b|\d{3}C\b|CLT-C|\bC\d{4}A\b(?=.*cyan)/i)) s.push("C");
  if (mot(t, /\bmagent?a?\b|\d{3}M\b|CLT-M/i)) s.push("M");
  if (mot(t, /\byellow\b|\d{3}Y\b|CLT-Y|\bY yellow/i)) s.push("Y");
  if (mot(t, /\bgr[ea]y\b|\bGY\b/i)) s.push("G");
  if (mot(t, /\bred\b/i)) s.push("R");
  if (/CMYK|CLT-P\d/i.test(t)) s.splice(0, s.length, ...t4(genre));
  else if (troisC && !s.some((x) => x === "C" || x === "M" || x === "Y")) s.push(...(tri ? ["CMY" as const] : ["C" as const, "M" as const, "Y" as const]));
  // Nombre annoncé : « Pack X4 », « 5 Pack », « 2PACK », « Twinpack », « 4 Colors », « 3 Pack ».
  const dit = t.match(/\bpack ?x ?(\d)\b|\b(\d) ?pack\b|\bx ?(\d)\b|\b(\d)x\b|\((\d) pack\)|pack (\d) colou?rs|\b(4) cl\b/i);
  let n = dit ? Number(dit.slice(1).find(Boolean)) : /twin ?pack/i.test(t) ? 2 : 0;
  // Un pack sans couleur nommée : noir et couleurs.
  if (!s.length && (n || /multi ?pack|\bpack\b|VAL\b/i.test(t))) {
    if (tri || TRI_HP.has(ref?.replace(/^HP /, "") ?? "")) s.push("K", "CMY");
    else if (n === 5 || /Epson 202 XL Multipack/i.test(t)) s.push(...(imprimante === "Epson" ? ["K", "PK", "C", "M", "Y"] as Teinte[] : ["K", "K", "C", "M", "Y"] as Teinte[]));
    else if (n === 3 && genre === "toner") s.push("C", "M", "Y");
    else if (n !== 2 && (n === 4 || /multi ?pack|\bpack\b|VAL\b/i.test(t))) s.push(...t4(genre));
  }
  // Canon : noir pigmenté PGI et pack CLI noir, cyan, magenta, jaune.
  if (imprimante === "Canon" && /PGI ?\d+.*CLI ?\d+.*pack/i.test(t) && n < 5) { n = 5; s.splice(0, s.length, "K", "K", "C", "M", "Y"); }
  // Paquet de cartouches identiques : « Twinpack » noir, « 2PACK » d'un seul ton.
  if (n > s.length && s.length === 1) s.push(...Array(n - 1).fill(s[0]));
  if (n > s.length && n === 5 && s.length >= 2) { const base: Teinte[] = imprimante === "Epson" ? ["K", "PK", "C", "M", "Y"] : ["K", "K", "C", "M", "Y"]; s.splice(0, s.length, ...base); }
  if (n > s.length && n === 4 && s.length >= 2 && !s.includes("CMY")) s.splice(0, s.length, ...t4(genre));
  // Toner, encre noire : sans couleur nommée, c'est du noir.
  if (!s.length && (genre === "toner" || /\bPG[I]?[- ]?\d|\bT\d{3}1\b|T0711|Pgbk/i.test(t))) s.push("K");
  if (!n) n = s.length;
  return { genre, teintes: s, n: s.length ? Math.max(n, s.length) : n, cap, compatible, imprimante, ref, refs, series };
}

// Référence commune aux cartouches d'une même imprimante : « HP 305 », « Canon PG-545 », « Epson 603 », « Brother TN-243 ».
const EPSON_SERIE: Record<string, string> = { "12": "12", "16": "16", "18": "18", "24": "24", "26": "26", "29": "29", "33": "33" };
export function reference(name: string, imprimante: string, genre: Genre): string | null {
  const t = name.replace(/^inkline\s*/i, "").replace(/\s+/g, " ");
  if (/\b(?:CLT|MLT)-/i.test(t)) { const s = t.match(/\b(CLT|MLT)-([CMYKPWDR])?(\d{3,4})/i); return s ? `Samsung ${s[1].toUpperCase()}-${s[3]}` : null; }
  if (genre === "piece" && !/drum|tambour|\bDR|\bBU|\bWT|waste/i.test(t)) return null;
  if (imprimante === "HP") {
    const code = t.match(/\bN\.?\s?(?:HP)?(\d{2,3}[AX]?)\b|\bHP ?(\d{2,3}[AX]?)\b(?! ?\/ ?\d)|^HP (?:Pack |Toner )?(\d{2,3}(?:\/\d{3})?)(?=XL\b|[AX]?\b| XL)/i);
    if (/302\/304|302XL\/304XL/i.test(t)) return "HP 302/304";
    if (/^HP Pack (\d{3})/i.test(t)) return `HP ${t.match(/^HP Pack (\d{3})/i)![1]}`;
    let v = code?.slice(1).find(Boolean) ?? t.match(/\b(\d{2,3})(?:XL|[AX])?\b/)?.[1];
    if (!v) { const c = t.match(/\b(?:C[BEF]|Q|W)(\d{3,4})[AX]\b/i); return c ? `HP ${c[0].toUpperCase()}` : null; }
    v = v.toUpperCase().replace(/X$/, "A");
    return `HP ${genre === "toner" || genre === "piece" ? v.replace(/^(\d+)$/, "$1A") : v.replace(/A$/, "")}`;
  }
  if (imprimante === "Canon") {
    const pg = t.match(/\b(PGI|PG|CLI|CL|GI)[- ]?(\d{2,3})/i);
    if (pg) { const p = pg[1].toUpperCase(), n = pg[2]; return p === "GI" ? `Canon GI-${n}` : `Canon ${p}-${n}`; }
    // Compatibles : « Canon 550 XL + 551 XL » est la paire PGI-550 et CLI-551.
    const paire = t.match(/\b(5\d0)(?:XXL|XL)?\b.*\b5\d1/); if (paire) return `Canon PGI-${paire[1]}`;
    if (/\b\d{3} Pgbk\b/i.test(t)) return `Canon PGI-${t.match(/(\d{3}) Pgbk/i)![1]}`;
    const nu = t.match(/\bCanon (?:Pack )?(\d{3})(?:H|XL|XXL|BK|C|M|Y)?\b/i) ?? t.match(/\b(\d{3})(?:XXL|XL)?\b/);
    return nu ? `Canon ${nu[1]}` : null;
  }
  if (imprimante === "Epson") {
    const tt = t.match(/\bT(\d{2})(\d{2})(\d{2})?\b/i) ?? t.match(/\bT(\d{2})(\d)\b/i);
    if (tt && tt[0].length >= 5) { const s = EPSON_SERIE[tt[1]]; return s ? `Epson ${s}` : `Epson T${tt[1]}${tt[2][0]}`; }
    if (tt) return `Epson ${tt[1]}${tt[2]}`;
    const nu = t.match(/\b(\d{2,3})(?:XL)?\b/);
    return nu ? `Epson ${nu[1]}` : null;
  }
  if (imprimante === "Brother") {
    const b = t.match(/\b(TN|LC|DR|BU|WT|TZE)[- ]?(\w*?\d{3,4})(?=XXL|XL|BK|CL|C\b|M\b|Y\b|VAL|CMYK|\b)/i) ?? t.match(/\b(DR)\w* ?(\d{3,4})/i);
    return b ? `Brother ${b[1].toUpperCase()}-${b[2].toUpperCase()}` : null;
  }
  if (imprimante === "Samsung") {
    const s = t.match(/\b(CLT|MLT)-([CMYKWDR])?(\d{3,4})/i);
    return s ? `Samsung ${s[1].toUpperCase()}-${s[3]}` : null;
  }
  return null;
}

// Les références que le nom cite : « HP 302/304 » vaut pour les deux, « PG545XL/CL546 » aussi.
function autres(t: string, ref: string): string[] {
  const l = [ref];
  if (ref === "HP 302/304") return ["HP 302", "HP 304"];
  const cl = t.match(/\/\s?(CLI?)[- ]?(\d{2,3})|\+\s?(CLI?) ?(\d{2,3})/i); if (cl && ref.startsWith("Canon")) l.push(`Canon ${(cl[1] ?? cl[3]).toUpperCase()}-${cl[2] ?? cl[4]}`);
  const hp = t.match(/^HP Pack \d{3} .*\+ ?(\d{3})/i); if (hp) l.push(`HP ${hp[1]}`);
  const ep = t.match(/Epson .*\b(\d{3})\/(\d{3})\b/i); if (ep && ref.startsWith("Epson")) l.push(`Epson ${ep[2]}`);
  return [...new Set(l)];
}
// Série : les références qui vont dans la même imprimante. Canon PG-545 et CL-546, PGI-550 et CLI-551 ; HP 950 et 951.
export function serie(ref: string): string {
  const c = ref.match(/^Canon (CLI?)-(\d+)$/); if (c) return `Canon ${c[1] === "CLI" ? "PGI" : "PG"}-${Number(c[2]) - 1}`;
  const h = ref.match(/^HP (\d{3})$/); if (h && ["951", "933", "935"].includes(h[1])) return `HP ${Number(h[1]) - 1}`;
  return ref;
}
