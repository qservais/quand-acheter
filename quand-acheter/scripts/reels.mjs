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

// Motion design sur la grille de la musique (140 BPM, mesures de 4 temps) : chaque temps arrondi à l'image (30 i/s),
// calculé depuis son indice. Rien n'est un diaporama : typographie cinétique, prix qui roulent, formes et masques
// pour chaque transition, caméra qui pousse en continu. Zone sûre Shorts/Reels/TikTok : x 120–888, y 288–1248.
//  0–8 temps    fond noir, titre justifié déjà à l'écran (la 1re image est l'accroche) ; les lettres de « CHUTER »
//               tombent hors du cadre (temps 1), un bloc rouge monte (temps 2), « jusqu'à », la remise roule de −0
//               à −X % et s'écrase au 1er temps de la 2e mesure (seul impact du film) ;
//  8, 16, 24    un produit toutes les 2 mesures, sur fond noir / rouge / noir, entré par un iris, un balayage
//               diagonal puis vertical : carte photo qui vole en 3D, nom mot à mot, prix barré, compteur qui
//               atterrit sur le temps 4, pastille sur le temps 4,5 ;
//  32–40        iris rouge depuis la pastille : logotype tracé, slogan lettre à lettre, adresse, « Lien en bio ».
const bt = (n) => Math.round((n * 60 / BPM) * 30) / 30;
const W = bt(0.75); // durée d'un volet (il se referme sur le temps fort)
const N = choix.length, T0 = bt(8), TP = bt(8), fin = bt(8 + 8 * N), TOTAL = bt(16 + 8 * N);
const prixA = (x) => eur(x.avant, deci(x.avant) || deci(x.prix));
const prixN = (x) => eur(x.prix, deci(x.avant) || deci(x.prix));
// Chasse de Hanken Grotesk en graisse 800 (millièmes d'em, mesurée dans Chromium) : titres justifiés sans mesure asynchrone.
const ADV = { 0: 560, 1: 560, 2: 560, 3: 560, 4: 560, 5: 560, 6: 560, 7: 560, 8: 560, 9: 560, A: 686, B: 615, C: 711, D: 671, E: 575, F: 555, G: 737, H: 698, I: 269, J: 557, K: 672, L: 507, M: 862, N: 694, O: 747, P: 564, Q: 789, R: 615, S: 579, T: 583, U: 658, V: 677, W: 987, X: 679, Y: 632, Z: 613, À: 686, Â: 686, Ç: 711, É: 575, È: 575, Ê: 575, Ë: 575, Î: 269, Ï: 269, Ô: 747, Ù: 658, Û: 658, Ü: 658, " ": 260, " ": 260, "%": 731, "€": 560, "−": 560, "-": 327, ",": 240, ".": 240, "'": 199, "’": 273, "!": 256, "?": 514, "/": 322, ":": 240, "&": 705, "+": 560 };
const em = (t, ls) => [...t].reduce((a, c) => a + (ADV[c] ?? 600), 0) / 1000 + ls * [...t].length;
const fit = (t, w, ls = -0.03, max = 999) => Math.min(max, Math.floor(w / em(t, ls)));
const lettres = (t) => [...t].map((c) => `<span class="l">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("");
const mots = (lignesTxt) => lignesTxt.map((l) => l.split(" ").map((w) => `<span class="m"><span class="w">${esc(w)}</span></span>`).join(" ")).join("<br>");
// Fonds alternés et couleurs qui en découlent.
const FOND = (i) => (i % 2 ? ROUGE : ENCRE);
const defile = (id, t, y, trait) => `<div class="defile" id="${id}" data-t="${esc(t)}" style="top:${y}px;--trait:${trait}" data-layout-ignore></div>`;
const rangee = (t) => Array(8).fill(t).join("  •  ");

// Accroche : trois lignes justifiées sur 768 px.
const L1 = "CES PRIX", L2 = "VIENNENT DE", L3 = "CHUTER";
const tailles = [L1, L2, L3].map((t) => fit(t, 700));
const tops = [64]; for (let k = 1; k < 3; k++) tops[k] = tops[k - 1] + tailles[k - 1] * 0.9;
const ligne = (id, t, k, cls = "") => `<div class="ligne ${cls}" id="${id}" style="top:${Math.round(tops[k])}px;font-size:${tailles[k]}px">${lettres(t)}</div>`;

const scene = (x, i) => { const nom = lignes(x.nom, 21, 2), sur = i % 2 ? ROUGE : ENCRE, txt = "#ffffff", t = fit(prixA(x), 680, -0.045, 138);
  const trait = i % 2 ? "rgba(255,255,255,.22)" : "rgba(255,255,255,.11)";
  return `<div id="p${i}" class="clip scene" data-start="${+(bt(8 + 8 * i) - W).toFixed(3)}" data-duration="${+(TP + W).toFixed(3)}" data-track-index="${1 + (i % 2)}">
  <div class="stage" id="p${i}-st" style="background:${sur}">
    ${defile(`p${i}-d0`, rangee(`−${x.baisse} %`), -60, trait)}${defile(`p${i}-d1`, rangee(`−${x.baisse} %`), 1280, trait)}${defile(`p${i}-d2`, rangee(`−${x.baisse} %`), 1580, trait)}
    <div class="in"><div class="cam" id="p${i}-cam"><div class="punch" id="p${i}-pu">
      <div class="idx" id="p${i}-idx"><b>0${i + 1}</b>/0${N}</div>${x.plusBas ? `<div class="bas" id="p${i}-bas">Plus bas jamais vu</div>` : ""}
      <div class="carte" id="p${i}-ca"><div class="photo"><img src="assets/p${i}.png" alt=""></div>
        <div class="pill ${i % 2 ? "noire" : ""}" id="p${i}-pc">−${x.baisse} %</div></div>
      <div class="nom" id="p${i}-nom" style="color:${txt}">${mots(nom)}</div>
      ${x.chez ? `<div class="chez" id="p${i}-chez">chez ${esc(x.chez)}</div>` : ""}
      <div class="prix" data-layout-allow-overlap style="--t:${t}px"><div class="avant" id="p${i}-av"><span>${prixA(x)}<i id="p${i}-tr" style="background:${i % 2 ? ENCRE : ROUGE}"></i></span></div><div class="neuf" id="p${i}-nf" style="color:${i % 2 ? "#ffffff" : ROUGE}">${prixA(x)}</div><div class="onde" id="p${i}-on" style="border-color:${i % 2 ? "#ffffff" : ROUGE}"></div></div>
    </div></div></div>
  </div><div class="lame" id="p${i}-lame"></div></div>`; };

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
  son(prend("whoosh", n.whoosh++), bt(1) + 0.12); // les lettres de « CHUTER » tombent
  son(prend("whoosh", n.whoosh++), bt(2) + 0.1); // le bloc rouge monte
  son(sons.impact, bt(4)); // la remise s'écrase
  choix.forEach((_, i) => { const s = bt(8 + 8 * i);
    son(i ? prend("whoosh", n.whoosh++) : sons.whooshLong, s - 0.06); // volet d'entrée (pic sur sa fin)
    son(prend("pop", n.pop++), s + bt(4)); son(prend("pop", n.pop++), s + bt(4.5)); });
  son(sons.whooshLong, fin - 0.06);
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
html, body { width: 1080px; height: 1920px; overflow: hidden; background: ${ENCRE}; }
#root { position: relative; width: 100%; height: 100%; font-family: "Hanken Grotesk", sans-serif; color: #fff; }
.scene { position: absolute; inset: 0; overflow: hidden; }
.stage { position: absolute; inset: 0; overflow: hidden; }
.in { position: absolute; left: 120px; top: 288px; width: 768px; height: 960px; perspective: 1600px; }
.cam { position: absolute; inset: 0; transform-origin: 384px 480px; }
.punch { position: absolute; inset: 0; transform-origin: 384px 700px; }
.l { display: inline-block; }
.m { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: 0.08em; }
.w { display: inline-block; }
/* Bandeaux de texte géant en contour qui défilent (décor, rien à lire) */
.defile { position: absolute; left: -200px; height: 300px; white-space: nowrap; }
.defile::before { content: attr(data-t); font-size: 300px; font-weight: 900; line-height: 1; letter-spacing: -0.04em; color: transparent; -webkit-text-stroke: 3px var(--trait); }
.lame { position: absolute; background: #fff; opacity: 0; pointer-events: none; }
/* Accroche */
#s0 .stage { background: ${ENCRE}; }
#s0-rouge { position: absolute; inset: 0; background: ${ROUGE}; clip-path: polygon(0% 115%, 100% 100%, 100% 115%, 0% 115%); }
.ligne { position: absolute; left: 34px; white-space: nowrap; font-weight: 800; letter-spacing: -0.03em; line-height: 0.9; color: #fff; }
.ligne.rouge { color: ${ROUGE}; }
.pre { position: absolute; left: 0; right: 0; top: 350px; text-align: center; font-size: 64px; font-weight: 800; letter-spacing: -0.02em; }
.grosw { position: absolute; left: 0; right: 0; top: 450px; text-align: center; }
.gros { position: relative; display: inline-block; white-space: nowrap; background: #fff; color: ${ROUGE}; font-size: 230px; font-weight: 800; letter-spacing: -0.05em; padding: 0 60px; border-radius: 200px; line-height: 1.16; font-variant-numeric: tabular-nums; }
#s0-ring { position: absolute; left: 50%; top: 50%; width: 200px; height: 200px; margin: -100px 0 0 -100px; border-radius: 50%; border: 12px solid #fff; opacity: 0; }
#s0-flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
/* Produits */
.idx { position: absolute; left: 30px; top: 40px; font-size: 40px; font-weight: 700; color: rgba(255,255,255,.88); letter-spacing: -0.02em; }
.idx b { font-size: 52px; font-weight: 800; color: #fff; }
.bas { position: absolute; right: 30px; top: 46px; background: ${VERT}; color: #fff; font-size: 32px; font-weight: 700; padding: 10px 22px; border-radius: 60px; }
.carte { position: absolute; left: 104px; top: 150px; width: 560px; height: 390px; background: #fff; border-radius: 34px; box-shadow: 0 40px 70px rgba(0,0,0,.45), 0 10px 20px rgba(0,0,0,.25); transform-style: preserve-3d; }
.photo { position: absolute; inset: 26px; }
.photo img { width: 100%; height: 100%; object-fit: contain; }
.pill { position: absolute; left: -34px; top: -40px; background: ${ROUGE}; color: #fff; font-size: 72px; font-weight: 800; letter-spacing: -0.03em; padding: 0 30px 4px; border-radius: 80px; white-space: nowrap; box-shadow: 0 14px 30px rgba(0,0,0,.35); }
.pill.noire { background: ${ENCRE}; }
.nom { position: absolute; left: 0; right: 0; top: 560px; text-align: center; font-size: 48px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.1; }
.chez { position: absolute; left: 0; right: 0; top: 668px; text-align: center; font-size: 32px; font-weight: 600; color: rgba(255,255,255,.8); }
.prix { position: absolute; left: 0; right: 0; top: 704px; height: 214px; }
.avant, .neuf { position: absolute; left: 0; right: 0; margin: 0 auto; width: fit-content; top: 60px; font-size: var(--t); font-weight: 800; letter-spacing: -0.045em; line-height: 1.0; font-variant-numeric: tabular-nums; white-space: nowrap; }
.avant { transform-origin: 50% 0; color: #fff; }
.avant span { position: relative; display: inline-block; }
.avant i { position: absolute; left: -5%; width: 110%; top: 46%; height: 14px; border-radius: 8px; transform-origin: left center; }
.onde { position: absolute; left: 50%; top: 134px; width: 160px; height: 160px; margin: -80px 0 0 -80px; border-radius: 50%; border: 8px solid; opacity: 0; }
/* Fin */
#fin .stage { background: ${ROUGE}; }
#fin .cam { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.wm { overflow: visible; }
.wm path { fill: none; stroke-width: 13; stroke-dasharray: 1; }
.slogan { font-size: 58px; font-weight: 800; letter-spacing: -0.03em; margin: 54px 0 56px; line-height: 1.05; }
.cta { background: #fff; color: ${ROUGE}; font-size: 66px; font-weight: 800; letter-spacing: -0.02em; padding: 24px 56px; border-radius: 100px; box-shadow: 0 20px 40px rgba(0,0,0,.25); }
.bio { font-size: 46px; font-weight: 800; margin-top: 44px; }
</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1080" data-height="1920">
  <div id="s0" class="clip scene" data-start="0" data-duration="${T0}" data-track-index="0"><div class="stage" id="s0-st">
    ${defile("s0-d0", rangee("PRIX EN CHUTE"), 1300, "rgba(255,255,255,.10)")}${defile("s0-d1", rangee("PRIX EN CHUTE"), 1600, "rgba(255,255,255,.10)")}
    <div id="s0-rouge"></div>
    <div class="in"><div class="cam" id="s0-cam">
      ${ligne("s0-l1", L1, 0)}${ligne("s0-l2", L2, 1)}${ligne("s0-l3", L3, 2, "rouge")}
      <div class="pre" id="s0-pre" data-layout-allow-overlap>${mots(["jusqu’à"])}</div>
      <div class="grosw"><div class="gros" id="s0-g"><span id="s0-n">−0 %</span><div id="s0-ring"></div></div></div>
    </div></div>
    <div id="s0-flash"></div>
  </div></div>
  ${choix.map(scene).join("\n  ")}
  <div id="fin" class="clip scene" data-start="${+(fin - W).toFixed(3)}" data-duration="${+(TOTAL - fin + W).toFixed(3)}" data-track-index="3"><div class="stage" id="fin-st">
    ${defile("fin-d0", rangee("QUANDACHETER.COM"), -60, "rgba(255,255,255,.2)")}${defile("fin-d1", rangee("QUANDACHETER.COM"), 1290, "rgba(255,255,255,.2)")}${defile("fin-d2", rangee("QUANDACHETER.COM"), 1590, "rgba(255,255,255,.2)")}
    <div class="in"><div class="cam" id="fin-cam">
      ${marque("fin-wm", 680, "#fff", "#fff")}
      <div class="slogan" id="fin-s">${lettres("Les vrais prix,")}<br>${lettres("suivis chaque jour")}</div>
      <div class="cta" id="fin-c">quandacheter.com</div>
      <div class="bio" id="fin-b">Lien en bio</div>
    </div></div>
  </div><div class="lame" id="fin-lame"></div></div>
  ${pistes.join("\n  ")}
</div>
<script>
const tl = gsap.timeline({ paused: true });
const bt = (n) => Math.round((n * 60 / ${BPM}) * 30) / 30;
const W = ${W}, TP = ${TP}, FIN = ${fin}, TOTAL = ${TOTAL};
const P = ${JSON.stringify(choix.map((x) => ({ a: x.avant, n: x.prix, d: deci(x.avant) || deci(x.prix), b: x.baisse })))};
const eur = (v, d) => v.toLocaleString("fr-BE", { minimumFractionDigits: d ? 2 : 0, maximumFractionDigits: d ? 2 : 0 }) + " €";
// NB : un fromTo affiche son état de départ dès le début du film ; immediateRender: false pour ce qui doit rester caché avant.
const shake = (sel, t, amp, n) => { for (let k = 0; k < n; k++) tl.set(sel, { x: (k % 2 ? -1 : 1) * amp * Math.exp(-k / 1.8), y: (k % 2 ? 1 : -1) * amp * 0.7 * Math.exp(-k / 1.8) }, t + k / 30); tl.set(sel, { x: 0, y: 0 }, t + n / 30); };
// Bandeaux qui défilent en sens alternés pendant toute la scène.
const defile = (sc, debut, duree) => document.querySelectorAll("#" + sc + " .defile").forEach((el, k) => tl.fromTo(el, { x: k % 2 ? -900 : 0 }, { x: k % 2 ? 0 : -900, duration: duree, ease: "none" }, debut));
// Caméra qui pousse en continu (1 → 1,04), linéaire : rien n'est jamais immobile.
const pousse = (sel, debut, duree) => tl.fromTo(sel, { scale: 1 }, { scale: 1.04, duration: duree, ease: "none" }, debut);

// 1. Accroche (fond noir) : la 1re image est déjà le titre complet.
defile("s0", 0, ${T0}); pousse("#s0-cam", 0, ${T0});
tl.fromTo("#s0-l1", { x: -10 }, { x: 0, duration: bt(1), ease: "power2.out" }, 0);
tl.fromTo("#s0-l2", { x: 10 }, { x: 0, duration: bt(1), ease: "power2.out" }, 0);
// Temps 1 : les lettres de « CHUTER » tombent hors du cadre, une par une, en tournant.
gsap.utils.toArray("#s0-l3 .l").forEach((el, k) => { const t = bt(1) + k * 0.045;
  tl.to(el, { y: -26, rotation: (k % 2 ? 1 : -1) * 4, duration: 0.1, ease: "power2.out" }, t);
  tl.to(el, { y: 1500, rotation: (k % 2 ? 1 : -1) * (25 + k * 9), duration: 0.6, ease: "power3.in" }, t + 0.1); });
// Temps 2 : un bloc rouge monte derrière le titre, bord en biais.
tl.to("#s0-rouge", { clipPath: "polygon(0% -12%, 100% -28%, 100% 115%, 0% 115%)", duration: bt(1), ease: "expo.inOut" }, bt(2) - bt(0.25));
// Temps 3 : « jusqu'à » monte de son masque ; la remise arrive devant l'objectif en roulant de −0 à −X %.
tl.fromTo("#s0-pre .w", { yPercent: 110 }, { yPercent: 0, duration: 0.35, ease: "expo.out" }, bt(3));
const g = bt(4), o0 = { v: 0 };
tl.fromTo("#s0-g", { autoAlpha: 0, scale: 2.8, rotation: 7, filter: "blur(12px)" }, { autoAlpha: 0.9, scale: 2.55, filter: "blur(9px)", duration: g - 0.2 - bt(3.25), ease: "none" }, bt(3.25));
tl.to("#s0-g", { autoAlpha: 1, scale: 0.95, rotation: -2, filter: "blur(0px)", duration: 0.2, ease: "power2.in" }, g - 0.2);
tl.fromTo(o0, { v: 0 }, { v: P[0].b, duration: g - bt(3.25), ease: "power2.in", onUpdate: () => { document.querySelector("#s0-n").textContent = "−" + Math.round(o0.v) + " %"; } }, bt(3.25));
tl.to("#s0-g", { scale: 1, rotation: -2, duration: 0.55, ease: "elastic.out(1, 0.42)" }, g);
tl.fromTo("#s0-ring", { scale: 0.6, opacity: 1 }, { scale: 11, opacity: 0, duration: 0.6, ease: "power3.out", immediateRender: false }, g);
tl.fromTo("#s0-flash", { opacity: 0.9 }, { opacity: 0, duration: 0.14, ease: "power2.out", immediateRender: false }, g);
shake("#s0-st", g, 22, 6);
tl.to(["#s0-l1", "#s0-l2"], { x: (k) => (k ? 12 : -12), duration: bt(4), ease: "none" }, g);

// 2. Produits.
P.forEach((p, i) => {
  const s = bt(8 + 8 * i), q = (id) => "#p" + i + "-" + id, land = s + bt(4), badge = s + bt(4.5), bas = s + bt(1.25), e = s + TP;
  defile("p" + i, s - W, TP + W); pousse(q("cam"), s - W, TP + W);
  // Volet d'entrée qui se referme sur le temps fort : iris, balayage diagonal, puis vertical ; une lame blanche le précède.
  if (i === 0) {
    tl.fromTo(q("st"), { clipPath: "circle(0px at 540px 880px)" }, { clipPath: "circle(1500px at 540px 880px)", duration: W, ease: "power3.in" }, s - W);
    tl.set(q("lame"), { left: 440, top: 780, width: 200, height: 200, borderRadius: "50%", background: "transparent", border: "16px solid #fff", opacity: 1 }, s - W);
    tl.fromTo(q("lame"), { scale: 0 }, { scale: 15, duration: W, ease: "power3.in" }, s - W);
    tl.set(q("lame"), { opacity: 0 }, s);
  } else if (i % 2) {
    tl.fromTo(q("st"), { clipPath: "polygon(0% 0%, 0% 0%, -32% 100%, -32% 100%)" }, { clipPath: "polygon(0% 0%, 135% 0%, 103% 100%, -32% 100%)", duration: W, ease: "power3.in" }, s - W);
    tl.set(q("lame"), { left: -60, top: -300, width: 54, height: 2520, rotation: 9.6, opacity: 1 }, s - W);
    tl.fromTo(q("lame"), { x: -120 }, { x: 1300, duration: W, ease: "power3.in" }, s - W);
    tl.set(q("lame"), { opacity: 0 }, s);
  } else {
    tl.fromTo(q("st"), { clipPath: "polygon(0% 100%, 100% 115%, 100% 115%, 0% 115%)" }, { clipPath: "polygon(0% -18%, 100% 0%, 100% 115%, 0% 115%)", duration: W, ease: "power3.in" }, s - W);
    tl.set(q("lame"), { left: -300, top: 0, width: 1680, height: 54, rotation: 14.9, opacity: 1 }, s - W);
    tl.fromTo(q("lame"), { y: 2080 }, { y: -400, duration: W, ease: "power3.in" }, s - W);
    tl.set(q("lame"), { opacity: 0 }, s);
  }
  // La carte vole en 3D et se pose, légèrement inclinée, puis continue de tourner doucement.
  tl.fromTo(q("ca"), { x: 760, rotationY: -55, rotation: 14, scale: 0.8 }, { x: 0, rotationY: -9, rotation: -3, scale: 1, duration: 0.5, ease: "expo.out" }, s - 0.05);
  tl.to(q("ca"), { rotationY: 5, rotation: -1.5, duration: TP - 0.5, ease: "none" }, s + 0.45);
  tl.fromTo(q("idx"), { x: -60, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.35, ease: "expo.out" }, s);
  tl.fromTo(q("nom") + " .w", { yPercent: 110 }, { yPercent: 0, duration: 0.4, stagger: 0.05, ease: "expo.out" }, s + bt(0.25));
  // Prix d'avant qui claque, barre qui se trace, puis il monte se ranger ; le compteur dévale et atterrit.
  tl.fromTo(q("av"), { autoAlpha: 0, scale: 1.5 }, { autoAlpha: 1, scale: 1, duration: 0.22, ease: "back.out(2)" }, s + bt(1.5));
  tl.fromTo(q("tr"), { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: "power3.out" }, s + bt(2));
  tl.to(q("av"), { scale: 0.4, y: -58, opacity: 0.6, duration: 0.34, ease: "power3.inOut" }, s + bt(2.5));
  tl.fromTo(q("nf"), { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1.06, duration: 0.18, ease: "power2.out" }, s + bt(2.5) + 0.04);
  const o = { v: p.a };
  tl.fromTo(o, { v: p.a }, { v: p.n, duration: land - s - bt(2.5) - 0.04, ease: "power3.inOut", onUpdate: () => { document.querySelector(q("nf")).textContent = eur(p.d ? Math.round(o.v * 100) / 100 : Math.round(o.v), p.d); } }, s + bt(2.5) + 0.04);
  tl.to(q("nf"), { scale: 0.93, duration: 0.07, ease: "power2.in" }, land - 0.07);
  tl.to(q("nf"), { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, land);
  tl.fromTo(q("on"), { scale: 0.5, opacity: 0.9 }, { scale: 4.6, opacity: 0, duration: 0.5, ease: "power3.out", immediateRender: false }, land);
  tl.fromTo(q("pu"), { scale: 1 }, { scale: 1.045, duration: 0.18, ease: "power3.in" }, land - 0.18);
  tl.to(q("pu"), { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.6)" }, land);
  // Pastille avec dépassement, puis le magasin ; « Plus bas jamais vu » arrive avec la carte (le temps de le lire).
  tl.fromTo(q("pc"), { autoAlpha: 0, scale: 2.6, rotation: -24 }, { autoAlpha: 1, scale: 1, rotation: -7, duration: 0.34, ease: "back.out(3)" }, badge - 0.06);
  if (document.querySelector(q("bas"))) tl.fromTo(q("bas"), { autoAlpha: 0, x: 50, scale: 0.8 }, { autoAlpha: 1, x: 0, scale: 1, duration: 0.32, ease: "back.out(2)" }, bas);
  if (document.querySelector(q("chez"))) tl.fromTo(q("chez"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "expo.out" }, badge + 0.1);
});

// 3. Fin : iris rouge depuis la pastille du dernier produit, logotype tracé, slogan lettre à lettre, adresse.
defile("fin", FIN - W, TOTAL - FIN + W); pousse("#fin-cam", FIN - W, TOTAL - FIN + W);
tl.fromTo("#fin-st", { clipPath: "circle(0px at 250px 420px)" }, { clipPath: "circle(2100px at 250px 420px)", duration: W, ease: "power3.in" }, FIN - W);
tl.set("#fin-lame", { left: 150, top: 320, width: 200, height: 200, borderRadius: "50%", background: "transparent", border: "16px solid #fff", opacity: 1 }, FIN - W);
tl.fromTo("#fin-lame", { scale: 0 }, { scale: 21, duration: W, ease: "power3.in" }, FIN - W);
tl.set("#fin-lame", { opacity: 0 }, FIN);
tl.fromTo("#fin-wm path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, stagger: 0.03, ease: "power2.inOut" }, FIN + 0.05);
tl.fromTo("#fin-s .l", { autoAlpha: 0, y: 40, rotation: 8 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.3, stagger: 0.015, ease: "back.out(2)" }, FIN + bt(1));
tl.fromTo("#fin-c", { scale: 0.4, autoAlpha: 0, rotation: -6 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.45, ease: "back.out(2)" }, FIN + bt(2));
tl.fromTo("#fin-b", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "expo.out" }, FIN + bt(2.5));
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
