// Gros électroménager : ce qu'on peut lire d'un appareil sans fiche technique.
// Le format et la pose viennent du rayon du marchand (adresse de la page), la taille vient du nom ou de la référence.
// Une valeur absente vaut « inconnu » : on ne devine jamais.
type Src = { name: string; url: string; category: string; brand?: string | null };
export type Lu = {
  f?: string; // format : mini, porte, combi, us, armoire, bahut, front, tl (top), four, vapeur, induction, gas, hotte, elec, mix, pl, niche
  pose?: "pl" | "enc"; // pose libre ou encastrable
  cm?: number; // largeur
  kg?: number; // charge de linge
  b?: number; // bouteilles
};
const n = (x: string | undefined) => (x ? parseInt(x, 10) : undefined);
const entre = (v: number | undefined, a: number, b: number) => (v !== undefined && v >= a && v <= b ? v : undefined);
// Le rayon du marchand : la dernière partie de l'adresse avant la référence.
const rayon = (url: string) => url.split("/").slice(-2, -1)[0] ?? "";
// Le nom sans la marque qui l'ouvre : « Smeg SR 964 » se lit « SR 964 ».
const sansMarque = (name: string, brand: string) => (brand && name.toLowerCase().startsWith(brand.toLowerCase() + " ") ? name.slice(brand.length + 1) : name).trim();

