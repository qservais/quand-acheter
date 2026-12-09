// Série « N'achète pas maintenant » / « Achète maintenant » (lundi, mercredi, vendredi) : un sujet /quand-acheter/<slug>/.
// Verdict = règle de verdictMois (le mois en cours est-il un mois favorable ?). Aucun chiffre par mois : seulement les mois
// favorables de la page, le prix du jour du modèle le moins cher en stock et, s'il est connu, son plus bas relevé.
//  0–2 s    noir : l'accroche justifiée est là dès la 1re image ; la pile de cartes arrive, le panneau STOP (ou GO) claque ;
//  2–6 s    rouge : la roue des 12 mois tourne, les mois favorables s'allument, elle s'arrête sur le prochain bon mois ;
//  6–10 s   noir : le prix du jour claque, se barre, le compteur roule jusqu'au plus bas relevé ;
//  10–14 s  carte de fin : quandacheter.com/<slug>, « Alerte gratuite quand le prix baisse ».
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { sujetsPossibles, verdict } from "./choix.mjs";
import { ROUGE, ENCRE, VERT, MOIS, MOIS_COURT, esc, eur, deci, maj, lignes, ton, nu, fit, lettres, mots, titre, bandeaux, pile, scene, fin, bande, page, photos, preparer, exemplaires, bt, W } from "./commun.mjs";

