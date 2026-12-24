// Réponses « quand acheter » d'un rayon, tirées de nos relevés et des dates connues.
import { inStock, MONTHS, pluriel, rond, withVerdict, type Category, type Product } from "./data";
import { best } from "./offers";
import { offreFiable } from "./prix-fiable";
import { nextBlackFriday, nextSales, sales } from "./events";
import { split } from "./title";
type P = Product & { v: ReturnType<typeof withVerdict>["v"] };
export const jour = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
// « du 2 au 31 janvier 2027 » ; en France, à cheval sur deux mois : « du 6 janvier au 2 février 2027 »
const autreMois = (a: string, b: string) => (a.slice(0, 7) === b.slice(0, 7) ? "" : ` ${MONTHS[Number(a.slice(5, 7)) - 1]}`);
const duree = (a: string, b: string) => `du ${(Number(a.slice(8)) === 1 ? "1er" : Number(a.slice(8))) + autreMois(a, b)} au ${jour(b)}`;
const mois = (d: string) => new Date(d).toLocaleDateString("fr-BE", { month: "long", year: "numeric", timeZone: "UTC" });
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
// Ce qui se passe ce mois-là, par rayon quand c'est particulier.
const OWN: Record<string, Record<number, [string, string]>> = {
  televiseurs: { 1: ["Soldes d’hiver", "Les modèles de l’année précédente, tant qu’il en reste."], 3: ["Nouvelles gammes", "De février à juin, les nouveaux modèles poussent les anciens vers la sortie."], 11: ["Black Friday", "Les remises les plus larges, surtout sur l’Oled et le haut de gamme."] },
  smartphones: { 9: ["Nouveaux iPhone", "La génération précédente baisse dès l’annonce."], 1: ["Avant les Galaxy S", "Le modèle précédent baisse quand le nouveau arrive en début d’année."] },
  climatiseurs: { 1: ["Hors saison", "La demande est au plus bas."], 2: ["Hors saison", "Avant les premières chaleurs."], 10: ["Fin de saison", "Les stocks de l’été s’écoulent."] },
  deshumidificateurs: { 4: ["Fin de saison", "La demande retombe au printemps."], 5: ["Fin de saison", "Avant le retour de l’humidité."] },
  rasoirs: { 6: ["Fête des pères", "Le deuxième dimanche de juin en Belgique."] }, "seche-cheveux": { 5: ["Fête des mères", "Le deuxième dimanche de mai en Belgique."] },
  "appareils-photo": { 5: ["Offres de printemps", "Les marques remboursent souvent une partie du prix avant l’été."] },
};
export function periods(c: Category) {
  const now = new Date(), m0 = now.getMonth() + 1, y = now.getFullYear();
  return c.bestMonths.map((m) => ({ m, y: m < m0 ? y + 1 : y, now: m === m0 })).sort((a, b) => a.y - b.y || a.m - b.m).map(({ m, y: yy, now: on }) => {
    const s = sales(yy).find((x) => Number(x.from.slice(5, 7)) === m), gen: Record<number, [string, string]> = {
      1: ["Soldes d’hiver", `${cap(duree(sales(yy)[0].from, sales(yy)[0].to))}.`], 2: ["Creux de l’année", "Peu de demande après les fêtes."], 3: ["Nouvelles gammes", "Les modèles de l’année précédente se vident."], 4: ["Printemps", "Avant les soldes d’été, les stocks tournent."], 5: ["Printemps", "Offres des marques avant l’été."], 6: ["Avant l’été", "Les promotions commencent avant les soldes."],
      7: ["Soldes d’été et Prime Day", `Soldes ${duree(sales(yy)[1].from, sales(yy)[1].to)}.`], 8: ["Rentrée", "Offres pour les études et le bureau."], 9: ["Nouveaux modèles", "La génération précédente baisse."], 10: ["Avant novembre", "Les prix commencent à bouger."], 11: ["Black Friday", `Le ${jour(nextBlackFriday())}, et souvent toute la semaine.`], 12: ["Fêtes", "Offres et packs jusqu’à Noël."] };
    const [title, text] = OWN[c.slug]?.[m] ?? gen[m];
    return { month: `${cap(MONTHS[m - 1])} ${yy}`, title, icon: /soldes/i.test(title) ? "soldes" : /black/i.test(title) ? "black-friday" : /f[êe]te|noël/i.test(title) ? "cadeaux" : /nouve|galaxy|iphone/i.test(title) ? "nouveautes" : /rentrée/i.test(title) ? "rentree" : /saison|creux|printemps/i.test(title) ? "saison" : "calendrier", text: s || m === 11 ? (OWN[c.slug]?.[m] ? `${text} ${m === 11 ? gen[11][1] : ""}`.trim() : text) : text, on };
  });
}
// Baisses déjà constatées : du plus haut prix connu au prix d’aujourd’hui, un modèle par ligne.
export function seen(ps: P[]) {
  const done = new Set<string>(), out: { p: P; hi: number; hd: string; now: number; off: number }[] = [];
  // Même magasin, et un plus haut d'au moins un mois : une vraie promo, pas un écart entre boutiques.
  for (const p of ps) { if (!inStock(p) || p.history.length < 3) continue; let h = p.history[0]; for (const x of p.history) if (x.p > h.p) h = x;
    const off = 1 - p.v.current / h.p; if (Date.now() - Date.parse(h.d) > 30 * 864e5 && off >= 0.12 && off < 0.75) out.push({ p, hi: h.p, hd: mois(h.d), now: p.v.current, off }); }
  return out.sort((a, b) => b.off - a.off).filter((x) => { const k = split(x.p.name).base; return !done.has(k) && !!done.add(k); }).slice(0, 6);
}
// Questions tapées dans Google (Search Console) pour un rayon précis, en plus des questions communes. Lues aussi par la page France.
export const EN_PLUS: Record<string, { q: string; a: string }[]> = {
  smartphones: [{ q: "Faut-il attendre le Black Friday pour acheter un smartphone ?", a: "Pas forcément. Sur 141 références comparées chez Coolblue entre le Cyber Monday 2026 et la mi-décembre, 49 ont baissé, 48 n’ont pas bougé et 44 ont augmenté. Regardez la courbe du modèle visé." }],
  televiseurs: [{ q: "Faut-il attendre les promos pour acheter une TV 4K ?", a: "Oui, si la vôtre fonctionne encore. Sur 83 téléviseurs comparés chez Coolblue, 74 coûtaient plus cher deux semaines après le Cyber Monday 2026, et la moitié avaient pris plus de 12 %." }],
};
export function questions(c: Category, ps: P[], day: string) {
  const here = ps.filter(inStock), pr = here.filter((p) => offreFiable(p)).map((p) => best(p).price).sort((a, b) => a - b), low = here.filter((p) => p.v.tone === "good" && p.v.label !== "Meilleur prix").length, m = new Date().getMonth() + 1;
  const next = [...c.bestMonths].sort((a, b) => ((a - m + 12) % 12) - ((b - m + 12) % 12)).find((x) => x !== m) ?? c.bestMonths[0], fav = c.bestMonths.includes(m), list = c.bestMonths.map((x) => MONTHS[x - 1]), words = list.length > 1 ? `${list.slice(0, -1).join(", ")} et ${list.at(-1)}` : list[0];
  // Mois favorables saisis à la main (config/categories.mjs) : libellés « repère habituel », jamais présentés comme un constat ni comme une injonction.
  const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
  const q = [{ q: `Quel est le meilleur moment pour acheter ${c.one} ?`, a: `Repère habituel : ${words}. ${c.why}` },
    { q: `Faut-il acheter ${c.one} en ${MONTHS[m - 1]} ?`, a: `${fav ? `${cap(MONTHS[m - 1])} est un mois habituellement favorable (repère habituel).` : `${cap(MONTHS[m - 1])} n’est pas un mois habituellement favorable ; le prochain est ${MONTHS[next - 1]} (repère habituel).`}${low ? ` Aujourd’hui, ${low} modèle${low > 1 ? "s" : ""} en stock sur ${here.length} ${low > 1 ? "sont" : "est"} déjà à un prix bas.` : ""}` }];
  q.push(...(EN_PLUS[c.slug] ?? []));
  // Le moins cher du jour : une offre fiable seulement (lib/prix-fiable), comme tout « dès … ».
  const bon = here.filter((p) => offreFiable(p)).map((p) => ({ p, b: best(p) })).sort((x, y) => x.b.price - y.b.price)[0];
  q.push({ q: `Quand le prix des ${pluriel(c)} baisse-t-il ?`, a: `Repère habituel : ${words}. ${low > 1 ? `Nos relevés : ${low} modèles sont aujourd’hui sous leur prix habituel.` : low ? "Nos relevés : un modèle est aujourd’hui sous son prix habituel." : "Aujourd’hui, aucun modèle n’est nettement sous son prix habituel."}` });
  if (bon) q.push({ q: `Comment acheter ${c.one} moins cher ?`, a: `Comparez les magasins et suivez le prix du modèle choisi : vous êtes prévenu dès qu’il baisse (mois habituellement favorables : ${words}, repère habituel). Aujourd’hui, le moins cher en stock est ${bon.p.name} à ${rond(bon.b.price)}.` });
  if (pr.length > 3) q.push({ q: `Combien coûte ${c.one} en Belgique ?`, a: `De ${rond(pr[0])} à ${rond(pr.at(-1)!)} parmi ${pr.length} modèles en stock le ${jour(day)}. La moitié coûte moins de ${rond(pr[Math.floor(pr.length / 2)])}.` });
  if (c.bestMonths.includes(11)) q.push({ q: "Quand a lieu le prochain Black Friday ?", a: `Le ${jour(nextBlackFriday())}, le lendemain de Thanksgiving. Les offres commencent souvent une à deux semaines avant.` });
  if (c.bestMonths.includes(1) || c.bestMonths.includes(7)) { const s = nextSales(); q.push({ q: "Quand ont lieu les prochains soldes en Belgique ?", a: `${s.name} : ${duree(s.from, s.to)}.` }); }
  return q;
}
