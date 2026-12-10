// Briques communes des trois séries de Shorts (compositions HyperFrames : HTML + GSAP, github.com/heygen-com/hyperframes).
// Langage visuel : motion design rouge, blanc, noir en Hanken Grotesk ; typographie cinétique, volets en forme, caméra qui
// pousse en continu, cartes photo blanches empilées et inclinées (le geste du site) qui bougent toujours. Grille musicale :
// chaque temps arrondi à l'image (30 i/s). Zone sûre Shorts : x 120–888, y 288–1248 (boîte .in de 768 × 960).
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, existsSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

export const ROUGE = "#e8190c", ENCRE = "#0d0d0d", GRIS = "#5c5c63", VERT = "#0b7048";
export const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const MOIS_COURT = ["JAN", "FÉV", "MARS", "AVR", "MAI", "JUIN", "JUIL", "AOÛT", "SEPT", "OCT", "NOV", "DÉC"];

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const deci = (n) => !Number.isInteger(n);
export const eur = (n, d = deci(n)) => n.toLocaleString("fr-BE", { minimumFractionDigits: d ? 2 : 0, maximumFractionDigits: d ? 2 : 0 }) + " €";
export const maj = (s) => s.toLocaleUpperCase("fr-BE");
// Coupe un texte en lignes d'environ n caractères (au mot), au plus k lignes.
export const lignes = (s, n, k) => { const out = []; let l = ""; for (const w of s.split(/\s+/)) { if ((l + " " + w).trim().length > n && l) { out.push(l); l = w; } else l = (l + " " + w).trim(); } if (l) out.push(l); return out.length > k ? [...out.slice(0, k - 1), out.slice(k - 1).join(" ").slice(0, n - 1) + "…"] : out; };
// « une PS5 » -> « ta PS5 », « une armoire » -> « ton armoire », « un iPhone » -> « ton iPhone », « des AirPods » -> « tes AirPods ».
export const ton = (one) => one.replace(/^une ([aeiouyhAEIOUYH])/, "ton $1").replace(/^une /, "ta ").replace(/^un /, "ton ").replace(/^des /, "tes ");
// « une Switch 2 » -> « cette Switch 2 », « un iPhone » -> « cet iPhone », « un MacBook » -> « ce MacBook ».
export const ce = (one) => one.replace(/^une /, "cette ").replace(/^un ([aeiouyhAEIOUYH])/, "cet $1").replace(/^un /, "ce ").replace(/^des /, "ces ");
// « une Switch 2 » -> « la Switch 2 », « un iPhone » -> « l'iPhone », « des AirPods » -> « les AirPods ».
export const le = (one) => one.replace(/^une ([aeiouyhAEIOUYH])/, "l’$1").replace(/^une /, "la ").replace(/^un ([aeiouyhAEIOUYH])/, "l’$1").replace(/^un /, "le ").replace(/^des /, "les ");
// Le nom seul : « une PS5 » -> « PS5 ».
export const nu = (one) => one.replace(/^(une|un|des) /, "");

// Chasse de Hanken Grotesk en graisse 800 (millièmes d'em, mesurée dans Chromium) : titres justifiés sans mesure asynchrone.
const ADV = { 0: 560, 1: 560, 2: 560, 3: 560, 4: 560, 5: 560, 6: 560, 7: 560, 8: 560, 9: 560, A: 686, B: 615, C: 711, D: 671, E: 575, F: 555, G: 737, H: 698, I: 269, J: 557, K: 672, L: 507, M: 862, N: 694, O: 747, P: 564, Q: 789, R: 615, S: 579, T: 583, U: 658, V: 677, W: 987, X: 679, Y: 632, Z: 613, À: 686, Â: 686, Ç: 711, É: 575, È: 575, Ê: 575, Ë: 575, Î: 269, Ï: 269, Ô: 747, Ù: 658, Û: 658, Ü: 658, Œ: 976,
  a: 548, b: 570, c: 524, d: 570, e: 542, f: 296, g: 525, h: 570, i: 252, j: 252, k: 569, l: 282, m: 848, n: 570, o: 571, p: 570, q: 570, r: 433, s: 472, t: 374, u: 570, v: 539, w: 757, x: 549, y: 539, z: 470, à: 548, â: 548, ç: 524, é: 542, è: 542, ê: 542, ë: 542, î: 252, ï: 252, ô: 571, ù: 570, û: 570, ü: 570, œ: 904,
  " ": 260, " ": 260, " ": 260, "%": 731, "€": 560, "−": 560, "-": 327, ",": 240, ".": 240, "'": 199, "’": 273, "!": 256, "?": 514, "/": 322, ":": 240, "&": 705, "+": 560, "(": 296, ")": 296, "«": 565, "»": 457 };
