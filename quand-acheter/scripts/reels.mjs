// Reels des vraies baisses : lit /api/lettre.json du site, choisit 3 produits (univers différents, pas déjà publiés),
// écrit une composition HyperFrames (HTML + GSAP, github.com/heygen-com/hyperframes) puis la rend en vidéo verticale
// 1080×1920 d'environ 15 s : le prix barré, le compteur qui descend jusqu'au nouveau prix, la remise qui tombe.
// Sortie dans REELS_OUT (défaut .reels/) : reel.mp4, legende.txt, titre.txt, choix.json, projet/ (la composition).
// Usage : node scripts/reels.mjs   (SITE, REELS_OUT, DEJA = slugs déjà publiés, NB, POLICE_TTF = Hanken Grotesk)
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync, copyFileSync, rmSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const SITE = process.env.SITE ?? "https://quandacheter.com", OUT = process.env.REELS_OUT ?? ".reels", NB = Number(process.env.NB ?? 3);
const ROUGE = "#e8190c", ENCRE = "#0d0d0d", GRIS = "#5c5c63", VERT = "#0b7048", HF = "hyperframes@0.10.29";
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

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const deci = (n) => !Number.isInteger(n);
const eur = (n, d = deci(n)) => n.toLocaleString("fr-BE", { minimumFractionDigits: d ? 2 : 0, maximumFractionDigits: d ? 2 : 0 }) + " €";
// Coupe un texte en lignes d'environ n caractères (au mot), au plus k lignes.
const lignes = (s, n, k) => { const out = []; let l = ""; for (const w of s.split(/\s+/)) { if ((l + " " + w).trim().length > n && l) { out.push(l); l = w; } else l = (l + " " + w).trim(); } if (l) out.push(l); return out.length > k ? [...out.slice(0, k - 1), out.slice(k - 1).join(" ").slice(0, n - 1) + "…"] : out; };
// Logotype du site (mêmes tracés que src/components/Logo.tsx) ; pathLength=1 pour le tracer à l'écran.
const B = (x) => `M${x + 42} 42A21 21 0 1 1 ${x} 42A21 21 0 1 1 ${x + 42} 42Z`;
const WM1 = [`${B(8)}M50 21V66H62V82H74`, "M84 21V44A19 19 0 0 0 122 44M122 21V63", `${B(142)}M184 21V63`, "M204 63V21M204 40A19 19 0 0 1 242 40V63", `${B(262)}M304 0V63`];
const WM2 = [`${B(334)}M376 21V63`, "M434 28.500A21 21 0 1 0 434 55.500", "M454 0V63M454 40A19 19 0 0 1 492 40V63", "M512 44H553A21 21 0 1 0 547 56.500", "M580 4V48A15 15 0 0 0 597 63M567 23H597", "M610 44H651A21 21 0 1 0 645 56.500", "M670 63V21M670 42A20 20 0 0 1 692 22.500"];
const marque = (id, w, c1 = ENCRE, c2 = ROUGE) => `<svg id="${id}" class="wm" width="${w}" viewBox="0 -6 702 96">${[[WM1, c1], [WM2, c2]].map(([l, c]) => `<g stroke="${c}">${l.map((d) => `<path pathLength="1" d="${d}"/>`).join("")}</g>`).join("")}</svg>`;

// Projet HyperFrames : photos et police en local (le rendu ne va pas chercher d'images sur le réseau).
const P = join(OUT, "projet");
rmSync(P, { recursive: true, force: true });
mkdirSync(join(P, "assets", "fonts"), { recursive: true });
copyFileSync(process.env.POLICE_TTF ?? join(homedir(), ".fonts", "HankenGrotesk.ttf"), join(P, "assets", "fonts", "HankenGrotesk.ttf"));
for (const [i, x] of choix.entries()) {
  let img = sharp(Buffer.from(await (await fetch(x.image, { signal: AbortSignal.timeout(20000) })).arrayBuffer())).flatten({ background: "#ffffff" });
  try { img = sharp(await img.trim({ threshold: 12 }).toBuffer()); } catch {}
  await img.resize(880, 880, { fit: "contain", background: "#ffffff" }).png().toFile(join(P, "assets", `p${i}.png`));
}

