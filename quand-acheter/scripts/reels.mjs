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
  await img.resize(1160, 872, { fit: "inside" }).png().toFile(join(P, "assets", `p${i}.png`));
  // Copie pour l'ouverture : une même source dans deux plans se fait découvrir deux fois au rendu.
  copyFileSync(join(P, "assets", `p${i}.png`), join(P, "assets", `c${i}.png`));
}

// Sons (facultatifs) : scripts/reels-audio/sons.json décrit la musique et les bruitages (CC0, voir CREDITS.md).
// Sans ce dossier, le film sort muet et suit la même grille à 140 BPM.
const AUD = join(import.meta.dirname, "reels-audio");
const sons = existsSync(join(AUD, "sons.json")) ? JSON.parse(readFileSync(join(AUD, "sons.json"), "utf8")) : null;
const BPM = sons?.bpm ?? 140;

// Minutage sur la grille de la musique : chaque temps arrondi à l'image (30 i/s), calculé depuis son indice.
// Zone sûre Shorts/Reels/TikTok : x 120–888, y 288–1248 (l'appli dessine le reste).
// Grammaire (HyperFrames motion.md, video-shotcraft trailer-grammar / slam-entrance / crash-zoom-punch) :
// (mesures de 4 temps ; on change de plan sur la mesure, on coupe sur le temps)
//  0–3 temps   ouverture en 3 coupes sèches d'un temps, titre déjà à l'écran (la 1re image est l'accroche) ;
//  3–8         le fond vire au rouge sous le titre (colour flood), la remise s'écrase au 1er temps de la
//              2e mesure (seul impact du film), puis la pastille blanche devient le fond des produits ;
//  8, 16, 24   un produit toutes les 2 mesures : prix barré, compteur qui dévale, atterrissage sur le temps 3,
//              remise sur le temps 4 ;
//  32–40       fin en cercle depuis la remise : logotype tracé, adresse, « Lien en bio » tenu plus de 2 s.
const bt = (n) => Math.round((n * 60 / BPM) * 30) / 30;
const T0 = bt(8), TP = bt(8), N = choix.length, fin = bt(8 + 8 * N), TOTAL = bt(16 + 8 * N);
const prixA = (x) => eur(x.avant, deci(x.avant) || deci(x.prix));
const prixN = (x) => eur(x.prix, deci(x.avant) || deci(x.prix));
// Taille du grand prix selon sa longueur (tient dans 720 px).
const taille = (x) => Math.min(124, Math.floor(720 / (Math.max(prixA(x).length, prixN(x).length) * 0.56)));
const scene = (x, i) => { const nom = lignes(x.nom, 22, 2);
  return `<div id="p${i}" class="clip scene" data-start="${bt(8 + 8 * i)}" data-duration="${TP}" data-track-index="1"><div class="in" id="p${i}-in"><div class="cam" id="p${i}-cam">
    <div class="ombre" id="p${i}-om" data-t="−${x.baisse}%" data-layout-ignore></div>
    <div class="barre">${choix.map((_, k) => `<b><i id="p${i}-b${k}"></i></b>`).join("")}</div>
    <div class="photo" id="p${i}-ph"><img src="assets/p${i}.png" alt=""></div>
    <div class="pill" id="p${i}-pc">−${x.baisse} %</div>${x.plusBas ? `<div class="bas" id="p${i}-bas">Plus bas jamais vu</div>` : ""}
    <div class="nom" id="p${i}-nom">${nom.map(esc).join("<br>")}</div>
    ${x.chez ? `<div class="chez" id="p${i}-chez">chez ${esc(x.chez)}</div>` : ""}
    <div class="prix" data-layout-allow-overlap style="--t:${taille(x)}px"><div class="avant" id="p${i}-av"><span>${prixA(x)}<i id="p${i}-tr"></i></span></div><div class="neuf" id="p${i}-nf">${prixA(x)}</div><div class="onde" id="p${i}-on"></div></div>
  </div></div></div>`; };