export const em = (t, ls = 0) => [...t].reduce((a, c) => a + (ADV[c] ?? 600), 0) / 1000 + ls * [...t].length;
export const fit = (t, w, ls = -0.03, max = 999) => Math.min(max, Math.floor(w / em(t, ls)));
export const lettres = (t) => [...t].map((c) => `<span class="l">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("");
export const mots = (l) => l.map((x) => x.split(" ").map((w) => `<span class="m"><span class="w">${esc(w)}</span></span>`).join(" ")).join("<br>");
// Bandeaux de texte géant en contour qui défilent : décor (pseudo-élément, ignoré par les contrôles de texte).
export const defile = (id, t, y, trait) => `<div class="defile" id="${id}" data-t="${esc(Array(8).fill(t).join("  •  "))}" style="top:${y}px;--trait:${trait}" data-layout-ignore></div>`;
export const bandeaux = (id, t, trait = "rgba(255,255,255,.11)") => defile(`${id}-d0`, t, -60, trait) + defile(`${id}-d1`, t, 1290, trait) + defile(`${id}-d2`, t, 1590, trait);
// Titre justifié : chaque ligne remplit la largeur w (taille plafonnée), lignes empilées à partir de y.
export function titre(id, l, { y = 36, w = 700, max = 190, inter = 0.92, couleurs = [], hmax = 9999 } = {}) {
  let t = l.map((x) => fit(x, w, -0.03, max)); const k0 = hmax / (t.reduce((a, b) => a + b, 0) * inter);
  if (k0 < 1) t = t.map((x) => Math.floor(x * k0));
  let h = y;
  const html = l.map((x, k) => { const top = Math.round(h); h += t[k] * inter; return `<div class="ligne" id="${id}-${k}" style="top:${top}px;font-size:${t[k]}px;color:${couleurs[k] ?? "#fff"}">${lettres(x)}</div>`; }).join("");
  return { html, bas: Math.round(h + Math.max(...t) * 0.1) };
}

// Logotype du site (mêmes tracés que src/components/Logo.tsx) ; pathLength=1 pour le tracer à l'écran.
const B = (x) => `M${x + 42} 42A21 21 0 1 1 ${x} 42A21 21 0 1 1 ${x + 42} 42Z`;
const WM1 = [`${B(8)}M50 21V66H62V82H74`, "M84 21V44A19 19 0 0 0 122 44M122 21V63", `${B(142)}M184 21V63`, "M204 63V21M204 40A19 19 0 0 1 242 40V63", `${B(262)}M304 0V63`];
const WM2 = [`${B(334)}M376 21V63`, "M434 28.500A21 21 0 1 0 434 55.500", "M454 0V63M454 40A19 19 0 0 1 492 40V63", "M512 44H553A21 21 0 1 0 547 56.500", "M580 4V48A15 15 0 0 0 597 63M567 23H597", "M610 44H651A21 21 0 1 0 645 56.500", "M670 63V21M670 42A20 20 0 0 1 692 22.500"];
export const marque = (id, w, c1 = ENCRE, c2 = ROUGE) => `<svg id="${id}" class="wm" width="${w}" viewBox="0 -6 702 96">${[[WM1, c1], [WM2, c2]].map(([l, c]) => `<g stroke="${c}">${l.map((d) => `<path pathLength="1" d="${d}"/>`).join("")}</g>`).join("")}</svg>`;

