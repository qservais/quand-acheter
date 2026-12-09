// Série « Devine le prix » (mardi, jeudi) : un modèle en stock dont le plus bas des 12 derniers mois est connu et nettement
// sous son prix du jour. Trois réponses : la bonne (arrondie à l'euro) et deux leurres à 12–30 %, jamais le prix du jour.
//  0–2 s      noir : « Le plus bas de l'année pour cette Switch 2 ? » là dès la 1re image, la pile arrive, le « ? » claque ;
//  2–8,5 s    rouge : A, B, C tombent un par temps, compte à rebours 3, 2, 1, la bonne réponse s'allume ;
//  8,5–11 s   blanc : le plus bas exact, sa date, la courbe des prix qui se dessine jusqu'à lui ;
//  11–13,5 s  noir : « Aujourd'hui : 499 € chez Bol » ;  13,5–16 s : carte de fin quandacheter.com/<sujet>.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { sujetsPossibles, reponses, graineDuJour } from "./choix.mjs";
import { ROUGE, ENCRE, MOIS, esc, eur, deci, maj, lignes, ce, le, fit, lettres, mots, titre, bandeaux, pile, scene, fin, bande, page, photos, preparer, exemplaires, bt, W } from "./commun.mjs";

export async function composer(d, P, { date, deja }) {
  preparer(P);
  let p = null, imgs = null, rep = null;
  for (const x of sujetsPossibles(d.produits, deja, date, "devine", 60).slice(0, 15)) {
    const r = reponses(Math.round(x.plusBas), Math.round(x.prix), graineDuJour(date));
    if (r.length < 3) continue;
    const autres = d.sujets.find((s) => s.slug === x.sujet)?.images.filter((u) => u !== x.image) ?? [];
    imgs = await photos(autres, P, "d", x.image);
    if (imgs) { p = x; rep = r; break; }
  }
  if (!p) return null;
  const bonne = Math.round(p.plusBas), kb = rep.indexOf(bonne), L = ["A", "B", "C"];

  const T1 = bt(4), T2 = bt(15), T2b = bt(17), T3 = bt(22), T4 = bt(27), TOTAL = bt(32);
  const q = ["LE PLUS BAS", "DE L’ANNÉE", ...lignes("POUR " + maj(ce(p.one)), 12, 3)]; q[q.length - 1] += " ?";
  const h = titre("h", q, { w: 700, max: 210, hmax: 550, couleurs: q.map((_, k) => (k >= 2 ? ROUGE : "#fff")) });
  const pw = 400, ph = 290, px = 184, py = Math.min(h.bas + 64, 930 - ph);
  const s1 = scene({ id: "s1", debut: 0, duree: T1, fond: ENCRE, piste: 0, bande: bandeaux("s1", "DEVINE LE PRIX"), corps: `
      ${h.html}
      ${pile("p1", imgs, { x: px, y: py, w: pw, h: ph })}
      <div class="qm" id="s1-q" style="left:${px + pw - 130}px;top:${py + 10}px" data-layout-allow-overlap>?</div>
      <div class="onde" id="s1-on" style="left:${px + pw - 130}px;top:${py + 10}px;width:200px;height:200px"></div>`, apres: `<div class="flash" id="s1-fl"></div>` });

  const nom = lignes(p.nom, 32, 2);
  const s2 = scene({ id: "s2", debut: T1 - W, duree: T2b - T1 + W, fond: ROUGE, piste: 1, bande: bandeaux("s2", "TA RÉPONSE ?", "rgba(255,255,255,.2)"), corps: `
      <div class="nom" id="s2-n">${mots(nom)}</div>
      ${pile("p2", imgs, { x: 204, y: 160, w: 290, h: 205 })}
      <div class="rebours" id="s2-cd" data-layout-allow-overlap><span id="s2-k">3</span></div>
      ${rep.map((v, k) => `<div class="rep" id="r${k}" style="top:${400 + k * 176}px" data-layout-allow-overlap><b>${L[k]}</b><span>${eur(v, false)}</span><i></i></div>`).join("")}` });

  // Courbe des 12 derniers mois : abscisse au temps, ordonnée entre le plus bas et le plus haut ; le plus bas marqué.
  const hs = p.histo, t0 = Date.parse(hs[0][0]), t1 = Date.parse(hs.at(-1)[0]), lo = Math.min(...hs.map((x) => x[1])), hi = Math.max(...hs.map((x) => x[1]), p.prix);
  const X = (t) => 40 + ((Date.parse(t) - t0) / Math.max(1, t1 - t0)) * 620, Y = (v) => 60 + (1 - (v - lo) / Math.max(1, hi - lo)) * 170;
  let chemin = ""; hs.forEach(([t, v], k) => { chemin += k ? `H${X(t).toFixed(1)}V${Y(v).toFixed(1)}` : `M${X(t).toFixed(1)} ${Y(v).toFixed(1)}`; });
  const imin = hs.findLastIndex((x) => x[1] === lo), mx = X(hs[imin][0]), my = Y(lo);
  const jour = (s) => { const x = new Date(s); return `${x.getUTCDate()} ${MOIS[x.getUTCMonth()]} ${x.getUTCFullYear()}`; };
  const db = deci(p.plusBas), exact = eur(p.plusBas, db);
  const s3 = scene({ id: "s3", debut: T2b - W, duree: T3 - T2b + W, fond: "#ffffff", piste: 2, bande: bandeaux("s3", "PLUS BAS DE L’ANNÉE", "rgba(13,13,13,.07)"), corps: `
      <div class="lab noir" id="s3-l" style="top:36px">Plus bas de l’année</div>
      <div class="gros" id="s3-p" style="top:96px;font-size:${fit(exact, 700, -0.045, 200)}px">${lettres(exact)}</div>
      <div class="lab gris" id="s3-d" style="top:300px">le ${jour(p.plusBasLe)}</div>
      <div class="courbe" id="s3-c"><svg viewBox="0 0 700 300" width="740" height="317">
        <line x1="40" x2="660" y1="${my.toFixed(1)}" y2="${my.toFixed(1)}" stroke="${ROUGE}" stroke-width="4" stroke-dasharray="12 10"/>
        <path id="s3-tr" d="${chemin}" pathLength="1" fill="none" stroke="#ffffff" stroke-width="8" stroke-linejoin="round" stroke-linecap="butt" stroke-dasharray="1" stroke-dashoffset="1"/>
        <circle id="s3-pt" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="16" fill="${ROUGE}" stroke="#fff" stroke-width="7"/>
        <circle id="s3-on" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="16" fill="none" stroke="${ROUGE}" stroke-width="5" opacity="0"/>
      </svg></div>
      <div class="lab gris" id="s3-e" style="top:850px">12 derniers mois</div>` });

  const pj = eur(p.prix, deci(p.prix));
  const s4 = scene({ id: "s4", debut: T3 - W, duree: T4 - T3 + W, fond: ENCRE, piste: 1, bande: bandeaux("s4", "AUJOURD’HUI"), corps: `
      ${pile("p4", imgs, { x: 174, y: 60, w: 420, h: 310 })}
      <div class="lab" id="s4-l" style="top:430px">Aujourd’hui</div>
      <div class="gros blanc" id="s4-p" data-layout-allow-overlap style="top:490px;font-size:${fit(pj, 700, -0.045, 190)}px">${lettres(pj)}</div>
      <div class="chez" id="s4-c">chez ${esc(p.chez)}</div>` });
  const sujet = d.sujets.find((s) => s.slug === p.sujet);
  const s5 = fin({ debut: T4 - W, duree: TOTAL - T4 + W, chemin: `/${p.sujet}`, promesse: "Alerte gratuite quand le prix baisse" });

  const sfx = [{ role: "whoosh", t: 0.05 }, { role: "impact", t: bt(2) }, { role: "whooshLong", t: T1 }, ...[1, 2, 3].map((k) => ({ role: "pop", t: T1 + bt(k) })),
    ...[9, 11, 13].map((k) => ({ role: "pop", t: bt(k) })), { role: "impact", t: T2 }, { role: "whoosh", t: T2b }, { role: "pop", t: T2b + bt(3) },
    { role: "whoosh", t: T3 }, { role: "pop", t: T3 + bt(1) }, { role: "pop", t: T3 + bt(1.5) }, { role: "whooshLong", t: T4 }, { role: "pop", t: T4 + bt(1) }];

  const css = `
.qm { position: absolute; width: 200px; height: 200px; border-radius: 50%; background: ${ROUGE}; border: 12px solid #fff; color: #fff; font-size: 150px; font-weight: 800; line-height: 172px; text-align: center; box-shadow: 0 18px 30px rgba(0,0,0,.45); }
.nom { position: absolute; left: 0; right: 0; top: 52px; text-align: center; font-size: 36px; font-weight: 800; line-height: 1.1; letter-spacing: -0.01em; }
.rebours { position: absolute; left: 510px; top: 150px; width: 190px; height: 190px; border-radius: 50%; background: ${ENCRE}; color: #fff; text-align: center; font-size: 130px; font-weight: 800; line-height: 186px; box-shadow: 0 16px 30px rgba(0,0,0,.35); }
.rebours span { display: inline-block; }
.rep { position: absolute; left: 44px; width: 680px; height: 150px; background: #fff; border-radius: 90px; box-shadow: 0 18px 34px rgba(0,0,0,.28); color: ${ENCRE}; }
.rep b { position: absolute; left: 16px; top: 16px; width: 118px; height: 118px; border-radius: 50%; background: ${ENCRE}; color: #fff; font-size: 72px; font-weight: 800; line-height: 116px; text-align: center; }
.rep span { position: absolute; left: 150px; right: 40px; top: 0; line-height: 150px; text-align: center; font-size: 96px; font-weight: 800; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.rep i { position: absolute; left: 140px; right: 40px; top: 70px; height: 12px; border-radius: 6px; background: ${ROUGE}; transform: scaleX(0); transform-origin: left center; }
.lab { position: absolute; left: 0; right: 0; text-align: center; font-size: 44px; font-weight: 800; color: rgba(255,255,255,.9); }
.lab.noir { color: ${ENCRE}; } .lab.gris { color: #5c5c63; font-weight: 700; }
.gros { position: absolute; left: 0; right: 0; text-align: center; font-weight: 800; letter-spacing: -0.045em; line-height: 1; color: ${ROUGE}; white-space: nowrap; font-variant-numeric: tabular-nums; }
.gros.blanc { color: #fff; }
.courbe { position: absolute; left: 14px; top: 396px; width: 740px; height: 317px; background: ${ENCRE}; border-radius: 34px; box-shadow: 0 24px 50px rgba(0,0,0,.3); padding: 0; overflow: visible; }
.courbe svg { display: block; overflow: visible; }
.chez { position: absolute; left: 0; right: 0; margin: 0 auto; top: 720px; width: fit-content; background: #fff; color: ${ENCRE}; font-size: 54px; font-weight: 800; padding: 14px 40px; border-radius: 60px; }
`;
  const script = `
const T1 = ${T1}, T2 = ${T2}, T2b = ${T2b}, T3 = ${T3}, T4 = ${T4}, KB = ${kb};
// 1. Question : titre déjà là, pile qui arrive, « ? » qui claque.
vie("s1", 0, T1);
${JSON.stringify(q.map((_, k) => k))}.forEach((k) => tl.fromTo("#h-" + k, { x: (k % 2 ? 14 : -14) }, { x: (k % 2 ? -14 : 14), duration: T1, ease: "none" }, 0));
pileEntre("p1", 0.05); pileFlotte("p1", 0.6, T1);
tl.fromTo("#s1-q", { autoAlpha: 0, scale: 3.4, rotation: 50 }, { autoAlpha: 1, scale: 0.9, rotation: 8, duration: 0.2, ease: "power3.in" }, bt(2) - 0.2);
tl.to("#s1-q", { scale: 1, rotation: 12, duration: 0.6, ease: "elastic.out(1, 0.4)" }, bt(2));
tl.to("#s1-q", { rotation: -6, duration: T1 - bt(2) - 0.6, ease: "sine.inOut" }, bt(2) + 0.6);
onde("#s1-on", bt(2), 4); flash("#s1-fl", bt(2), 0.7); shake("#s1-st", bt(2), 22, 6); punch("s1", bt(2));
// 2. Réponses, compte à rebours, la bonne s'allume.
vie("s2", T1 - W, T2b - T1 + W); volet("s2", "monte", T1);
tl.fromTo("#s2-n .w", { yPercent: 110 }, { yPercent: 0, duration: 0.4, stagger: 0.04, ease: "expo.out" }, T1 - 0.05);
pileEntre("p2", T1 - 0.1, { dy: -500, rot: -12 }); pileFlotte("p2", T1 + 0.5, T2b - T1);
[0, 1, 2].forEach((k) => tl.fromTo("#r" + k, { autoAlpha: 0, x: (k % 2 ? 1 : -1) * 700, rotation: (k % 2 ? 1 : -1) * 10 }, { autoAlpha: 1, x: 0, rotation: (k % 2 ? 1 : -1) * 1.2, duration: 0.42, ease: "back.out(1.8)" }, T1 + bt(1 + k) - 0.1));
[0, 1, 2].forEach((k) => tl.to("#r" + k, { y: (k % 2 ? 1 : -1) * 6, rotation: (k % 2 ? -1 : 1) * 1.2, duration: bt(4), ease: "sine.inOut", yoyo: true, repeat: 1 }, T1 + bt(4)));
pileBrasse("p2", T1 + bt(4.5), 1);
tl.fromTo("#s2-cd", { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, bt(8));
["3", "2", "1"].forEach((c, k) => { const t = bt(9 + 2 * k);
  tl.set("#s2-k", { textContent: c }, t - 0.01);
  tl.fromTo("#s2-k", { scale: 2.2, rotation: -20 }, { scale: 1, rotation: 0, duration: 0.3, ease: "back.out(3)", immediateRender: false }, t);
  tl.fromTo("#s2-cd", { scale: 1.12 }, { scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false }, t); });
tl.to("#s2-cd", { autoAlpha: 0, scale: 0.3, duration: 0.2, ease: "power2.in" }, T2 - 0.1);
[0, 1, 2].filter((k) => k !== KB).forEach((k) => { tl.to("#r" + k, { opacity: 0.4, scale: 0.94, duration: 0.25, ease: "power2.out" }, T2); tl.to("#r" + k + " i", { scaleX: 1, duration: 0.22, ease: "power3.out" }, T2 + 0.05); });
tl.to("#r" + KB, { backgroundColor: "${ENCRE}", color: "#ffffff", scale: 1.06, duration: 0.12, ease: "power2.out" }, T2);
tl.to("#r" + KB + " b", { backgroundColor: "${ROUGE}", duration: 0.12 }, T2);
tl.to("#r" + KB, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" }, T2 + 0.12);
shake("#s2-st", T2, 14, 5); punch("s2", T2);
// 3. Le plus bas exact et la courbe.
vie("s3", T2b - W, T3 - T2b + W); volet("s3", "diag", T2b);
tl.fromTo("#s3-l", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "expo.out" }, T2b - 0.05);
tl.fromTo("#s3-p .l", { autoAlpha: 0, y: 90, rotation: 12 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.32, stagger: 0.035, ease: "back.out(2.2)" }, T2b + 0.05);
tl.fromTo("#s3-d", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "expo.out" }, T2b + bt(1));
tl.fromTo("#s3-c", { autoAlpha: 0, y: 80, rotationX: 30 }, { autoAlpha: 1, y: 0, rotationX: 0, duration: 0.45, ease: "expo.out" }, T2b + bt(0.5));
tl.fromTo("#s3-tr", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: bt(3), ease: "power2.inOut" }, T2b + bt(0.75));
tl.fromTo("#s3-pt", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.4, ease: "back.out(3)", immediateRender: false }, T2b + bt(3));
tl.set("#s3-pt", { scale: 0, transformOrigin: "50% 50%" }, 0);
tl.fromTo("#s3-on", { attr: { r: 16 }, opacity: 0.9 }, { attr: { r: 70 }, opacity: 0, duration: 0.6, ease: "power3.out", immediateRender: false }, T2b + bt(3));
tl.fromTo("#s3-e", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, T2b + bt(0.5));
tl.to("#s3-c", { rotation: -1.2, duration: T3 - T2b, ease: "none" }, T2b + 0.45);
// 4. Aujourd'hui.
vie("s4", T3 - W, T4 - T3 + W); volet("s4", "monte", T3);
pileEntre("p4", T3 - 0.1, { dy: -700, rot: 14 }); pileFlotte("p4", T3 + 0.5, T4 - T3);
tl.fromTo("#s4-l", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "expo.out" }, T3);
tl.fromTo("#s4-p .l", { autoAlpha: 0, scale: 2, y: -40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.28, stagger: 0.03, ease: "back.out(2.4)" }, T3 + bt(1) - 0.08);
tl.fromTo("#s4-c", { autoAlpha: 0, scale: 0.5, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: -2, duration: 0.4, ease: "back.out(2.5)" }, T3 + bt(1.25));
punch("s4", T3 + bt(1));
// 5. Fin.
finale("fin", T4, TOTAL);
`;
  const pistes = bande(P, sfx, TOTAL);
  const html = page({ total: TOTAL, css, corps: [s1, s2, s3, s4, s5].join("\n  "), script, pistes });
  exemplaires(P, html); writeFileSync(join(P, "index.html"), html);

  const court = `quandacheter.com/${p.sujet}`, qui = sujet?.nom ?? p.nom;
  return {
    titre: `Devine le prix le plus bas ${le(p.one).replace(/^le /, "du ").replace(/^les /, "des ").replace(/^(la |l’)/, "de $1")} #Shorts`,
    legende: [`Le plus bas de l’année pour ${ce(p.one)} ? (${p.nom})`, "", rep.map((v, k) => `${L[k]} : ${eur(v, false)}`).join("  ·  "), "", "Ta réponse : A, B ou C ?", "",
      `Prix du jour, historique et alerte gratuite : ${court}`, "", "#devineleprix #quandacheter #bonplan #belgique #prix #shopping"].join("\n"),
    choix: [{ slug: `devine:${p.slug}`, url: `${d.site ?? "https://quandacheter.com"}/produit/${p.slug}/` }],
    resume: `${p.nom} : ${rep.map((v, k) => `${L[k]} ${v}`).join(", ")} ; bonne réponse ${L[kb]} (${exact}, aujourd’hui ${pj}) ; ${qui}`,
  };
}