// Sons placés sur l'image qui les cause : le premier transitoire franc arrive une image après le geste.
const pistes = [];
if (sons) {
  const prend = (role, k) => { const l = [].concat(sons[role]); return l[k % l.length]; };
  // Durée réelle de chaque fichier (ffprobe), et une piste libre par son pour qu'aucun ne se chevauche sur sa piste.
  const duree = (f) => +Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(AUD, f)], { encoding: "utf8" })).toFixed(3);
  const fins = [];
  const son = (s, t) => { const f = typeof s === "string" ? { fichier: s } : s; const at = Math.max(0, +(t + 1 / 30 - (f.avance ?? 0)).toFixed(3));
    const d = Math.min(duree(f.fichier), +(TOTAL - at).toFixed(3)); let l = fins.findIndex((e) => e <= at); if (l < 0) l = fins.length; fins[l] = at + d;
    pistes.push(`<audio id="sfx${pistes.length}" class="clip" src="assets/audio/${f.fichier}" data-start="${at}" data-duration="${d}" data-track-index="${9 + l}" data-volume="${f.volume ?? 0.8}"></audio>`); };
  const n = { whoosh: 0, pop: 0 };
  [1, 2].forEach((b) => son(prend("whoosh", n.whoosh++), bt(b)));
  son(prend("whoosh", n.whoosh++), bt(3) - 0.05);
  son(sons.impact, bt(4));
  son(sons.whooshLong, T0 - 0.1); // le pic du souffle sur l'instant le plus rapide de la pastille qui grandit
  choix.forEach((_, i) => { const s = bt(8 + 8 * i);
    if (i > 0) son(prend("whoosh", n.whoosh++), s - 0.04);
    son(prend("pop", n.pop++), s + bt(3)); son(prend("pop", n.pop++), s + bt(4)); });
  son(sons.whooshLong, fin + 0.36);
  const m = sons.musique;
  pistes.unshift(`<audio id="music" class="clip" data-timeline-role="music" src="assets/audio/${m.fichier}" data-start="0" data-duration="${TOTAL}" data-media-start="${m.debut ?? 0}" data-track-index="8" data-volume="${m.volume ?? 0.5}" data-fade-out="0.8"></audio>`);
  mkdirSync(join(P, "assets", "audio"), { recursive: true });
  for (const f of new Set(pistes.map((p) => p.match(/assets\/audio\/([^"]+)/)[1]))) copyFileSync(join(AUD, f), join(P, "assets", "audio", f));
}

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
.cam { position: absolute; inset: 0; transform-origin: 384px 847px; }
/* Accroche : 3 coupes sous le titre, puis le fond vire au rouge et la remise s'écrase */
#s0-fond { position: absolute; inset: 0; background: #fff; z-index: 0; }
#s0 .in { z-index: 1; }
.acc { position: absolute; left: 0; right: 0; top: 40px; text-align: center; font-size: 104px; font-weight: 800; letter-spacing: -0.04em; line-height: 1.0; z-index: 3; }
.acc em { font-style: normal; color: ${ROUGE}; }
.coupe { position: absolute; left: 64px; top: 430px; width: 640px; height: 500px; }
.coupe img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }
.coupe .pill { left: -4px; top: -40px; }
.pre { position: absolute; left: 0; right: 0; top: 410px; text-align: center; color: #fff; font-size: 60px; font-weight: 700; z-index: 3; }
.grosw { position: absolute; left: 0; right: 0; top: 520px; text-align: center; z-index: 1; }
.gros { position: relative; display: inline-block; white-space: nowrap; background: #fff; color: ${ROUGE}; font-size: 210px; font-weight: 800; letter-spacing: -0.05em; padding: 0 64px; border-radius: 200px; line-height: 1.16; }
#s0-ring { position: absolute; left: 50%; top: 50%; width: 200px; height: 200px; margin: -100px 0 0 -100px; border-radius: 50%; border: 12px solid #fff; opacity: 0; }
#s0-flash { position: absolute; inset: 0; background: #fff; opacity: 0; z-index: 4; }
/* Produits */
/* Grand pourcentage fantôme qui défile sous la zone sûre (décor sous l'interface de l'appli, rien à lire). */
.ombre { position: absolute; left: -40px; top: 990px; height: 400px; }
.ombre::before { content: attr(data-t); font-size: 400px; font-weight: 800; letter-spacing: -0.06em; color: #f1f1f2; white-space: nowrap; line-height: 1; }
.barre { position: absolute; left: 24px; right: 24px; top: 0; display: flex; gap: 10px; }
.barre b { flex: 1; height: 8px; border-radius: 4px; background: #e6e6e8; overflow: hidden; }
.barre i { display: block; height: 100%; background: ${ENCRE}; transform-origin: left center; }
.pill { position: absolute; left: 24px; top: 36px; z-index: 2; background: ${ROUGE}; color: #fff; font-size: 76px; font-weight: 800; letter-spacing: -0.03em; padding: 2px 34px 4px; border-radius: 80px; white-space: nowrap; }
.bas { position: absolute; right: 24px; top: 58px; z-index: 2; background: ${VERT}; color: #fff; font-size: 34px; font-weight: 700; padding: 12px 24px; border-radius: 60px; }
.photo { position: absolute; left: 94px; top: 118px; width: 580px; height: 436px; mix-blend-mode: multiply; }
.photo img { width: 100%; height: 100%; object-fit: contain; }
.nom { position: absolute; left: 24px; right: 24px; top: 566px; text-align: center; font-size: 48px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.1; }
.chez { position: absolute; left: 0; right: 0; top: 684px; text-align: center; font-size: 34px; font-weight: 600; color: ${GRIS}; }
.prix { position: absolute; left: 0; right: 0; top: 736px; height: 190px; }
.avant, .neuf { position: absolute; left: 0; right: 0; margin: 0 auto; width: fit-content; top: 46px; text-align: center; font-size: var(--t); font-weight: 800; letter-spacing: -0.045em; line-height: 1.05; font-variant-numeric: tabular-nums; white-space: nowrap; }
.avant { transform-origin: 50% 0; }
.avant span { position: relative; display: inline-block; }
.avant i { position: absolute; left: -5%; width: 110%; top: 46%; height: 13px; border-radius: 8px; background: ${ROUGE}; transform-origin: left center; }
.neuf { color: ${ROUGE}; }
.onde { position: absolute; left: 50%; top: 111px; width: 160px; height: 160px; margin: -80px 0 0 -80px; border-radius: 50%; border: 8px solid ${ROUGE}; opacity: 0; }
/* Fin */
#fin { background: ${ROUGE}; }
#fin .in { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; color: #fff; }
.wm { overflow: visible; }
.wm path { fill: none; stroke-width: 13; stroke-dasharray: 1; }
.slogan { font-size: 50px; font-weight: 700; letter-spacing: -0.02em; margin: 56px 0 60px; line-height: 1.1; }
.cta { background: #fff; color: ${ROUGE}; font-size: 66px; font-weight: 800; letter-spacing: -0.02em; padding: 24px 56px; border-radius: 100px; }
.bio { font-size: 46px; font-weight: 700; margin-top: 44px; }
</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1080" data-height="1920">
  <div id="s0" class="clip scene" data-start="0" data-duration="${T0}" data-track-index="0"><div id="s0-fond"></div><div class="in" id="s0-in">
    <div class="acc" id="s0-t">Ces prix<br>viennent de<br><em id="s0-em">chuter</em></div>
    ${choix.map((x, i) => `<div class="coupe" id="c${i}"><img src="assets/c${i}.png" alt=""><div class="pill" id="c${i}-pc">−${x.baisse} %</div></div>`).join("\n    ")}
    <div class="pre" id="s0-pre" data-layout-allow-overlap>jusqu’à</div>
    <div class="grosw"><div class="gros" id="s0-g">−${choix[0].baisse} %<div id="s0-ring"></div></div></div>
  </div><div id="s0-flash"></div></div>
  ${choix.map(scene).join("\n  ")}
  <div id="fin" class="clip scene" data-start="${fin}" data-duration="${+(TOTAL - fin).toFixed(3)}" data-track-index="0"><div class="in" id="fin-in">
    ${marque("fin-wm", 680, "#fff", "#fff")}
    <div class="slogan" id="fin-s">Les vrais prix,<br>suivis chaque jour</div>
    <div class="cta" id="fin-c">quandacheter.com</div>
    <div class="bio" id="fin-b">Lien en bio</div>
  </div></div>
  ${pistes.join("\n  ")}
</div>
<script>
const tl = gsap.timeline({ paused: true });
const bt = (n) => Math.round((n * 60 / ${BPM}) * 30) / 30;
const P = ${JSON.stringify(choix.map((x) => ({ a: x.avant, n: x.prix, d: deci(x.avant) || deci(x.prix) })))};
const eur = (v, d) => v.toLocaleString("fr-BE", { minimumFractionDigits: d ? 2 : 0, maximumFractionDigits: d ? 2 : 0 }) + " €";
// NB : un fromTo affiche son état de départ dès le début du film ; immediateRender: false pour ce qui doit rester caché avant.
// Secousse à enveloppe exponentielle, une valeur par image (rejouable à n'importe quel instant).
const shake = (sel, t, amp, n) => { for (let k = 0; k < n; k++) tl.set(sel, { x: (k % 2 ? -1 : 1) * amp * Math.exp(-k / 1.8), y: (k % 2 ? 1 : -1) * amp * 0.7 * Math.exp(-k / 1.8) }, t + k / 30); tl.set(sel, { x: 0, y: 0 }, t + n / 30); };

// 1. Ouverture : 3 coupes sèches d'un temps. Chaque plan arrive un peu grand et se pose (réplique d'obturateur),
//    puis pousse lentement ; la remise s'écrase sur la photo. La 1re image montre déjà titre, produit et remise.
[0, 1, 2].forEach((i) => {
  const t = bt(i), c = "#c" + i;
  tl.set(c, { autoAlpha: i === 0 ? 1 : 0 }, 0);
  if (i > 0) tl.set(c, { autoAlpha: 1 }, t);
  if (i < 2) tl.set(c, { autoAlpha: 0 }, bt(i + 1));
  // Le 1er plan est la vignette : posé dès l'image 0 (pas d'arrivée), il pousse seulement.
  if (i > 0) tl.fromTo(c, { scale: 1.1, y: -18 }, { scale: 1, y: 0, duration: 0.2, ease: "expo.out" }, t);
  tl.fromTo(c, { scale: 1 }, { scale: 1.04, duration: bt(i + 1) - t - (i ? 0.2 : 0), ease: "none", immediateRender: !i }, t + (i ? 0.2 : 0));
  if (i > 0) tl.fromTo(c + "-pc", { scale: 1.45, rotation: -10 }, { scale: 1, rotation: -4, duration: 0.24, ease: "back.out(2.2)" }, t);
  else tl.set(c + "-pc", { rotation: -4 }, 0);
});
// 2. Le fond vire au rouge sous le titre (qui reste), la photo s'efface, « jusqu'à », puis la remise s'écrase.
const f = bt(3), g = bt(4);
tl.to("#c2", { scale: 0.7, autoAlpha: 0, filter: "blur(14px)", duration: 0.26, ease: "power3.in" }, f - 0.12);
tl.fromTo("#s0-fond", { backgroundColor: "#ffffff" }, { backgroundColor: "${ROUGE}", duration: 0.4, ease: "power2.inOut" }, f - 0.1);
tl.to("#s0-t", { color: "#ffffff", duration: 0.4, ease: "power2.inOut" }, f - 0.1);
tl.to("#s0-em", { color: "#ffffff", duration: 0.4, ease: "power2.inOut" }, f - 0.1);
tl.fromTo("#s0-pre", { autoAlpha: 0, filter: "blur(8px)" }, { autoAlpha: 1, filter: "blur(0px)", duration: 0.18, ease: "power4.out" }, f + 0.2);
// Remise suspendue devant l'objectif (grande, floue, à demi transparente), puis ease-in : elle s'écrase sur le temps 4.
tl.fromTo("#s0-g", { autoAlpha: 0, scale: 2.8, rotation: 6, filter: "blur(12px)" }, { autoAlpha: 0.85, scale: 2.6, filter: "blur(10px)", duration: g - f - 0.4, ease: "none" }, f + 0.2);
tl.to("#s0-g", { autoAlpha: 1, scale: 0.96, rotation: 0, filter: "blur(0px)", duration: 0.2, ease: "power2.in" }, g - 0.2);
tl.to("#s0-g", { scale: 1, duration: 0.55, ease: "elastic.out(1, 0.45)" }, g);
tl.fromTo("#s0-ring", { scale: 0.6, opacity: 1 }, { scale: 10, opacity: 0, duration: 0.6, ease: "power3.out", immediateRender: false }, g);
tl.fromTo("#s0-flash", { opacity: 0.9 }, { opacity: 0, duration: 0.14, ease: "power2.out", immediateRender: false }, g);
shake("#s0-in", g, 20, 6);
// La pastille blanche devient le monde : elle grandit au-delà du cadre, le reste flou s'efface.
const w = bt(6.5);
tl.to(["#s0-t", "#s0-pre"], { autoAlpha: 0, filter: "blur(15px)", duration: 0.3, ease: "power2.in" }, w);
tl.to("#s0-g", { scale: 14, color: "#ffffff", borderRadius: 0, duration: ${T0} - w, ease: "power3.in" }, w);

// 3. Produits : le prix d'avant se fait barrer et monte se ranger, le compteur dévale et atterrit sur le temps 3,
//    la remise claque sur le temps 4.
P.forEach((p, i) => {
  const s = bt(8 + 8 * i), q = (id) => "#p" + i + "-" + id, land = s + bt(3), badge = s + bt(4), bas = s + bt(4.5);
  if (i === 0) tl.fromTo(q("in"), { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "expo.out" }, s - 0.02);
  else if (i % 2) tl.fromTo(q("in"), { x: 320, filter: "blur(18px)" }, { x: 0, filter: "blur(0px)", duration: 0.32, ease: "expo.out" }, s);
  else tl.fromTo(q("in"), { y: 420, filter: "blur(18px)" }, { y: 0, filter: "blur(0px)", duration: 0.34, ease: "expo.out" }, s);
  for (let k = 0; k < P.length; k++) tl.fromTo(q("b" + k), { scaleX: k < i ? 1 : 0 }, { scaleX: k <= i ? 1 : 0, duration: k === i ? ${TP} : 0.01, ease: "none" }, s);
  tl.fromTo(q("om"), { x: 140 }, { x: -180, duration: ${TP}, ease: "none" }, s);
  tl.fromTo(q("ph"), { scale: 1.18, y: 24 }, { scale: 1, y: 0, duration: 1.0, ease: "expo.out" }, s);
  tl.fromTo(q("nom"), { autoAlpha: 0, filter: "blur(8px)" }, { autoAlpha: 1, filter: "blur(0px)", duration: 0.18, ease: "power4.out" }, s + 0.12);
  tl.fromTo(q("av"), { autoAlpha: 0, filter: "blur(8px)" }, { autoAlpha: 1, filter: "blur(0px)", duration: 0.15, ease: "power4.out" }, s + 0.2);
  tl.fromTo(q("tr"), { scaleX: 0 }, { scaleX: 1, duration: 0.22, ease: "power3.out" }, s + 0.42);
  // L'ancien prix rétrécit et monte se ranger au-dessus ; le nouveau prend sa place et dévale.
  tl.to(q("av"), { scale: 0.42, y: -46, color: "${GRIS}", duration: 0.38, ease: "power3.inOut" }, s + 0.62);
  tl.fromTo(q("nf"), { autoAlpha: 0, scale: 1.2 }, { autoAlpha: 1, scale: 1.06, duration: 0.18, ease: "power2.out" }, s + 0.66);
  const o = { v: p.a };
  tl.fromTo(o, { v: p.a }, { v: p.n, duration: land - s - 0.66, ease: "power3.inOut", onUpdate: () => { document.querySelector(q("nf")).textContent = eur(p.d ? Math.round(o.v * 100) / 100 : Math.round(o.v), p.d); } }, s + 0.66);
  // Atterrissage : écrasement court puis rebond, onde, et poussée de caméra vers le prix (rebond, pas de secousse).
  tl.to(q("nf"), { scale: 0.94, duration: 0.07, ease: "power2.in" }, land - 0.07);
  tl.to(q("nf"), { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.5)" }, land);
  tl.fromTo(q("on"), { scale: 0.5, opacity: 0.9 }, { scale: 4.4, opacity: 0, duration: 0.5, ease: "power3.out", immediateRender: false }, land);
  tl.fromTo(q("cam"), { scale: 1 }, { scale: 1.07, duration: 0.2, ease: "power3.in" }, land - 0.2);
  tl.to(q("cam"), { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.6)" }, land);
  tl.fromTo(q("pc"), { autoAlpha: 0, scale: 2.2, rotation: -18 }, { autoAlpha: 1, scale: 1, rotation: -4, duration: 0.3, ease: "back.out(2.2)" }, badge - 0.1);
  if (document.querySelector(q("bas"))) tl.fromTo(q("bas"), { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: "expo.out" }, bas - 0.1);
  if (document.querySelector(q("chez"))) tl.fromTo(q("chez"), { autoAlpha: 0, filter: "blur(6px)" }, { autoAlpha: 1, filter: "blur(0px)", duration: 0.2, ease: "power4.out" }, bas);
  // Sorties : balayage horizontal vers le 2e, vertical vers le 3e (l'entrée suivante reprend la même direction).
  const e = s + ${TP};
  if (i < P.length - 1) tl.to(q("in"), (i + 1) % 2 ? { x: -320, filter: "blur(18px)", autoAlpha: 0, duration: 0.18, ease: "power3.in" } : { y: -420, filter: "blur(18px)", autoAlpha: 0, duration: 0.18, ease: "power3.in" }, e - 0.18);
});
// 4. Fin : ouverture en cercle depuis la remise du dernier produit, le logotype se trace, puis l'adresse.
tl.fromTo("#fin", { clipPath: "circle(0% at 300px 370px)" }, { clipPath: "circle(150% at 300px 370px)", duration: 0.42, ease: "power3.in" }, ${fin});
tl.fromTo("#fin-wm path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, stagger: 0.03, ease: "power2.inOut" }, ${fin} + 0.2);
tl.fromTo("#fin-s", { autoAlpha: 0, filter: "blur(8px)" }, { autoAlpha: 1, filter: "blur(0px)", duration: 0.2, ease: "power4.out" }, ${fin} + 0.45);
tl.fromTo("#fin-c", { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(1.6)" }, ${fin} + 0.6);
tl.fromTo("#fin-b", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "expo.out" }, ${fin} + 0.85);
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
