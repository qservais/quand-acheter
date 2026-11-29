// Prévient les moteurs compatibles IndexNow (Bing, Yandex, Seznam, Naver) des pages qui viennent de changer.
import fs from "node:fs/promises";
const HOST = "quandacheter.com", KEY = "3aa1ae28757ff51e4f4707c3baf14a87", today = new Date().toISOString().slice(0, 10), all = process.env.ALL === "1";
const map = await (await fetch(`https://${HOST}/sitemap.xml`)).text(), urls = [...map.matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
const moved = new Set(); for (const f of await fs.readdir(new URL("../data/products/", import.meta.url))) { const p = JSON.parse(await fs.readFile(new URL(`../data/products/${f}`, import.meta.url))), h = p.history; if (h.at(-1).d === today && (h.length < 2 || h.at(-1).p !== h.at(-2).p)) moved.add(p.slug); }
const list = urls.filter((u) => { const s = u.match(/\/produit\/([^/]+)/)?.[1]; return all || (s ? moved.has(s) : !/\/guides\/.|contact|mentions|robot/.test(u)); }).slice(0, 9999);
const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: list }) });
console.log(list.length, "pages signalées, réponse", r.status);
