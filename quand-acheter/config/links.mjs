// Liens acceptés dans une demande de suivi. Mêmes règles dans le navigateur, à la réception et dans le robot.
// Aucune adresse hors de cette liste n'est jamais lue : le lien est reconstruit, jamais repris tel quel.
const SEG = "[a-z0-9][a-z0-9._-]{0,140}";
export const SHOPS = [
  { id: "coolblue", name: "Coolblue", hosts: ["www.coolblue.be", "coolblue.be"], path: new RegExp(`^/(?:fr/produit|nl/product|en/product)/(\\d{4,8})(?:/(${SEG}))?/?$`, "i"),
    make: (m) => ({ pid: m[1], url: `https://www.coolblue.be/fr/produit/${m[1]}/${/\.html$/i.test(m[2] ?? "") ? m[2].toLowerCase() : ""}` }) },
  { id: "gomibo", name: "Gomibo", hosts: ["www.gomibo.be", "gomibo.be"], path: new RegExp(`^/(?:fr|nl)/(?!accessoire)(${SEG})/(${SEG})/?$`, "i"),
    make: (m) => ({ pid: hash(`${m[1]}/${m[2]}`.toLowerCase()), url: `https://www.gomibo.be/fr/${m[1].toLowerCase()}/${m[2].toLowerCase()}` }) },
  { id: "alternate", name: "Alternate", hosts: ["fr.alternate.be", "www.alternate.be", "alternate.be"], path: new RegExp(`^/(?:(?:${SEG})/(?:${SEG})/)?html/product/(\\d{4,10})/?$`, "i"),
    make: (m) => ({ pid: m[1], url: `https://fr.alternate.be/html/product/${m[1]}` }) },
];
function hash(t) { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return String(100000 + (h % 800000)); }
// Renvoie { ok, id, shop, url } ou { ok: false, why, words } ; words sert à chercher un équivalent.
/** @param {unknown} input @returns {{ ok: true, id: string, shop: string, url: string, why?: undefined, words?: undefined } | { ok: false, why: "lien" | "magasin" | "fiche", words: string, id?: undefined, shop?: undefined, url?: undefined }} */
export function parseLink(input) {
  /** @param {"lien" | "magasin" | "fiche"} why */
  const no = (why, words = "") => /** @type {const} */ ({ ok: false, why, words });
  if (typeof input !== "string") return no("lien");
  let t = input.trim(); if (!t || t.length > 600 || /[\s<>"'`\\{}|^\u0000-\u001f\u007f]/.test(t)) return no("lien");
  if (!/^[a-z][a-z0-9+.-]*:/i.test(t) && /^[a-z0-9-]+(\.[a-z0-9-]+)+\//i.test(t)) t = `https://${t}`;
  let u; try { u = new URL(t); } catch { return no("lien"); }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || u.port || !/^[a-z0-9.-]+$/i.test(u.hostname) || !/\.[a-z]{2,}$/i.test(u.hostname)) return no("lien");
  let path; try { path = decodeURIComponent(u.pathname); } catch { return no("lien"); }
  if (/%|\.\.|\/\/|[^\x20-\x7e]/.test(path) && SHOPS.some((s) => s.hosts.includes(u.hostname))) return no("fiche");
  const words = path.split("/").sort((a, b) => b.length - a.length)[0].replace(/\.html?$/i, "").replace(/[^a-z0-9À-ÿ]+/gi, " ").trim().slice(0, 90);
  const s = SHOPS.find((x) => x.hosts.includes(u.hostname.toLowerCase())); if (!s) return no("magasin", words);
  const m = path.match(s.path); if (!m) return no("fiche", words);
  const r = s.make(m); return { ok: true, id: `${s.id}-${r.pid}`, shop: s.id, url: r.url };
}
