// Dates calculées : Cyber Monday (lundi après le 4e jeudi de novembre), soldes belges (3 janvier et 1er juillet, la veille si c'est un dimanche).
const iso = (d: Date) => d.toISOString().slice(0, 10), at = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
export const cyberMonday = (y: number) => { const n = at(y, 11, 1), th = 1 + ((4 - n.getUTCDay() + 7) % 7) + 21; return iso(at(y, 11, th + 4)); };
export const sales = (y: number) => [{ name: "Soldes d’hiver", from: at(y, 1, 3), to: at(y, 1, 31) }, { name: "Soldes d’été", from: at(y, 7, 1), to: at(y, 7, 31) }].map((s) => { const f = s.from.getUTCDay() === 0 ? new Date(+s.from - 864e5) : s.from; return { name: s.name, from: iso(f), to: iso(s.to) }; });
export const nextSales = (now = new Date()) => { const t = iso(now), y = now.getUTCFullYear(); return [...sales(y), ...sales(y + 1)].find((s) => s.to >= t)!; };
export const nextCyber = (now = new Date()) => { const t = iso(now), y = now.getUTCFullYear(), c = cyberMonday(y); return c >= t ? c : cyberMonday(y + 1); };
export const blackFriday = (y: number) => iso(new Date(Date.parse(cyberMonday(y)) - 3 * 864e5));
export const nextBlackFriday = (now = new Date()) => { const t = iso(now), y = now.getUTCFullYear(), b = blackFriday(y); return b >= t ? b : blackFriday(y + 1); };
