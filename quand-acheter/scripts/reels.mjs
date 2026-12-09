// Reels des vraies baisses : lit /api/lettre.json du site, choisit 3 produits (univers différents, pas déjà publiés),
// dessine les écrans (SVG + photo produit via sharp) puis monte une vidéo verticale 1080×1920 de ~15 s avec ffmpeg.
// Sortie dans REELS_OUT (défaut .reels/) : reel.mp4, legende.txt, titre.txt, choix.json.
// Usage : node scripts/reels.mjs   (SITE, REELS_OUT, DEJA = fichier JSON des slugs déjà publiés, NB = nombre de produits)
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const SITE = process.env.SITE ?? "https://quandacheter.com", OUT = process.env.REELS_OUT ?? ".reels", NB = Number(process.env.NB ?? 3);
const W = 1080, H = 1920, FPS = 30, ROUGE = "#e8190c", ENCRE = "#0d0d0d", GRIS = "#5c5c63", SABLE = "#f4f4f5", VERT = "#0b7048", POLICE = "Hanken Grotesk";
mkdirSync(OUT, { recursive: true });

const deja = (() => { try { return JSON.parse(readFileSync(process.env.DEJA ?? join(OUT, "deja.json"), "utf8")); } catch { return {}; } })();
const recent = new Set(Object.entries(deja).filter(([, d]) => Date.now() - Date.parse(d) < 21 * 864e5).map(([s]) => s));

const d = await (await fetch(`${SITE}/api/lettre.json`, { signal: AbortSignal.timeout(30000) })).json();
// Une baisse par univers d'abord (variété), puis les suivantes ; 15 % minimum, photo obligatoire.
const parU = d.univers.map((u) => u.items.filter((x) => x.image && x.baisse >= 15 && !recent.has(x.slug) && !/-pc-\d+$/.test(x.slug)));
const choix = [];
for (let r = 0; choix.length < NB && r < 6; r++) for (const l of parU.toSorted((a, b) => (b[r]?.baisse ?? 0) - (a[r]?.baisse ?? 0))) if (l[r] && choix.length < NB) choix.push(l[r]);
if (choix.length < NB) { console.log(`[reels] seulement ${choix.length} baisses disponibles, pas de reel aujourd'hui`); process.exit(0); }
choix.sort((a, b) => b.baisse - a.baisse);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const eur = (n) => n.toLocaleString("fr-BE", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + " €";
// Coupe un texte en lignes d'environ n caractères (au mot), au plus k lignes.
const lignes = (s, n, k) => { const out = []; let l = ""; for (const w of s.split(/\s+/)) { if ((l + " " + w).trim().length > n && l) { out.push(l); l = w; } else l = (l + " " + w).trim(); } if (l) out.push(l); return out.length > k ? [...out.slice(0, k - 1), out.slice(k - 1).join(" ").slice(0, n - 1) + "…"] : out; };
const txt = (x, y, s, size, o = {}) => `<text x="${x}" y="${y}" font-family="${POLICE}" font-size="${size}" font-weight="${o.w ?? 700}" fill="${o.c ?? ENCRE}" text-anchor="${o.a ?? "middle"}" letter-spacing="${o.ls ?? 0}"${o.deco ? ` text-decoration="${o.deco}"` : ""}>${esc(s)}</text>`;
// Logotype du site (mêmes tracés que src/components/Logo.tsx), centré, largeur w.
const B = (x) => `M${x + 42} 42A21 21 0 1 1 ${x} 42A21 21 0 1 1 ${x + 42} 42Z`;
const WM1 = [`${B(8)}M50 21V66H62V82H74`, "M84 21V44A19 19 0 0 0 122 44M122 21V63", `${B(142)}M184 21V63`, "M204 63V21M204 40A19 19 0 0 1 242 40V63", `${B(262)}M304 0V63`];
const WM2 = [`${B(334)}M376 21V63`, "M434 28.500A21 21 0 1 0 434 55.500", "M454 0V63M454 40A19 19 0 0 1 492 40V63", "M512 44H553A21 21 0 1 0 547 56.500", "M580 4V48A15 15 0 0 0 597 63M567 23H597", "M610 44H651A21 21 0 1 0 645 56.500", "M670 63V21M670 42A20 20 0 0 1 692 22.500"];
const traits = (l, c) => `<g fill="none" stroke="${c}" stroke-width="13" stroke-linecap="butt" stroke-linejoin="miter">${l.map((d) => `<path d="${d}"/>`).join("")}</g>`;
const marque = (y, w, fond = "light") => { const k = w / 702; return `<g transform="translate(${(W - w) / 2} ${y}) scale(${k})">${traits(WM1, fond === "dark" ? "#fff" : ENCRE)}${traits(WM2, fond === "dark" ? "#fff" : ROUGE)}</g>`; };
const svg = (body, bg) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg ? `<rect width="${W}" height="${H}" fill="${bg}"/>` : ""}${body}</svg>`);

const ecrans = [];
// 1. Accroche
ecrans.push({ f: "0.png", t: 2.4, img: svg(`
  ${txt(W / 2, 640, "Ces prix viennent", 96, { c: "#fff", w: 800, ls: -2 })}
  ${txt(W / 2, 755, "de chuter", 96, { c: "#fff", w: 800, ls: -2 })}
  ${txt(W / 2, 900, "jusqu’à", 60, { c: "#fff", w: 600 })}
  <rect x="${W / 2 - 330}" y="950" width="660" height="230" rx="115" fill="#fff"/>
  ${txt(W / 2, 1110, `−${choix[0].baisse} %`, 170, { c: ROUGE, w: 800, ls: -6 })}
  ${txt(W / 2, 1290, "Prix vérifiés en Belgique", 56, { c: "#fff", w: 600 })}
  ${marque(1640, 520, "dark")}`, ROUGE) });

// 2. Un écran par produit : photo sur carte blanche, remise, prix barré, nouveau prix, magasin.
for (const [i, x] of choix.entries()) {
  const nom = lignes(x.nom, 26, 2), photo = await sharp(Buffer.from(await (await fetch(x.image, { signal: AbortSignal.timeout(20000) })).arrayBuffer()))
    .flatten({ background: "#ffffff" }).resize(820, 820, { fit: "contain", background: "#ffffff" }).png().toBuffer();
  const yN = 1270, yP = yN + nom.length * 78 + 120;
  const fond = svg(`<rect x="90" y="190" width="900" height="900" rx="56" fill="#fff"/>`, SABLE), dessus = svg(`
    <rect x="120" y="220" width="${x.baisse >= 10 ? 270 : 240}" height="110" rx="55" fill="${ROUGE}"/>
    ${txt(120 + (x.baisse >= 10 ? 135 : 120), 298, `−${x.baisse} %`, 64, { c: "#fff", w: 800 })}
    ${x.plusBas ? `<rect x="${W - 120 - 400}" y="220" width="400" height="80" rx="40" fill="${VERT}"/>${txt(W - 120 - 200, 274, "Plus bas jamais vu", 38, { c: "#fff", w: 700 })}` : ""}
    ${nom.map((l, k) => txt(W / 2, yN + k * 78, l, 66, { w: 700, ls: -1 })).join("")}
    ${txt(W / 2, yP, eur(x.prix), 150, { c: ROUGE, w: 800, ls: -5 })}
    ${txt(W / 2, yP + 100, `au lieu de ${eur(x.avant)}`, 54, { c: GRIS, w: 500, deco: "line-through" })}
    ${x.chez ? txt(W / 2, yP + 190, `chez ${x.chez}`, 54, { w: 600 }) : ""}
    ${txt(W / 2, 1830, `${i + 1} / ${choix.length}`, 40, { c: GRIS, w: 600 })}`);
  ecrans.push({ f: `${i + 1}.png`, t: 3.6, img: await sharp(fond).composite([{ input: photo, left: 130, top: 230 + 40 }, { input: dessus, left: 0, top: 0 }]).png().toBuffer() });
}

// 3. Fin
ecrans.push({ f: "fin.png", t: 2.6, img: svg(`
  ${marque(700, 820)}
  ${txt(W / 2, 960, "Les vrais prix, suivis chaque jour", 56, { c: GRIS, w: 500 })}
  <rect x="${W / 2 - 360}" y="1080" width="720" height="140" rx="70" fill="${ROUGE}"/>
  ${txt(W / 2, 1172, "quandacheter.com", 64, { c: "#fff", w: 800 })}
  ${txt(W / 2, 1340, "Lien en bio", 48, { c: ENCRE, w: 600 })}`, "#ffffff") });

for (const e of ecrans) await sharp(e.img).png().toFile(join(OUT, e.f));

// Montage : léger zoom sur chaque écran, fondus enchaînés de 0,4 s, piste audio muette (certaines plateformes l'exigent).
const X = 0.4, args = ["-y"], f = [];
ecrans.forEach((e, k) => { args.push("-loop", "1", "-t", String(e.t), "-i", join(OUT, e.f));
  f.push(`[${k}:v]scale=${W * 2}:-1,zoompan=z='min(zoom+0.0006,1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${Math.round(e.t * FPS)}:s=${W}x${H}:fps=${FPS},setsar=1,format=yuv420p[v${k}]`); });
