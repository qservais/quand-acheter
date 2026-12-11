// Assistant sans IA (secours de components/Assistant.tsx) : trouver le rayon dont parle une phrase, d'après l'index publié (/api/assistant.json).
// Fonctions pures, testées par src/lib/deviner.test.ts (node --test).
export type Rayon = { s: string; n: string; nom: string[]; mots: string[]; marques: string[] };

// Minuscules sans accents : « Télé » → « tele ».
export const sans = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
// Mots courants qui désignent un rayon sans en avoir le nom (« télé », « tv », « frigo »…) : remplacés par le nom du rayon avant la comparaison.
// Seulement des mots sans ambiguïté ; « tele » seul pourrait commencer « téléphone », d'où une table plutôt qu'une comparaison de préfixe.
export const SYNONYMES: Record<string, string> = {
  tv: "televiseurs", tele: "televiseurs", teles: "televiseurs", televiseur: "televiseurs", television: "televiseurs", televisions: "televiseurs",
  gsm: "smartphones", gsms: "smartphones",
  frigo: "refrigerateurs", frigos: "refrigerateurs", aspi: "aspirateurs", pc: "ordinateurs", laptop: "ordinateurs", laptops: "ordinateurs",
};
// Deux mots « proches » : identiques, même début sur 5 lettres, ou singulier/pluriel.
export const proche = (a: string, b: string) => a === b || (a.length >= 5 && b.length >= 5 && a.slice(0, 5) === b.slice(0, 5)) || (a.length >= 4 && b.length >= 4 && (a + "s" === b || b + "s" === a));
export const mots = (q: string) => sans(q).split(/[^a-z0-9]+/).map((w) => SYNONYMES[w] ?? w).filter((w) => w.length >= 3);
// Rayons classés : 6 points par mot du nom du rayon, 2 par marque, 1 par mot fréquent du rayon ; il faut au moins le nom (6).
export function deviner(q: string, l: Rayon[]) {
  const ws = mots(q);
  return l.map((r) => ({ r, n: ws.reduce((s, w) => s + (r.nom.some((x) => proche(w, x)) ? 6 : 0) + (r.marques.includes(w) ? 2 : 0) + (r.mots.some((x) => proche(w, x)) ? 1 : 0), 0) }))
    .filter((x) => x.n >= 6).sort((a, b) => b.n - a.n);
}
// Questions générales que le secours sait traiter sans IA : dates des soldes et du Black Friday (faits publiés dans /api/assistant-guides.json).
export type Faits = { jour?: string; soldes?: { nom: string; du: string; au: string } | null; black_friday?: string | null };
const JOUR = (d: string) => new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));
export function question(q: string, f: Faits | null | undefined): { texte: string; lien: { href: string; t: string } } | null {
  const t = sans(q);
  if (/\bsoldes?\b/.test(t) && f?.soldes) {
    const en = !!f.jour && f.jour >= f.soldes.du && f.jour <= f.soldes.au;
    return { texte: `${f.soldes.nom} : ${en ? "en cours, jusqu’au" : `du ${JOUR(f.soldes.du)} au`} ${JOUR(f.soldes.au)}.`, lien: { href: "/soldes/", t: "Les vraies promos des soldes" } };
  }
  if (/black ?friday/.test(t) && f?.black_friday) return { texte: `Prochain Black Friday : le ${JOUR(f.black_friday)}.`, lien: { href: "/black-friday/", t: "Black Friday : vraies et fausses promos" } };
  return null;
}