// Largeur en cm écrite dans le nom : « 80 cm », « (90cm) », « /A/90 », « Stripe 90 ».
function cmEcrit(t: string) {
  const m = t.match(/\b(\d{2,3}) ?cm\b/i) ?? t.match(/\/[AF]\/(\d{2,3})\b/) ?? t.match(/\bF\/(\d{2,3})\b/) ?? t.match(/\b(?:Stripe|pure|KT) (\d{2,3})\b/i);
  return entre(n(m?.[1]), 35, 130);
}
// Taques : le chiffre qui suit le préfixe de la référence donne la largeur (TO84… = 80 cm, EX975… = 90 cm).
function cmTaque(t: string, gaz: boolean) {
  const sept = (d: string, d2?: string) => { const v = Number(d) * 10; return v === 70 && (gaz || d2 === "5") ? 75 : v; };
  let m = t.match(/\b(?:TO|TII|TI|TN|TK|TT|TH|TCH|HGB|HKB|IBS|CDE|IKE|IKB)([5-9])(\d)/); if (m) return sept(m[1], m[2]);
  m = t.match(/\b(?:EX|ED|EH|EP|PIE|PUG|PVQ|PVS|PVW|PPQ|PCP|PIF|PXE|PXV|PKE|PKF) ?([5-9])(\d|A)/); if (m) return sept(m[1], m[2]);
  m = t.match(/\bNZ([5-9])\d/); if (m) return Number(m[1]) * 10;
  m = t.match(/\b(?:EIT|EIS|LIT|Lit|KGS|KGG|KCC) ?([5-9])(\d)/); if (m) return sept(m[1], m[2]);
  m = t.match(/\bHI(?:I|XI|AL|LL|GG)([5-9])(\d)/); if (m) return sept(m[1], m[2]);
  m = t.match(/\bHA(?:I|MTB|IFB)([5-9])\d/); if (m) return Number(m[1]) * 10;
  m = t.match(/\bSI[BM]?\d([6-9])\d\d/); if (m) return Number(m[1]) * 10;
  m = t.match(/\bS[RE] ?([6-9])\d/); if (m) return Number(m[1]) * 10;
  m = t.match(/\bP[VX]\d([6-9])\d/); if (m) return Number(m[1]) * 10;
  m = t.match(/\bNsl \d(60|75|90)\b/); if (m) return Number(m[1]);
  m = t.match(/\b(?:Pib|CHW|Tkrl|Tgml|Gmal) ?([6-9])/); if (m) return Number(m[1]) * 10;
  m = t.match(/\bHI2([6-9])\d/); if (m) return Number(m[1]) * 10;
  return undefined;
}
// Hottes : AEG DKB6971 = 90 cm, Siemens LC91… = 90 cm, Beko HNS61210 = 60 cm…
function cmHotte(t: string) {
  const d = (m: RegExpMatchArray | null) => (m ? Number(m[1]) * 10 : undefined);
  return d(t.match(/\bD(?:BB|BE|EB|GB|GE|K|KB|KE|PB|PE|UB)\d([5-9])\d/)) ?? d(t.match(/\b(?:LF|EF)[A-Z]\d\d([5-9])[A-Z]/)) ?? d(t.match(/\b(?:BHCB|Cfb|Ctb|Cwb|HNS|Hns) ?([5-9])/))
    ?? d(t.match(/\bD(?:UL|WB|FS)0?([5-9])\d/)) ?? d(t.match(/\bL[UCIRB]([5-9])\d/)) ?? d(t.match(/\bK(?:BT|D|SET|set|T) ?([6-9])/)) ?? d(t.match(/\bHATS([5-9])/))
    ?? d(t.match(/\bC(?:FT|bt) ?([5-9])/)) ?? d(t.match(/\b(?:Akr|Wslk|Whbs) ([5-9])/)) ?? d(t.match(/\bDA \d\d([5-9])0\b/)) ?? d(t.match(/\bH(?:ch|te|ts|ub) ([5-9])[A-Z]/))
    ?? d(t.match(/\b(?:Tht|PHT) ?([5-9])/)) ?? d(t.match(/\bW[OV]([6-9])/)) ?? d(t.match(/\bAKO([6-9])/)) ?? (/\bNK ?24\b/.test(t) ? 60 : undefined);
}
// Cuisinières : 50, 60, 90, 100 ou 110 cm.
function cmCuisiniere(t: string) {
  const m = t.match(/\bTR4?(1[01])\d/) ?? t.match(/\bC(?:PF|X)?([69])/) ?? t.match(/\bTR([69])\d/) ?? t.match(/\bSX([6])/) ?? t.match(/\b(?:Mem |Pro )([9])\d/) ?? t.match(/\bF(?:sm|ss) ([5])/) ?? t.match(/\bFBM([6])/)
    ?? t.match(/\bH(?:KA|KN|LR|K9|L9)/) ?? t.match(/\bC[CIG]B([56])/) ?? t.match(/\bLK[GR]([56])/) ?? t.match(/\bFc[gv] ([6])/) ?? t.match(/\bTCC([5])/) ?? t.match(/\bPECNE([5])/) ?? t.match(/\bPcc ([6])/);
  if (!m) return undefined;
  if (m[1] === undefined) return 60; // Bosch et Siemens HK…, HL… : 60 cm
  return Number(m[1]) * 10;
}
// Charge de linge : écrite (« 9 kg ») ou lue dans la référence de quelques marques.
function kgLinge(t: string) {
  const ec = t.match(/\b(\d{1,2}) ?kg\b/i); if (ec) return entre(n(ec[1]), 5, 20);
  let m = t.match(/\bH(?:W|WD|D)(\d{2,3})[-A-Z]/); if (m) return entre(Number(m[1]) / 10, 5, 15);
  m = t.match(/\b(?:WW|WD|DV|WF)(\d{2})[A-Z]/); if (m) { const v = Number(m[1]); return entre(v >= 60 ? v / 10 : v, 6, 13); }
  m = t.match(/\b(?:WF|WD|DH)\d[A-Za-z](1[0-2]|[6-9])/); if (m) return Number(m[1]);
  m = t.match(/\bFF[a-zA-Z]{0,3} ?(1[01]|[6-9])\d{3}/i); if (m) return Number(m[1]);
  m = t.match(/\bC WD1? (10|[6-9])\dM\b/); if (m) return Number(m[1]);
  m = t.match(/\bTR\d(\d)[A-Z]/); if (m) return m[1] === "0" ? 10 : entre(Number(m[1]), 7, 9);
  m = t.match(/\bL[RFW]{1,2}\d\d[A-Z]{1,2}(\d{3,4})\b/); if (m) { const s = m[1]; return /^1[01]\d\d$/.test(s) ? Number(s.slice(0, 2)) : entre(Number(s[0]), 6, 9); } // « C148 », « Q066 » : illisible
  m = t.match(/\bW\d{1,2}0([6-9])\d/); if (m) return Number(m[1]);
  m = t.match(/\bT\d0([6-9])H/); if (m) return Number(m[1]);
  m = t.match(/\bB1W([6-9])64/); if (m) return Number(m[1]);
  m = t.match(/\bBM3T3([7-9])2/); if (m) return Number(m[1]);
  m = t.match(/\b(?:WE2|TD2)-(\d{1,2})\b/); if (m) return entre(Number(m[1]), 6, 12);
  m = t.match(/\bF[PT]([6-9])(?:WH|\d{3}A)/); if (m) return Number(m[1]);
  m = t.match(/\bPRODHP([6-9])/); if (m) return Number(m[1]);
  m = t.match(/\bTW([6-9])A/); if (m) return Number(m[1]);
  m = t.match(/\bBR ([6-9])N/); if (m) return Number(m[1]);
  return undefined;
}
// Caves à vin : nombre de bouteilles écrit, ou dans la référence (Climadiff, La Sommelière, Haier).
function bouteilles(t: string, brand: string) {
  const ec = t.match(/\b(\d{1,3}) ?bouteilles\b/i); if (ec) return n(ec[1]);
  if (/climadiff|sommeli|haier/i.test(brand)) { const m = t.match(/\b(?:[A-Z]{2,}|Millesime|Reserve)\s?(\d{1,3})(?=[A-Z\s-]|$)/) ?? t.match(/^(\d{1,3}) Silence/); return entre(n(m?.[1]), 6, 320); }
  return undefined;
}