let cur = "v0", off = 0;
for (let k = 1; k < ecrans.length; k++) { off += ecrans[k - 1].t - X; f.push(`[${cur}][v${k}]xfade=transition=${k === 1 || k === ecrans.length - 1 ? "fade" : "slideleft"}:duration=${X}:offset=${off.toFixed(2)}[x${k}]`); cur = `x${k}`; }
const total = ecrans.reduce((s, e) => s + e.t, 0) - X * (ecrans.length - 1);
args.push("-f", "lavfi", "-t", total.toFixed(2), "-i", "anullsrc=r=44100:cl=stereo", "-filter_complex", f.join(";"), "-map", `[${cur}]`, "-map", `${ecrans.length}:a`,
  "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-r", String(FPS), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", join(OUT, "reel.mp4"));
execFileSync("ffmpeg", args, { stdio: ["ignore", "ignore", "inherit"] });

// Textes pour les plateformes.
const tags = "#bonplan #promo #belgique #bonsplans #prix #astuce #shopping #soldes";
writeFileSync(join(OUT, "titre.txt"), `−${choix[0].baisse} % : ${choix[0].nom} et ${choix.length - 1} autres vraies baisses`.slice(0, 95));
writeFileSync(join(OUT, "legende.txt"), [`Les vraies baisses du jour en Belgique 📉`, "", ...choix.map((x) => `• ${x.nom} : ${eur(x.prix)} au lieu de ${eur(x.avant)} (−${x.baisse} %)${x.chez ? ` chez ${x.chez}` : ""}`), "",
  "Prix vérifiés chaque jour, comparés au prix des semaines précédentes. Tous les détails sur quandacheter.com (lien en bio).", "", tags].join("\n"));
writeFileSync(join(OUT, "choix.json"), JSON.stringify(choix.map((x) => ({ slug: x.slug, url: x.url })), null, 1));
console.log(`[reels] ${OUT}/reel.mp4 (${total.toFixed(1)} s) : ${choix.map((x) => `${x.nom} −${x.baisse} %`).join(" | ")}`);
if (!existsSync(join(OUT, "reel.mp4"))) process.exit(1);
