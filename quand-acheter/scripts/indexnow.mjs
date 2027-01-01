// Prévient les moteurs compatibles IndexNow (Bing — donc aussi la recherche de ChatGPT et Copilot —, Yandex, Seznam, Naver)
// des pages qui viennent de changer, sur quandacheter.com et wanneerkopen.com (même clé, publiée sur les deux sites).
import fs from "node:fs/promises";
const KEY = "3aa1ae28757ff51e4f4707c3baf14a87", today = new Date().toISOString().slice(0, 10), all = process.env.ALL === "1";
// Produits dont le prix a changé aujourd'hui. Les adresses néerlandaises n'ont pas le même nom, mais finissent par le même numéro.
const moved = new Set(), ids = new Set(), fin = (s) => s.split("-").at(-1);
for (const f of await fs.readdir(new URL("../data/products/", import.meta.url))) { const p = JSON.parse(await fs.readFile(new URL(`../data/products/${f}`, import.meta.url))), h = p.history; if (h.at(-1).d === today && (h.length < 2 || h.at(-1).p !== h.at(-2).p)) { moved.add(p.slug); ids.add(fin(p.slug)); } }
for (const [HOST, PROD, PAS] of [["quandacheter.com", /\/produit\/([^/]+)/, /contact|mentions|robot/], ["wanneerkopen.com", /\/product\/([^/]+)/, /contact|colofon|robot/]]) {
  try {
    // Plan du site belge et plan de la section France (oublié jusqu'au 1/01/2027) ; un plan absent ou en erreur ne bloque pas l'autre.
    const plans = HOST === "quandacheter.com" ? ["/sitemap.xml", "/fr/sitemap.xml"] : ["/sitemap.xml"];
    const lire = async (x) => { const r = await fetch(`https://${HOST}${x}`); return r.ok ? r.text() : (console.log(HOST, x, "réponse", r.status), ""); };
    const urls = [...new Set((await Promise.all(plans.map(lire))).flatMap((map) => [...map.matchAll(/<loc>([^<]+)/g)].map((m) => m[1])))];
    const list = urls.filter((u) => { const s = u.match(PROD)?.[1]; return all || (s ? (moved.has(s) || ids.has(fin(s))) : !PAS.test(u)); }).slice(0, 9999);
    const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: list }) });
    console.log(HOST, list.length, "pages signalées, réponse", r.status);
  } catch (e) { console.log(HOST, "échec", e.message); }
}