export function lire(p: Src): Lu {
  const r = rayon(p.url), brand = p.brand ?? "", t = sansMarque(p.name, brand);
  const enc = /encastr/i.test(r) || /\bencastrable\b|\bint[ée]grable\b/i.test(p.name), pose: Lu["pose"] = enc ? "enc" : "pl";
  switch (p.category) {
    case "refrigerateurs": {
      const f = /americain|french-door/.test(r) || /\bam[ée]ricain|side.by.side|french door/i.test(p.name) ? "us" : /mini-frigo/.test(r) || /\bmini\b|table.?top/i.test(p.name) ? "mini" : /frigo-congelateur/.test(r) || /combin/i.test(p.name) ? "combi" : /frigo-1-porte/.test(r) ? "porte" : undefined;
      return { f, pose };
    }
    case "congelateurs": return { f: /bahut/.test(r) || /\bbahut\b/i.test(p.name) ? "bahut" : /armoire|petit-congelateur|congelateur-encastrable/.test(r) ? "armoire" : undefined, pose };
    case "lave-vaisselle": {
      const ec = cmEcrit(t), m = t.match(/\b(S[PRMBNXK][A-Z]?|BD[A-Z]{2}|DV[NS]|G\s?\d|GI|GT|GU|FEE|FFB|W\d[FI]|WS[IF]|WI[CO]|WF[CO]|WRIC|DW60)/i)?.[1].toUpperCase() ?? "";
      const cm = ec ?? (/^S[PR]|^BDIS|^DV[NS]|^WS[IF]/.test(m) ? 45 : /^SK/.test(m) ? undefined : m && !/\bSL\b/.test(t) ? 60 : /mini/i.test(t) ? 40 : undefined);
      return { pose, cm, f: cm === 40 ? "compact" : undefined };
    }
    case "lave-linge": return { f: /top/.test(r) || /bovenlader|\btop\b|\bLTR|\bTDLR|\bTW \d|\bPTL|\bTHAS/i.test(t) ? "tl" : "front", kg: kgLinge(t), pose };
    case "seche-linge": case "lave-linge-sechants": return { f: "front", kg: kgLinge(t), pose };
    case "fours": return { f: /vapeur/.test(r) || /\bvapeur\b/i.test(p.name) ? "vapeur" : "four", pose };
    case "taques": {
      const f = /hotte/.test(r) ? "hotte" : /gaz/.test(r) || /\bgaz\b/i.test(p.name) ? "gas" : /induction|modulaire/.test(r) || /induction/i.test(p.name) ? "induction" : undefined;
      return { f, cm: cmEcrit(t) ?? cmTaque(t, f === "gas") };
    }
    case "hottes": return { cm: cmEcrit(t) ?? cmHotte(t) };
    case "cuisinieres": return { f: /mixte/.test(r) ? "mix" : /au-gaz/.test(r) || /\bgaz\b/i.test(p.name) ? "gas" : "elec", cm: cmEcrit(t) ?? cmCuisiniere(t) };
    case "micro-ondes": return { f: enc ? "niche" : "pl", pose };
    case "caves-a-vin": return { pose, b: bouteilles(t, brand) };
  }
  return {};
}