// Minutage (s). Zone sûre Shorts/Reels/TikTok : x 120–888, y 288–1248 (l'appli dessine le reste).
// Grammaire (HyperFrames + video-shotcraft) : ouverture en 3 coupes de 0,3 s (la 1re image est déjà le résultat),
// remise de l'accroche qui s'écrase (onde, secousse, flash), la pastille devient le fond des produits, balayage
// entre produits, ouverture en cercle sur la fin ; une seule secousse dans tout le film.
const TB = 0.9, T0 = 3.0, TP = 3.3, TF = 3.0, fin = +(T0 + TP * choix.length).toFixed(2), TOTAL = +(fin + TF).toFixed(2);
const prixA = (x) => eur(x.avant, deci(x.avant) || deci(x.prix));
const scene = (x, i) => { const s = +(T0 + i * TP).toFixed(2), nom = lignes(x.nom, 22, 2);
  return `<div id="p${i}" class="clip scene" data-start="${s}" data-duration="${TP}" data-track-index="1"><div class="in" id="p${i}-in">
    <div class="ombre" id="p${i}-om">−${x.baisse}%</div>
    <div class="barre">${choix.map((_, k) => `<b><i id="p${i}-b${k}"></i></b>`).join("")}</div>
    <div class="pill" id="p${i}-pc">−${x.baisse} %</div>${x.plusBas ? `<div class="bas" id="p${i}-bas">Plus bas jamais vu</div>` : ""}
    <div class="photo" id="p${i}-ph"><img src="assets/p${i}.png" alt=""></div>
    <div class="nom" id="p${i}-nom">${nom.map(esc).join("<br>")}</div>
    ${x.chez ? `<div class="chez" id="p${i}-chez">chez ${esc(x.chez)}</div>` : ""}
    <div class="prix"><div class="avant" id="p${i}-av"><span>${prixA(x)}<i id="p${i}-tr"></i></span></div><div class="neuf" id="p${i}-nf">${prixA(x)}</div><div class="onde" id="p${i}-on"></div></div>
  </div></div>`; };