// Projet HyperFrames : police et photos en local (le rendu ne va pas chercher d'images sur le réseau).
export function preparer(P) {
  mkdirSync(join(P, "assets", "fonts"), { recursive: true });
  copyFileSync(process.env.POLICE_TTF ?? join(process.env.HOME ?? "", ".fonts", "HankenGrotesk.ttf"), join(P, "assets", "fonts", "HankenGrotesk.ttf"));
}
// Photo détourée du fond blanc, réduite ; renvoie le chemin relatif au projet, ou null si elle ne se télécharge pas.
export async function photo(url, P, nom) {
  try {
    // Un User-Agent qui dit qui nous sommes : certains marchands refusent celui de Node par défaut.
    const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; quandacheter-shorts/1.0; +https://quandacheter.com)" }, signal: AbortSignal.timeout(20000) });
    if (!r.ok || !/^image\//.test(r.headers.get("content-type") ?? "")) throw new Error(`HTTP ${r.status}`);
    let img = sharp(Buffer.from(await r.arrayBuffer())).flatten({ background: "#ffffff" });
    try { img = sharp(await img.trim({ threshold: 12 }).toBuffer()); } catch {}
    await img.resize(900, 900, { fit: "inside" }).png().toFile(join(P, "assets", `${nom}.png`));
    return `assets/${nom}.png`;
  } catch (e) { console.log(`[shorts] photo écartée (${String(e.message ?? e).slice(0, 60)}) : ${url}`); return null; }
}
// Photos d'une pile (3 cartes, la dernière au-dessus) ; moins de 3 : on les répète ; aucune : null. dessus : la photo
// du produit dont on parle, obligatoire (sans elle, null : on passe au produit suivant).
export async function photos(urls, P, pre, dessus = null) {
  const top = dessus ? await photo(dessus, P, `${pre}9`) : null;
  if (dessus && !top) return null;
  const l = [];
  for (const u of urls) { if (l.length >= (top ? 2 : 3)) break; const x = await photo(u, P, `${pre}${l.length}`); if (x) l.push(x); }
  if (top) l.push(top);
  if (!l.length) return null;
  while (l.length < 3) l.unshift(l.at(-1));
  return l.slice(-3);
}

// Pile de cartes blanches inclinées (les photos du site) : la carte du dessus est la dernière. Chaque carte a son propre
// fichier (une même image dans deux plans se ferait découvrir deux fois au rendu).
export const pile = (id, imgs, { x, y, w, h }) => `<div class="pile" id="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" data-layout-allow-overlap><div class="flot" id="${id}-f">${imgs.map((s, k) => `<div class="carte" id="${id}-c${k}"><img src="${s.replace(/\.png$/, `-${id}${k}.png`)}" alt=""></div>`).join("")}</div></div>`;

// Une scène : fond, bandeaux, boîte sûre qui pousse (cam) et rebondit (punch), lame blanche du volet d'entrée.
export const scene = ({ id, debut, duree, fond, piste, bande, corps, apres = "" }) => `<div id="${id}" class="clip scene" data-start="${+debut.toFixed(3)}" data-duration="${+duree.toFixed(3)}" data-track-index="${piste}">
  <div class="stage" id="${id}-st" style="background:${fond}">${bande ?? ""}
    <div class="in"><div class="cam" id="${id}-cam"><div class="punch" id="${id}-pu">${corps}</div></div></div>${apres}
  </div><div class="lame" id="${id}-lame"></div></div>`;

// Carte de fin : iris rouge, logotype tracé, adresse courte en grand, promesse lettre à lettre.
export function fin({ id = "fin", debut, duree, chemin, promesse }) {
  const t = fit(chemin, 720, -0.03, 150);
  return scene({ id, debut, duree, fond: ROUGE, piste: 3, bande: bandeaux(id, "QUANDACHETER.COM", "rgba(255,255,255,.2)"), corps: `
      ${marque(`${id}-wm`, 560, "#fff", "#fff")}
      <div class="adr" id="${id}-a"><div class="adr1">quandacheter.com</div><div class="adr2" style="font-size:${t}px">${lettres(chemin)}</div></div>
      <div class="promesse" id="${id}-p">${mots(lignes(promesse, 24, 2))}</div>` });
}

// Sons placés sur l'image qui les cause : le premier transitoire franc arrive une image après le geste.
// sfx : [{ role: "whoosh" | "whooshLong" | "pop" | "impact" | "tic", t }]. Musique sur toute la durée, sur le temps fort.
const AUD = join(import.meta.dirname, "..", "reels-audio");
export const sons = existsSync(join(AUD, "sons.json")) ? JSON.parse(readFileSync(join(AUD, "sons.json"), "utf8")) : null;
export const BPM = sons?.bpm ?? 120;
export const bt = (n) => Math.round((n * 60 / BPM) * 30) / 30;
export const W = bt(0.75); // durée d'un volet (il se referme sur le temps fort)
export function bande(P, sfx, total) {
  if (!sons) return "";
  const pistes = [], fins = [], n = {};
  const duree = (f) => +Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(AUD, f)], { encoding: "utf8" })).toFixed(3);
  for (const { role, t } of sfx.toSorted((a, b) => a.t - b.t)) {
    const l0 = [].concat(sons[role] ?? []); if (!l0.length) continue;
    const f = l0[(n[role] = (n[role] ?? -1) + 1) % l0.length], at = Math.max(0, +(t + 1 / 30 - (f.avance ?? 0)).toFixed(3));
    if (at >= total - 0.05) continue;
    const d = Math.min(duree(f.fichier), +(total - at).toFixed(3)); let l = fins.findIndex((e) => e <= at); if (l < 0) l = fins.length; fins[l] = at + d;
    pistes.push(`<audio id="sfx${pistes.length}" class="clip" src="assets/audio/${f.fichier}" data-start="${at}" data-duration="${d}" data-track-index="${9 + l}" data-volume="${f.volume ?? 0.8}"></audio>`);
  }
  const m = sons.musique;
  pistes.unshift(`<audio id="music" class="clip" data-timeline-role="music" src="assets/audio/${m.fichier}" data-start="0" data-duration="${total}" data-media-start="${m.debut ?? 0}" data-track-index="8" data-volume="${m.volume ?? 0.5}" data-fade-out="0.8"></audio>`);
  mkdirSync(join(P, "assets", "audio"), { recursive: true });
  for (const f of new Set(pistes.map((p) => p.match(/assets\/audio\/([^"]+)/)[1]))) copyFileSync(join(AUD, f), join(P, "assets", "audio", f));
  return pistes.join("\n  ");
}

const CSS = `
@font-face { font-family: "Hanken Grotesk"; src: url("assets/fonts/HankenGrotesk.ttf"); font-weight: 100 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: ${ENCRE}; }
#root { position: relative; width: 100%; height: 100%; font-family: "Hanken Grotesk", sans-serif; color: #fff; }
.scene, .stage { position: absolute; inset: 0; overflow: hidden; }
.in { position: absolute; left: 120px; top: 288px; width: 768px; height: 960px; perspective: 1600px; }
.cam { position: absolute; inset: 0; transform-origin: 384px 480px; }
.punch { position: absolute; inset: 0; transform-origin: 384px 480px; }
.l { display: inline-block; }
.m { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: 0.16em; margin-bottom: -0.08em; }
.w { display: inline-block; }
.defile { position: absolute; left: -200px; height: 300px; white-space: nowrap; }
.defile::before { content: attr(data-t); font-size: 300px; font-weight: 900; line-height: 1; letter-spacing: -0.04em; color: transparent; -webkit-text-stroke: 3px var(--trait); }
.lame { position: absolute; background: #fff; opacity: 0; pointer-events: none; }
.flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; }
.ligne { position: absolute; left: 34px; white-space: nowrap; font-weight: 800; letter-spacing: -0.03em; line-height: 0.92; }
.pile { position: absolute; perspective: 1400px; }
.flot { position: absolute; inset: 0; transform-style: preserve-3d; }
.carte { position: absolute; inset: 0; background: #fff; border-radius: 30px; box-shadow: 0 34px 60px rgba(0,0,0,.42), 0 8px 18px rgba(0,0,0,.22); padding: 7%; }
.carte img { width: 100%; height: 100%; object-fit: contain; display: block; }
.onde { position: absolute; border-radius: 50%; border: 8px solid #fff; opacity: 0; pointer-events: none; }
.wm { overflow: visible; display: block; margin: 0 auto; }
.wm path { fill: none; stroke-width: 13; stroke-dasharray: 1; }
#fin .cam { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.adr { margin: 70px 0 54px; }
.adr1 { display: inline-block; background: #fff; color: ${ROUGE}; font-size: 56px; font-weight: 800; letter-spacing: -0.02em; padding: 12px 40px 16px; border-radius: 80px; box-shadow: 0 20px 40px rgba(0,0,0,.25); }
.adr2 { font-weight: 800; letter-spacing: -0.03em; line-height: 1; margin-top: 18px; white-space: nowrap; }
.promesse { font-size: 54px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.08; }
`;

// Fonctions du film (côté navigateur) : grille, secousse, bandeaux, poussée de caméra, volets, piles de cartes, compteurs.
const JS = `
const tl = gsap.timeline({ paused: true });
const bt = (n) => Math.round((n * 60 / BPM) * 30) / 30;
const eur = (v, d) => v.toLocaleString("fr-BE", { minimumFractionDigits: d ? 2 : 0, maximumFractionDigits: d ? 2 : 0 }) + " €";
const $ = (s) => document.querySelector(s);
// NB : un fromTo affiche son état de départ dès le début du film ; immediateRender: false pour ce qui doit rester caché avant.
const shake = (sel, t, amp = 20, n = 6) => { for (let k = 0; k < n; k++) tl.set(sel, { x: (k % 2 ? -1 : 1) * amp * Math.exp(-k / 1.8), y: (k % 2 ? 1 : -1) * amp * 0.7 * Math.exp(-k / 1.8) }, t + k / 30); tl.set(sel, { x: 0, y: 0 }, t + n / 30); };
const flash = (sel, t, o = 0.85) => tl.fromTo(sel, { opacity: o }, { opacity: 0, duration: 0.14, ease: "power2.out", immediateRender: false }, t);
const onde = (sel, t, s = 5) => tl.fromTo(sel, { scale: 0.5, opacity: 0.9 }, { scale: s, opacity: 0, duration: 0.5, ease: "power3.out", immediateRender: false }, t);
// Bandeaux en sens alternés et caméra qui pousse (1 → 1,03) pendant toute la scène : rien n'est jamais immobile.
const vie = (id, debut, duree) => {
  document.querySelectorAll("#" + id + " .defile").forEach((el, k) => tl.fromTo(el, { x: k % 2 ? -900 : 0 }, { x: k % 2 ? 0 : -900, duration: duree, ease: "none" }, debut));
  tl.fromTo("#" + id + "-cam", { scale: 1 }, { scale: 1.03, duration: duree, ease: "none" }, debut);
};
// Coup de poing de caméra sur un temps fort.
const punch = (id, t) => { tl.fromTo("#" + id + "-pu", { scale: 1 }, { scale: 1.035, duration: 0.16, ease: "power3.in", immediateRender: false }, t - 0.16); tl.to("#" + id + "-pu", { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.6)" }, t); };
// Volets d'entrée qui se referment sur le temps fort t : iris, balayage diagonal, montée en biais ; une lame blanche les précède.
const volet = (id, type, t, o = {}) => {
  const st = "#" + id + "-st", lame = "#" + id + "-lame", d = W, a = t - d;
  if (type === "iris") {
    const x = o.x ?? 540, y = o.y ?? 960;
    tl.fromTo(st, { clipPath: "circle(0px at " + x + "px " + y + "px)" }, { clipPath: "circle(2300px at " + x + "px " + y + "px)", duration: d, ease: "power3.in" }, a);
    tl.set(lame, { left: x - 100, top: y - 100, width: 200, height: 200, borderRadius: "50%", background: "transparent", border: "16px solid #fff", opacity: 1 }, a);
    tl.fromTo(lame, { scale: 0 }, { scale: 23, duration: d, ease: "power3.in" }, a);
  } else if (type === "diag") {
    tl.fromTo(st, { clipPath: "polygon(0% 0%, 0% 0%, -32% 100%, -32% 100%)" }, { clipPath: "polygon(0% 0%, 135% 0%, 103% 100%, -32% 100%)", duration: d, ease: "power3.in" }, a);
    tl.set(lame, { left: -60, top: -300, width: 54, height: 2520, rotation: 9.6, opacity: 1 }, a);
    tl.fromTo(lame, { x: -120 }, { x: 1300, duration: d, ease: "power3.in" }, a);
  } else {
    tl.fromTo(st, { clipPath: "polygon(0% 100%, 100% 115%, 100% 115%, 0% 115%)" }, { clipPath: "polygon(0% -18%, 100% 0%, 100% 115%, 0% 115%)", duration: d, ease: "power3.in" }, a);
    tl.set(lame, { left: -300, top: 0, width: 1680, height: 54, rotation: 14.9, opacity: 1 }, a);
    tl.fromTo(lame, { y: 2080 }, { y: -400, duration: d, ease: "power3.in" }, a);
  }
  tl.set(lame, { opacity: 0 }, t);
};
// Piles de cartes : éventail, flottement, brassage. L'ordre des cartes (du fond vers le dessus) est suivi ici.
const piles = {};
const place = (w, h, k, n) => [{ x: -0.09 * w, y: 0.04 * h, rotation: -11, scale: 0.92 }, { x: 0.09 * w, y: -0.05 * h, rotation: 8, scale: 0.96 }, { x: 0, y: 0, rotation: -2.5, scale: 1 }].slice(3 - n)[k];
const pileEntre = (id, t, o = {}) => {
  const el = $("#" + id), w = el.offsetWidth, h = el.offsetHeight, cs = [...el.querySelectorAll(".carte")]; piles[id] = cs;
  cs.forEach((c, k) => tl.set(c, { zIndex: k }, 0));
  tl.fromTo("#" + id + "-f", { y: o.dy ?? 900, rotation: o.rot ?? 16, rotationY: -40, scale: 0.8 }, { y: 0, rotation: 0, rotationY: 0, scale: 1, duration: 0.5, ease: "expo.out" }, t);
  cs.forEach((c, k) => tl.fromTo(c, { x: 0, y: 0, rotation: -2.5, scale: 1 }, { ...place(w, h, k, cs.length), duration: 0.55, ease: "back.out(2.2)" }, t + 0.18 + (cs.length - 1 - k) * 0.06));
};
// Flottement continu (dérive verticale, roulis, inclinaison 3D) sur tout l'intervalle.
const pileFlotte = (id, debut, duree) => { const p = bt(4), n = Math.max(1, Math.ceil(duree / p));
  tl.fromTo("#" + id + "-f", { yPercent: -2, rotationZ: -1.2, rotationY: -7, rotationX: 3 }, { yPercent: 2, rotationZ: 1.2, rotationY: 7, rotationX: -3, duration: p, ease: "sine.inOut", repeat: n - 1, yoyo: true, immediateRender: false }, debut); };
// Brassage : la carte du dessus sort sur le côté puis repasse au fond ; les autres montent d'un rang.
const pileBrasse = (id, t, sens = 1) => {
  const el = $("#" + id), w = el.offsetWidth, h = el.offsetHeight, cs = piles[id], n = cs.length, top = cs[n - 1];
  tl.to(top, { x: sens * 0.95 * w, y: -0.06 * h, rotation: sens * 24, duration: 0.24, ease: "power2.in" }, t);
  tl.set(top, { zIndex: -1 }, t + 0.24);
  tl.to(top, { ...place(w, h, 0, n), duration: 0.36, ease: "power3.out" }, t + 0.24);
  cs.slice(0, -1).forEach((c, k) => { tl.set(c, { zIndex: k + 1 }, t + 0.24); tl.to(c, { ...place(w, h, k + 1, n), duration: 0.4, ease: "back.out(2)" }, t + 0.1 + k * 0.04); });
  piles[id] = [top, ...cs.slice(0, -1)];
};
// Compteur qui roule de a à b (prix ou entier).
const compte = (sel, a, b, t, d, f = (v) => Math.round(v)) => { const o = { v: a }; tl.fromTo(o, { v: a }, { v: b, duration: d, ease: "power3.inOut", onUpdate: () => { $(sel).textContent = f(o.v); } }, t); };
// Carte de fin.
const finale = (id, t, total) => {
  vie(id, t - W, total - t + W); volet(id, "iris", t, { x: 540, y: 1100 });
  tl.fromTo("#" + id + "-wm path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.55, stagger: 0.03, ease: "power2.inOut" }, t + 0.03);
  tl.fromTo("#" + id + "-a .adr1", { scale: 0.4, autoAlpha: 0, rotation: -6 }, { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.42, ease: "back.out(2)" }, t + bt(1));
  tl.fromTo("#" + id + "-a .adr2 .l", { autoAlpha: 0, y: 60, rotation: 10 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.3, stagger: 0.025, ease: "back.out(2.4)" }, t + bt(1.5));
  tl.fromTo("#" + id + "-p .w", { yPercent: 110 }, { yPercent: 0, duration: 0.4, stagger: 0.05, ease: "expo.out" }, t + bt(2.5));
};
`;

// Copie chaque photo référencée par une carte (assets/x-p1c0.png depuis assets/x.png).
export function exemplaires(P, html) {
  for (const [, base, suf] of html.matchAll(/assets\/([\w]+)-(\w+?\d)\.png/g)) copyFileSync(join(P, "assets", `${base}.png`), join(P, "assets", `${base}-${suf}.png`));
}
export const page = ({ total, css, corps, script, pistes }) => `<!doctype html>
<html lang="fr" data-resolution="portrait">
<head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>${CSS}${css}</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="1080" data-height="1920">
  ${corps}
  ${pistes}
</div>
<script>
const BPM = ${BPM}, W = ${W}, TOTAL = ${total};
${JS}
${script}
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body></html>
`;
