// Icône officielle (96 px) des marchands et des marques listés dans config/logos-sites.mjs, prise par le service d'icônes de Google.
// Écrit public/marchands/<clé>.png, public/marques/<slug>.png et src/lib/logos-fichiers.ts (la liste des fichiers présents).
// À relancer à la main quand on ajoute un site : node scripts/logos-sites.mjs (sharp vient avec Next).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { MARCHANDS_SITES, MARQUES_SITES } from "../config/logos-sites.mjs";
const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const NAV = { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36", Accept: "text/html,image/*,*/*" };
const nette = async (b, min = 64) => { try { const m = await sharp(b).metadata(); return (m.format === "svg" || (m.width ?? 0) >= min) ? b : null; } catch { return null; } };
const charger = async (u) => { try { const r = await fetch(u, { headers: NAV, redirect: "follow", signal: AbortSignal.timeout(15000) }); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; } catch { return null; } };
const icone = async (domaine) => {
  // 1. Le service d'icônes de Google (404 : il n'a que son globe par défaut).
  for (const u of [`https://www.${domaine}`, `https://${domaine}`]) {
    const r = await fetch(`https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(u)}&size=128`);
    if (r.ok) { const b = await nette(Buffer.from(await r.arrayBuffer()), 48); if (b) return b; }
  }
  // 2. Les icônes déclarées par la page d'accueil (apple-touch-icon, icon avec sizes), la plus grande d'abord.
  for (const base of [`https://www.${domaine}/`, `https://${domaine}/`]) {
    const h = (await charger(base))?.toString("utf8"); if (!h) continue;
    const liens = [...h.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).filter((l) => /rel=["'][^"']*icon/i.test(l)).map((l) => ({ href: l.match(/href=["']([^"']+)/i)?.[1], n: Number(l.match(/sizes=["'](\d+)/i)?.[1] ?? (/apple-touch/i.test(l) ? 180 : /\.svg/i.test(l) ? 150 : 0)) })).filter((x) => x.href).sort((a, b) => b.n - a.n);
    for (const { href } of [...liens, { href: "/apple-touch-icon.png" }]) { const b = await charger(new URL(href.replace(/&amp;/g, "&"), base).href); if (b && (await nette(b))) return b; }
  }
  return null;
};
async function lot(sites, dossier, garde) {
  fs.mkdirSync(path.join(RACINE, "public", dossier), { recursive: true });
  const ok = [], rate = [];
  for (const [k, d] of Object.entries(sites)) {
    const f = path.join(RACINE, "public", dossier, `${k}.png`);
    if (garde.has(k) && fs.existsSync(f)) { ok.push(k); continue; }
    const b = await icone(d).catch(() => null);
    if (!b) { rate.push(`${k} (${d})`); continue; }
    await sharp(b, { density: 300 }).resize(96, 96, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png({ compressionLevel: 9 }).toFile(f); ok.push(k);
  }
  console.log(`${dossier} : ${ok.length} logos${rate.length ? `, sans icône nette : ${rate.join(", ")}` : ""}`);
  return ok;
}
// Les marchands d'avant (icônes prises à la main) restent tels quels.
const avant = new Set(fs.readdirSync(path.join(RACINE, "public", "marchands")).map((f) => f.replace(/\.png$/, "")));
const marchands = await lot(MARCHANDS_SITES, "marchands", avant);
const marques = await lot(MARQUES_SITES, "marques", new Set());
const tous = [...new Set([...avant, ...marchands])].sort();
fs.writeFileSync(path.join(RACINE, "src/lib/logos-fichiers.ts"), `// Fichier fabriqué par scripts/logos-sites.mjs : ne pas modifier à la main.
// Logos présents dans public/marchands et public/marques : la liste évite de demander une image absente.
export const LOGOS_MARCHANDS = new Set(${JSON.stringify(tous)});
export const LOGOS_MARQUES_IMG = new Set(${JSON.stringify(marques.sort())});
`);