export async function composer(d, P, { date, deja }) {
  // Les sujets dont on connaît un plus bas relevé d'abord (la scène des prix a alors un vrai compteur) ; le premier dont
  // une photo au moins se télécharge. La carte du dessus est le modèle dont on montre le prix.
  preparer(P);
  // Un plus bas à moins de 5 % du prix du jour ne raconte rien : ces sujets passent après.
  const net = (x) => x.plusBas && x.plusBas <= x.prix * 0.95;
  const l = [...sujetsPossibles(d.sujets.filter(net), deja, date), ...sujetsPossibles(d.sujets.filter((x) => !net(x)), deja, date)];
  let s = null, imgs = null;
  for (const x of l.slice(0, 8)) { imgs = await photos(x.images.filter((u) => u !== x.image), P, "n", x.image); if (imgs) { s = x; break; } }
  if (!s) return null;
  const v = verdict(s.meilleurs, date), m0 = date.getUTCMonth() + 1, nom = nu(s.one);

  const T1 = bt(4), T2 = bt(12), T3 = bt(20), TOTAL = bt(28);
  const qui = lignes(maj(ton(s.one)), 13, 2); if (v.bon) qui[qui.length - 1] += ".";
  const hook = v.bon ? ["C’EST", "MAINTENANT", "QU’IL FAUT ACHETER", ...qui] : ["N’ACHÈTE", "PAS", ...qui, `EN ${maj(MOIS[m0 - 1])}.`];
  const coul = hook.map((_, k) => (v.bon ? (k >= 3 ? ROUGE : "#fff") : k === 1 ? ROUGE : "#fff"));
  const h = titre("h", hook, { w: 700, max: 210, hmax: 550, couleurs: coul });
  const pw = 400, ph = 290, px = 184, py = Math.min(h.bas + 64, 930 - ph);
  const signe = v.bon
    ? `<svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="110" fill="${VERT}" stroke="#fff" stroke-width="12"/><text x="120" y="152" text-anchor="middle" font-size="96" font-weight="800" fill="#fff" font-family="Hanken Grotesk" letter-spacing="-3">GO</text></svg>`
    : `<svg viewBox="0 0 240 240"><polygon points="70,6 170,6 234,70 234,170 170,234 70,234 6,170 6,70" fill="${ROUGE}" stroke="#fff" stroke-width="12"/><text x="120" y="146" text-anchor="middle" font-size="76" font-weight="800" fill="#fff" font-family="Hanken Grotesk" letter-spacing="-2">STOP</text></svg>`;
  const s1 = scene({ id: "s1", debut: 0, duree: T1, fond: ENCRE, piste: 0, bande: bandeaux("s1", v.bon ? "C’EST LE MOMENT" : "PAS MAINTENANT"), corps: `
      ${h.html}
      ${pile("p1", imgs, { x: px, y: py, w: pw, h: ph })}
      <div class="signe" id="s1-sg" style="left:${px + pw - 150}px;top:${py + 10}px" data-layout-allow-overlap>${signe}</div>
      <div class="onde" id="s1-on" style="left:${px + pw - 150}px;top:${py + 10}px;width:250px;height:250px"></div>`, apres: `<div class="flash" id="s1-fl"></div>` });

  // Roue : le mois en haut est sous l'aiguille ; rotation finale = −(mois − 1) × 30°.
  const cible = v.bon ? m0 : v.prochain, rf = -(cible - 1) * 30, r0 = rf + 720 + 75;
  const roue = MOIS_COURT.map((m, k) => `<div class="mo${s.meilleurs.includes(k + 1) ? " bon" : ""}" id="mo${k + 1}" style="transform:rotate(${k * 30}deg) translateY(-226px)"><span>${m}</span></div>`).join("");
  const capt = v.bon ? "C’EST LE BON MOIS" : "PROCHAIN BON MOIS", grand = maj(MOIS[cible - 1]);
  const s2 = scene({ id: "s2", debut: T1 - W, duree: T2 - T1 + W, fond: ROUGE, piste: 1, bande: bandeaux("s2", "LE BON MOMENT", "rgba(255,255,255,.2)"), corps: `
      <div class="tt" id="s2-t" style="font-size:${fit("LES BONS MOIS", 600, -0.03, 96)}px">${lettres("LES BONS MOIS")}</div>
      <div class="aig" id="s2-ai"></div>
      <div class="roue" id="s2-r"><div class="anneau"></div>${roue}</div>
      ${pile("p2", imgs, { x: 294, y: 393, w: 180, h: 140 })}
      <div class="cap" id="s2-c"><div class="cap1">${mots([capt])}</div><div class="cap2" style="font-size:${fit(grand, 700, -0.03, 104)}px">${lettres(grand)}</div></div>` });

  // Prix : celui du jour du modèle le moins cher en stock, puis (s'il est connu) son plus bas relevé.
  const dd = deci(s.prix) || deci(s.plusBas ?? 0), pa = eur(s.prix, dd), tp = fit(pa, 640, -0.045, 150), modele = lignes(s.modele, 30, 2);
  const s3 = scene({ id: "s3", debut: T2 - W, duree: T3 - T2 + W, fond: ENCRE, piste: 2, bande: bandeaux("s3", s.plusBas ? "PLUS BAS EN 12 MOIS" : "PRIX DU JOUR"), corps: `
      <div class="modele" id="s3-m">${mots(modele)}</div>
      ${pile("p3", imgs, { x: 204, y: 170, w: 360, h: 270 })}
      <div class="lab" id="s3-l1" style="top:470px">${s.plusBas ? "Aujourd’hui" : "Aujourd’hui, dès"}</div>
      <div class="rang" id="s3-a" style="top:520px;font-size:${tp}px" data-layout-allow-overlap><span>${pa}<i id="s3-tr"></i></span></div>
      ${s.plusBas ? `<div class="lab" id="s3-l2" style="top:700px">Plus bas en 12 mois</div>
      <div class="rang rouge" id="s3-n" style="top:750px;font-size:${tp}px">${pa}</div>
      <div class="onde" id="s3-on" style="left:309px;top:755px;width:150px;height:150px;border-color:${ROUGE}"></div>` : `<div class="pastille" id="s3-r">Relevé chaque jour</div>`}` });
  const s4 = fin({ debut: T3 - W, duree: TOTAL - T3 + W, chemin: `/${s.slug}`, promesse: "Alerte gratuite quand le prix baisse" });

  const lus = s.meilleurs.slice(0, 4);
  const sfx = [{ role: "whoosh", t: 0.05 }, { role: "impact", t: bt(2) }, { role: "whooshLong", t: T1 }, ...lus.map((_, k) => ({ role: "pop", t: T1 + bt(1 + k) })),
    { role: "pop", t: T1 + bt(5) }, { role: "whoosh", t: T2 }, { role: "pop", t: T2 + bt(1) }, ...(s.plusBas ? [{ role: "whoosh", t: T2 + bt(3) }, { role: "pop", t: T2 + bt(5) }] : [{ role: "pop", t: T2 + bt(4) }]),
    { role: "whooshLong", t: T3 }, { role: "pop", t: T3 + bt(1) }];

  const css = `
.signe { position: absolute; width: 230px; height: 230px; filter: drop-shadow(0 18px 30px rgba(0,0,0,.45)); }
.signe svg { width: 100%; height: 100%; display: block; }
.tt { position: absolute; left: 0; right: 0; top: 40px; text-align: center; font-weight: 800; letter-spacing: -0.03em; line-height: 1; white-space: nowrap; }
.aig { position: absolute; left: 354px; top: 150px; width: 0; height: 0; border-left: 30px solid transparent; border-right: 30px solid transparent; border-top: 44px solid #fff; z-index: 3; filter: drop-shadow(0 6px 8px rgba(0,0,0,.3)); }
.roue { position: absolute; left: 114px; top: 193px; width: 540px; height: 540px; }
.anneau { position: absolute; inset: 0; border-radius: 50%; border: 10px solid rgba(255,255,255,.9); box-shadow: inset 0 0 0 64px rgba(0,0,0,.10); }
.mo { position: absolute; left: 50%; top: 50%; width: 0; height: 0; }
.mo span { position: absolute; left: -64px; top: -30px; width: 128px; height: 60px; line-height: 60px; text-align: center; font-size: 38px; font-weight: 800; letter-spacing: -0.02em; color: rgba(255,255,255,.84); border-radius: 40px; }
.mo.bon span { color: #fff; }
.cap { position: absolute; left: 0; right: 0; top: 760px; text-align: center; }
.cap1 { font-size: 40px; font-weight: 800; letter-spacing: 0.02em; }
.cap2 { font-weight: 800; letter-spacing: -0.03em; line-height: 1; margin-top: 8px; white-space: nowrap; }
.modele { position: absolute; left: 0; right: 0; top: 36px; text-align: center; font-size: 40px; font-weight: 700; line-height: 1.12; color: rgba(255,255,255,.92); }
.lab { position: absolute; left: 0; right: 0; text-align: center; font-size: 42px; font-weight: 700; color: rgba(255,255,255,.85); }
.rang { position: absolute; left: 0; right: 0; margin: 0 auto; width: fit-content; font-weight: 800; letter-spacing: -0.045em; line-height: 1; font-variant-numeric: tabular-nums; white-space: nowrap; transform-origin: 50% 50%; }
.rang span { position: relative; display: inline-block; }
.rang i { position: absolute; left: -5%; width: 110%; top: 46%; height: 14px; border-radius: 8px; background: ${ROUGE}; transform-origin: left center; transform: scaleX(0); }
.rang.rouge { color: ${ROUGE}; }
.pastille { position: absolute; left: 0; right: 0; margin: 0 auto; top: 760px; width: fit-content; background: #fff; color: ${ENCRE}; font-size: 46px; font-weight: 800; padding: 14px 36px; border-radius: 60px; }
`;
  const script = `
const T1 = ${T1}, T2 = ${T2}, T3 = ${T3};
// 1. Accroche : titre déjà là ; il glisse, la pile arrive, le panneau claque sur le 2e temps.
vie("s1", 0, T1);
${JSON.stringify(hook.map((_, k) => k))}.forEach((k) => tl.fromTo("#h-" + k, { x: (k % 2 ? 14 : -14) }, { x: (k % 2 ? -14 : 14), duration: T1, ease: "none" }, 0));
tl.fromTo("#h-${v.bon ? hook.length - 1 : 1} .l", { yPercent: 0 }, { yPercent: -8, duration: 0.12, stagger: 0.025, yoyo: true, repeat: 1, ease: "power2.out" }, bt(3));
pileEntre("p1", 0.05); pileFlotte("p1", 0.6, T1);
tl.fromTo("#s1-sg", { autoAlpha: 0, scale: 3.2, rotation: -40 }, { autoAlpha: 1, scale: 0.92, rotation: -10, duration: 0.2, ease: "power3.in" }, bt(2) - 0.2);
tl.to("#s1-sg", { scale: 1, rotation: -8, duration: 0.6, ease: "elastic.out(1, 0.4)" }, bt(2));
tl.to("#s1-sg", { rotation: -4, scale: 1.04, duration: T1 - bt(2) - 0.6, ease: "none" }, bt(2) + 0.6);
onde("#s1-on", bt(2), 4); flash("#s1-fl", bt(2), 0.7); shake("#s1-st", bt(2), 22, 6); punch("s1", bt(2));
// 2. Roue des mois.
vie("s2", T1 - W, T2 - T1 + W); volet("s2", "monte", T1);
tl.fromTo("#s2-t .l", { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.02, ease: "back.out(2)" }, T1 - 0.1);
tl.fromTo("#s2-r", { rotation: ${r0}, scale: 0.7 }, { rotation: ${rf}, scale: 1, duration: bt(5.75), ease: "expo.out" }, T1 - W);
tl.fromTo("#s2-ai", { y: -60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: "back.out(3)" }, T1);
${JSON.stringify(lus)}.forEach((m, k) => { const t = T1 + bt(1 + k), sp = "#mo" + m + " span";
  tl.fromTo(sp, { backgroundColor: "rgba(255,255,255,0)", color: "rgba(255,255,255,1)", scale: 1 }, { backgroundColor: "#ffffff", color: "${ROUGE}", scale: 1.25, duration: 0.12, ease: "power2.out", immediateRender: false }, t);
  tl.to(sp, { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.5)" }, t + 0.12); });
pileEntre("p2", T1 + bt(0.5), { dy: 300 }); pileFlotte("p2", T1 + bt(1.5), T2 - T1);
pileBrasse("p2", T1 + bt(3.5), -1);
tl.fromTo("#mo${cible} span", { boxShadow: "0 0 0 0px rgba(255,255,255,0)" }, { boxShadow: "0 0 0 10px rgba(255,255,255,.55)", duration: 0.3, ease: "power2.out", immediateRender: false }, T1 + bt(5));
tl.fromTo("#s2-c .cap1 .w", { yPercent: 110 }, { yPercent: 0, duration: 0.35, stagger: 0.04, ease: "expo.out" }, T1 + bt(4));
tl.fromTo("#s2-c .cap2 .l", { autoAlpha: 0, scale: 2.4, y: -30 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.3, stagger: 0.03, ease: "back.out(2.5)" }, T1 + bt(5) - 0.06);
punch("s2", T1 + bt(5));
// 3. Prix.
vie("s3", T2 - W, T3 - T2 + W); volet("s3", "diag", T2);
tl.fromTo("#s3-m .w", { yPercent: 110 }, { yPercent: 0, duration: 0.4, stagger: 0.04, ease: "expo.out" }, T2);
pileEntre("p3", T2 - 0.1, { dy: -700, rot: -14 }); pileFlotte("p3", T2 + 0.5, T3 - T2);
pileBrasse("p3", T2 + bt(6.5), 1);
tl.fromTo("#s3-l1", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "expo.out" }, T2 + bt(1) - 0.1);
tl.fromTo("#s3-a", { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: 0.22, ease: "back.out(2)" }, T2 + bt(1) - 0.06);
${s.plusBas ? `
tl.fromTo("#s3-tr", { scaleX: 0 }, { scaleX: 1, duration: 0.22, ease: "power3.out" }, T2 + bt(2.5));
tl.to(["#s3-a", "#s3-l1"], { scale: 0.7, opacity: 0.55, duration: 0.35, ease: "power3.inOut" }, T2 + bt(3));
tl.fromTo("#s3-l2", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "expo.out" }, T2 + bt(3));
tl.fromTo("#s3-n", { autoAlpha: 0, scale: 1.2 }, { autoAlpha: 1, scale: 1.05, duration: 0.18, ease: "power2.out" }, T2 + bt(3) + 0.04);
compte("#s3-n", ${s.prix}, ${s.plusBas ?? 0}, T2 + bt(3) + 0.04, bt(2) - 0.04, (x) => eur(${dd} ? Math.round(x * 100) / 100 : Math.round(x), ${dd}));
tl.to("#s3-n", { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, T2 + bt(5));
onde("#s3-on", T2 + bt(5), 4.4); punch("s3", T2 + bt(5));` : `
tl.fromTo("#s3-r", { autoAlpha: 0, scale: 0.5, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: -2, duration: 0.4, ease: "back.out(2.5)" }, T2 + bt(4) - 0.06);
tl.to("#s3-a", { scale: 1.06, duration: T3 - T2 - bt(1), ease: "none" }, T2 + bt(1) + 0.2);`}
// 4. Fin.
finale("fin", T3, TOTAL);
`;
  const pistes = bande(P, sfx, TOTAL);
  const html = page({ total: TOTAL, css, corps: [s1, s2, s3, s4].join("\n  "), script, pistes });
  exemplaires(P, html); writeFileSync(join(P, "index.html"), html);

  const court = `quandacheter.com/${s.slug}`, mois = s.meilleurs.map((m) => MOIS[m - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
  const phrase = v.bon ? `C’est maintenant qu’il faut acheter ${ton(s.one)}.` : `N’achète pas ${ton(s.one)} en ${MOIS[m0 - 1]}.`;
  return {
    titre: `Quand acheter ${s.one} ? Le bon mois en Belgique #Shorts`,
    legende: [phrase, "", `Les mois favorables pour ${s.one} : ${mois}.`, `Aujourd’hui : ${s.modele} à ${eur(s.prix)}${s.plusBas ? ` (plus bas des 12 derniers mois : ${eur(s.plusBas)})` : ""}.`, "",
      `Historique des prix et alerte gratuite : ${court}`, "", "#quandacheter #bonplan #belgique #prix #astuce #shopping"].join("\n"),
    choix: [{ slug: `qa:${s.slug}`, url: s.url }],
    resume: `${phrase} (${nom})`,
  };
}