const html = `<!doctype html>
<html lang="fr" data-resolution="portrait">
<head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face { font-family: "Hanken Grotesk"; src: url("assets/fonts/HankenGrotesk.ttf"); font-weight: 100 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: #fff; }
#root { position: relative; width: 100%; height: 100%; font-family: "Hanken Grotesk", sans-serif; color: ${ENCRE}; }
.scene { position: absolute; inset: 0; overflow: hidden; }
.in { position: absolute; left: 120px; top: 288px; width: 768px; height: 960px; }
/* Ouverture : trois coupes */
.coupe { background: #fff; }
.coupe img { position: absolute; left: 134px; top: 150px; width: 500px; height: 500px; object-fit: contain; }
.coupe .pill { top: 40px; left: 50%; transform: translateX(-50%); font-size: 110px; padding: 6px 48px; }
/* Accroche */
#s0 { background: ${ROUGE}; }
#s0 .in { display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff; text-align: center; }
.acc { font-size: 100px; font-weight: 800; letter-spacing: -0.035em; line-height: 1.02; }
.acc span { display: inline-block; }
.pre { font-size: 56px; font-weight: 600; margin: 52px 0 14px; }
.gros { position: relative; background: #fff; color: ${ROUGE}; font-size: 200px; font-weight: 800; letter-spacing: -0.05em; padding: 0 60px; border-radius: 200px; line-height: 1.18; }
.be { font-size: 48px; font-weight: 600; margin-top: 40px; opacity: .92; }
#s0-ring { position: absolute; left: 50%; top: 50%; width: 200px; height: 200px; margin: -100px 0 0 -100px; border-radius: 50%; border: 10px solid #fff; opacity: 0; }
#s0-flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
/* Produits */
.ombre { position: absolute; left: -60px; top: 120px; font-size: 400px; font-weight: 800; letter-spacing: -0.06em; color: #f3f3f4; white-space: nowrap; line-height: 1; }
.barre { position: absolute; left: 0; right: 0; top: 0; display: flex; gap: 10px; }
.barre b { flex: 1; height: 8px; border-radius: 4px; background: #e6e6e8; overflow: hidden; }
.barre i { display: block; height: 100%; background: ${ENCRE}; transform-origin: left center; }
.pill { position: absolute; left: 20px; top: 40px; z-index: 2; background: ${ROUGE}; color: #fff; font-size: 72px; font-weight: 800; letter-spacing: -0.03em; padding: 4px 34px; border-radius: 80px; }
.bas { position: absolute; right: 20px; top: 58px; z-index: 2; background: ${VERT}; color: #fff; font-size: 34px; font-weight: 700; padding: 12px 24px; border-radius: 60px; }
.photo { position: absolute; left: 174px; top: 150px; width: 420px; height: 420px; }
.photo img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }
.nom { position: absolute; left: 30px; right: 30px; top: 596px; text-align: center; font-size: 48px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.1; }
.chez { position: absolute; left: 0; right: 0; top: 712px; text-align: center; font-size: 36px; font-weight: 600; color: ${GRIS}; }
.prix { position: absolute; left: 0; right: 0; top: 752px; height: 200px; }
.avant, .neuf { position: absolute; left: 0; right: 0; top: 0; text-align: center; font-size: 136px; font-weight: 800; letter-spacing: -0.045em; line-height: 1.1; font-variant-numeric: tabular-nums; }
.avant span { position: relative; display: inline-block; }
.avant i { position: absolute; left: -5%; width: 110%; top: 48%; height: 14px; border-radius: 8px; background: ${ROUGE}; transform-origin: left center; }
.neuf { color: ${ROUGE}; }
.onde { position: absolute; left: 50%; top: 75px; width: 160px; height: 160px; margin: -80px 0 0 -80px; border-radius: 50%; border: 8px solid ${ROUGE}; opacity: 0; }
/* Fin */
#fin { background: ${ROUGE}; }
#fin .in { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; color: #fff; }
.wm { overflow: visible; }
.wm path { fill: none; stroke-width: 13; stroke-dasharray: 1; }
.slogan { font-size: 48px; font-weight: 600; margin: 56px 0 64px; }
.cta { background: #fff; color: ${ROUGE}; font-size: 64px; font-weight: 800; letter-spacing: -0.02em; padding: 26px 60px; border-radius: 100px; }
.bio { font-size: 44px; font-weight: 700; margin-top: 44px; }
</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1080" data-height="1920">
  ${choix.map((x, i) => `<div id="c${i}" class="clip scene coupe" data-start="${(i * TB / 3).toFixed(2)}" data-duration="${(TB / 3).toFixed(2)}" data-track-index="0"><div class="in" id="c${i}-in"><img src="assets/p${i}.png" alt=""><div class="pill">−${x.baisse} %</div></div></div>`).join("\n  ")}
  <div id="s0" class="clip scene" data-start="${TB}" data-duration="${(T0 - TB).toFixed(2)}" data-track-index="0"><div class="in" id="s0-in">
    <div class="acc" id="s0-t">${"Ces prix viennent de chuter".split(" ").map((w, k) => `<span id="w${k}">${w}</span>`).join(" ")}</div>
    <div class="pre" id="s0-pre">jusqu’à</div>
    <div class="gros" id="s0-g">−${choix[0].baisse} %<div id="s0-ring"></div></div>
    <div class="be" id="s0-be">Prix vérifiés en Belgique</div>
  </div><div id="s0-flash"></div></div>
  ${choix.map(scene).join("\n  ")}
  <div id="fin" class="clip scene" data-start="${fin}" data-duration="${TF}" data-track-index="0"><div class="in" id="fin-in">
    ${marque("fin-wm", 680, "#fff", "#fff")}
    <div class="slogan" id="fin-s">Les vrais prix, suivis chaque jour</div>
    <div class="cta" id="fin-c">quandacheter.com</div>
    <div class="bio" id="fin-b">Lien en bio</div>
  </div></div>
</div>
<script>
const tl = gsap.timeline({ paused: true });
const P = ${JSON.stringify(choix.map((x) => ({ a: x.avant, n: x.prix, d: deci(x.avant) || deci(x.prix) })))};
const eur = (v, d) => v.toLocaleString("fr-BE", { minimumFractionDigits: d ? 2 : 0, maximumFractionDigits: d ? 2 : 0 }) + " €";
const shake = (sel, t, amp, n) => { for (let k = 0; k < n; k++) tl.set(sel, { x: (k % 2 ? -1 : 1) * amp * Math.exp(-k / 1.8), y: (k % 2 ? 1 : -1) * amp * 0.6 * Math.exp(-k / 1.8) }, t + k / 30); tl.set(sel, { x: 0, y: 0 }, t + n / 30); };
// 1. Ouverture : trois coupes sèches, chacune avec une poussée lente (le premier cadre est déjà le résultat).
[0, 1, 2].forEach((i) => tl.fromTo("#c" + i + "-in", { scale: 1 }, { scale: 1.05, duration: ${TB / 3}, ease: "none" }, i * ${TB / 3}));
// 2. Accroche : mots un à un, puis la remise s'écrase (onde, secousse, flash).
tl.fromTo("#s0-t span", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.13, stagger: 0.067, ease: "power2.out" }, ${TB});
tl.fromTo("#s0-pre", { opacity: 0 }, { opacity: 1, duration: 0.2 }, ${TB + 0.35});
const g = ${TB + 0.45};
tl.fromTo("#s0-g", { scale: 2.6, rotation: 5, opacity: 0, filter: "blur(10px)" }, { scale: 2.45, opacity: 0.9, filter: "blur(8px)", duration: 0.2, ease: "none" }, g);
tl.to("#s0-g", { scale: 0.965, rotation: 0, opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power2.in" }, g + 0.2);
tl.to("#s0-g", { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, g + 0.4);
tl.fromTo("#s0-ring", { scale: 0.6, opacity: 1 }, { scale: 9, opacity: 0, duration: 0.55, ease: "power3.out" }, g + 0.4);
tl.fromTo("#s0-flash", { opacity: 0.85 }, { opacity: 0, duration: 0.13, ease: "power2.out" }, g + 0.4);
shake("#s0-in", g + 0.4, 18, 6);
tl.fromTo("#s0-be", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, ease: "expo.out" }, g + 0.55);
// La pastille blanche grandit jusqu'à devenir le fond blanc des produits.
tl.to(["#s0-t", "#s0-pre", "#s0-be"], { opacity: 0, filter: "blur(14px)", duration: 0.3, ease: "power2.in" }, ${T0 - 0.6});
tl.to("#s0-g", { scale: 14, color: "#fff", borderRadius: 0, duration: 0.6, ease: "power3.in" }, ${T0 - 0.6});
// 3. Produits.
P.forEach((p, i) => {
  const s = ${T0} + i * ${TP}, q = (id) => "#p" + i + "-" + id;
  if (i === 0) tl.fromTo(q("in"), { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.45, ease: "expo.out" }, s - 0.05);
  else tl.fromTo(q("in"), { x: 300, opacity: 0, filter: "blur(16px)" }, { x: 0, opacity: 1, filter: "blur(0px)", duration: 0.3, ease: "expo.out" }, s);
  for (let k = 0; k < P.length; k++) tl.fromTo(q("b" + k), { scaleX: k < i ? 1 : 0 }, { scaleX: k <= i ? 1 : 0, duration: k === i ? ${TP} : 0.01, ease: "none" }, s);
  tl.fromTo(q("om"), { x: 120 }, { x: -160, duration: ${TP}, ease: "none" }, s);
  tl.fromTo(q("ph"), { scale: 1.16, y: 20 }, { scale: 1, y: 0, duration: 1.0, ease: "expo.out" }, s);
  tl.fromTo(q("nom"), { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.18, ease: "power4.out" }, s + 0.14);
  tl.fromTo(q("av"), { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.15, ease: "power4.out" }, s + 0.28);
  // Le prix d'avant se fait barrer, rétrécit et descend ; le compteur dévale jusqu'au nouveau prix, qui atterrit.
  tl.fromTo(q("tr"), { scaleX: 0 }, { scaleX: 1, duration: 0.26, ease: "power3.out" }, s + 0.62);
  tl.to(q("av"), { scale: 0.4, y: 118, color: "${GRIS}", duration: 0.42, ease: "power3.inOut" }, s + 0.92);
  tl.fromTo(q("nf"), { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1.08, duration: 0.2, ease: "power2.out" }, s + 0.96);
  const o = { v: p.a };
  tl.fromTo(o, { v: p.a }, { v: p.n, duration: 0.62, ease: "power3.inOut", onUpdate: () => { document.querySelector(q("nf")).textContent = eur(p.d ? Math.round(o.v * 100) / 100 : Math.round(o.v), p.d); } }, s + 0.96);
  tl.to(q("nf"), { scale: 0.96, duration: 0.08, ease: "power2.in" }, s + 1.5);
  tl.to(q("nf"), { scale: 1, duration: 0.45, ease: "elastic.out(1, 0.5)" }, s + 1.58);
  tl.fromTo(q("on"), { scale: 0.5, opacity: 0.9 }, { scale: 4.2, opacity: 0, duration: 0.5, ease: "power3.out" }, s + 1.58);
  tl.fromTo(q("pc"), { scale: 0, rotation: -14 }, { scale: 1, rotation: -4, duration: 0.42, ease: "back.out(2)" }, s + 1.72);
  if (document.querySelector(q("bas"))) tl.fromTo(q("bas"), { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.3, ease: "expo.out" }, s + 1.86);
  if (document.querySelector(q("chez"))) tl.fromTo(q("chez"), { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power2.out" }, s + 1.9);
  if (i < P.length - 1) tl.to(q("in"), { x: -300, opacity: 0, filter: "blur(16px)", duration: 0.2, ease: "power3.in" }, s + ${TP} - 0.2);
});
// 4. Fin : ouverture en cercle depuis la pastille, le logo se dessine, puis l'adresse.
tl.fromTo("#fin", { clipPath: "circle(0% at 300px 400px)" }, { clipPath: "circle(150% at 300px 400px)", duration: 0.45, ease: "power3.in" }, ${fin});
tl.fromTo("#fin-wm path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, stagger: 0.03, ease: "power2.inOut" }, ${fin} + 0.2);
tl.fromTo("#fin-s", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power4.out" }, ${fin} + 0.5);
tl.fromTo("#fin-c", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(1.6)" }, ${fin} + 0.6);
tl.fromTo("#fin-b", { opacity: 0 }, { opacity: 1, duration: 0.25 }, ${fin} + 0.75);
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body></html>
`;
writeFileSync(join(P, "index.html"), html);
writeFileSync(join(P, "hyperframes.json"), JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" } }, null, 1));
writeFileSync(join(P, "package.json"), JSON.stringify({ name: "reel", private: true, type: "module" }, null, 1));

// Rendu (Chrome sans écran + FFmpeg), sans télémétrie.
const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1", DO_NOT_TRACK: "1", HYPERFRAMES_SKIP_SKILLS: "1" };
if (process.env.RENDU !== "0") execFileSync("npx", ["--yes", HF, "render", "--quality", process.env.QUALITE ?? "delivery", "-o", "../reel.mp4"], { cwd: P, env, stdio: "inherit" });
const total = TOTAL;

// Textes pour les plateformes.
const tags = "#bonplan #promo #belgique #bonsplans #prix #astuce #shopping #soldes";
writeFileSync(join(OUT, "titre.txt"), `−${choix[0].baisse} % : ${choix[0].nom} et ${choix.length - 1} autres vraies baisses`.slice(0, 95));
writeFileSync(join(OUT, "legende.txt"), [`Les vraies baisses du jour en Belgique 📉`, "", ...choix.map((x) => `• ${x.nom} : ${eur(x.prix)} au lieu de ${eur(x.avant)} (−${x.baisse} %)${x.chez ? ` chez ${x.chez}` : ""}`), "",
  "Prix vérifiés chaque jour, comparés au prix des semaines précédentes. Tous les détails sur quandacheter.com (lien en bio).", "", tags].join("\n"));
writeFileSync(join(OUT, "choix.json"), JSON.stringify(choix.map((x) => ({ slug: x.slug, url: x.url })), null, 1));
console.log(`[reels] ${OUT}/reel.mp4 (${total.toFixed(1)} s) : ${choix.map((x) => `${x.nom} −${x.baisse} %`).join(" | ")}`);
if (process.env.RENDU !== "0" && (!existsSync(join(OUT, "reel.mp4")) || statSync(join(OUT, "reel.mp4")).size < 100000)) process.exit(1);
