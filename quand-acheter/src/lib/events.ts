// Dates calculées : Cyber Monday (lundi après le 4e jeudi de novembre), soldes belges (3 janvier et 1er juillet, la veille si c'est un dimanche).
const iso = (d: Date) => d.toISOString().slice(0, 10), at = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
export const cyberMonday = (y: number) => { const n = at(y, 11, 1), th = 1 + ((4 - n.getUTCDay() + 7) % 7) + 21; return iso(at(y, 11, th + 4)); };
export const sales = (y: number) => [{ name: "Soldes d’hiver", from: at(y, 1, 3), to: at(y, 1, 31) }, { name: "Soldes d’été", from: at(y, 7, 1), to: at(y, 7, 31) }].map((s) => { const f = s.from.getUTCDay() === 0 ? new Date(+s.from - 864e5) : s.from; return { name: s.name, from: iso(f), to: iso(s.to) }; });
export const nextSales = (now = new Date()) => { const t = iso(now), y = now.getUTCFullYear(); return [...sales(y), ...sales(y + 1)].find((s) => s.to >= t)!; };
export const nextCyber = (now = new Date()) => { const t = iso(now), y = now.getUTCFullYear(), c = cyberMonday(y); return c >= t ? c : cyberMonday(y + 1); };
export const blackFriday = (y: number) => iso(new Date(Date.parse(cyberMonday(y)) - 3 * 864e5));
export const nextBlackFriday = (now = new Date()) => { const t = iso(now), y = now.getUTCFullYear(), b = blackFriday(y); return b >= t ? b : blackFriday(y + 1); };
// Période d'attente (pré-soldes) : le mois qui précède les soldes (Code de droit économique, art. VI.29).
// Hiver : du 3 décembre au 2 janvier (2 décembre au 1er janvier si les soldes commencent le 2) ; été : du 1er au 30 juin (31 mai au 29 juin).
export const attente = (s: { from: string }) => { const f = Date.parse(s.from), n = s.from.slice(5, 7) === "01" ? 31 : 30; return { from: iso(new Date(f - n * 864e5)), to: iso(new Date(f - 864e5)) }; };
// L'année dont on parle pour un achat : en décembre, déjà la suivante (« quand acheter une TV en 2027 »).
export const anAchat = (now = new Date()) => now.getUTCMonth() === 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
// Jours entre aujourd'hui (jour de la publication) et une date : positif avant, négatif après.
export const joursJusqua = (d: string, now = new Date()) => Math.round((Date.parse(d) - Date.parse(iso(now))) / 864e5);
// Les soldes « approchent » : un mois avant leur début et jusqu'à leur dernier jour.
export const soldesProches = (now = new Date()) => { const s = nextSales(now), j = joursJusqua(s.from, now); return j <= 31 ? s : null; };
