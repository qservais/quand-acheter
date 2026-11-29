import { navCategories, MONTHS } from "./data";
import { families } from "./families";
// Prochain mois favorable, à partir du mois suivant.
export function nextMonth(months: number[], now = new Date()) {
  const m = now.getMonth() + 1, s = months.toSorted((a, b) => a - b), n = s.find((x) => x > m), y = now.getFullYear() + (n ? 0 : 1), mm = n ?? s[0];
  return { y, m: mm, name: MONTHS[mm - 1], day: `${y}${String(mm).padStart(2, "0")}01` };
}
export const reminders = [...families.map((f) => ({ id: f.slug, one: f.one, months: f.months, path: `/quand-acheter/${f.slug}/` })), ...navCategories.map((c) => ({ id: `rayon-${c.slug}`, one: c.one, months: c.bestMonths, path: `/meilleur-moment-pour-acheter/${c.slug}/` }))];
