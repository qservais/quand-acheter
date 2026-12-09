// Série « Le Black Friday t'a eu » (lancée à la main) : le bilan agrégé de la dernière édition mesurée (bilans() de
// src/lib/black-friday.ts). Jamais de magasin nommé : seulement les comptes de produits.
//  0–2,5 s    noir : « 1 produit sur 2 n'était PAS moins cher au Black Friday. » là dès la 1re image, pile + étiquette ;
//  2,5–8,5 s  noir : une case par produit mesuré, qui vire au vert (moins cher), au gris (même prix) ou au rouge (plus cher) ;
//  8,5–11,5 s rouge : combien sont passés encore moins cher depuis ;  11,5–15 s : quandacheter.com/black-friday.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { sujetsPossibles } from "./choix.mjs";
import { ROUGE, ENCRE, VERT, lignes, fit, lettres, mots, titre, bandeaux, pile, scene, fin, bande, page, photos, preparer, exemplaires, bt, W } from "./commun.mjs";

export async function composer(d, P, { date, deja }) {
  const b = d.blackFriday;
  if (!b || !b.n) return null;
  preparer(P);
  // Trois photos de sujets différents (décor : aucune n'est désignée).
  const imgs = await photos(sujetsPossibles(d.sujets, {}, date).slice(0, 8).map((s) => s.image), P, "b");
  if (!imgs) return null;
  const pas = b.pareil + b.plus, r = pas / b.n;
  const [part, un] = r >= 0.45 && r <= 0.55 ? ["1 PRODUIT SUR 2", true] : r >= 0.3 && r < 0.37 ? ["1 PRODUIT SUR 3", true] : r > 0.63 && r <= 0.7 ? ["2 PRODUITS SUR 3", false] : r >= 0.72 && r <= 0.78 ? ["3 PRODUITS SUR 4", false] : [`${Math.round(r * 100)} % DES PRODUITS`, false];
  const T1 = bt(5), T2 = bt(17), T3 = bt(23), TOTAL = bt(30);
  const q = [...lignes(part, 10, 2), un ? "N’ÉTAIT PAS" : "N’ÉTAIENT PAS", un ? "MOINS CHER" : "MOINS CHERS", "AU BLACK", "FRIDAY."];
  const h = titre("h", q, { w: 700, max: 200, hmax: 530, couleurs: q.map((x) => (/^N’ÉTAI/.test(x) ? ROUGE : "#fff")) });
  const pw = 380, ph = 270, py = Math.min(h.bas + 64, 930 - ph);
  const s1 = scene({ id: "s1", debut: 0, duree: T1, fond: ENCRE, piste: 0, bande: bandeaux("s1", "BLACK FRIDAY"), corps: `
      ${h.html}
      ${pile("p1", imgs, { x: 194, y: py, w: pw, h: ph })}
      <div class="etiq" id="s1-e" style="left:${194 + pw - 300}px;top:${py + ph - 90}px" data-layout-allow-overlap>BLACK FRIDAY ${b.an}</div>
      <div class="onde" id="s1-on" style="left:${194 + pw - 270}px;top:${py + ph - 170}px;width:240px;height:240px"></div>`, apres: `<div class="flash" id="s1-fl"></div>` });

  // Grille : une case par produit mesuré, les moins chers d'abord, puis même prix, puis plus chers.
  const cases = [...Array(b.moins).fill("v"), ...Array(b.pareil).fill("g"), ...Array(b.plus).fill("r")];
  const cols = 12, rows = Math.ceil(cases.length / cols), c = Math.min(48, Math.floor((650 - 8 * (rows - 1)) / rows)), gw = cols * c + (cols - 1) * 8;
  const grille = cases.map((k, i) => `<i class="cs ${k}" style="left:${(i % cols) * (c + 8)}px;top:${Math.floor(i / cols) * (c + 8)}px;width:${c}px;height:${c}px"></i>`).join("");
  const s2 = scene({ id: "s2", debut: T1 - W, duree: T2 - T1 + W, fond: ENCRE, piste: 1, bande: bandeaux("s2", `${b.n} PRODUITS`), corps: `
      <div class="ent" id="s2-h"><span id="s2-n">0</span> produits mesurés</div>
      <div class="sous" id="s2-s">comparés à leur plus bas des 3 mois d’avant</div>
      <div class="grille" id="s2-g" style="left:${Math.round((768 - gw) / 2)}px;width:${gw}px;height:${rows * (c + 8) - 8}px">${grille}</div>
      <div class="tampon" id="s2-t" data-layout-allow-overlap><b>${pas} sur ${b.n}</b><span>pas moins chers</span></div>
      <div class="leg" id="s2-l">${[["v", b.moins, "moins chers"], ["g", b.pareil, "même prix"], ["r", b.plus, "plus chers"]].map(([k, v, t]) => `<div class="li" id="lg-${k}"><b class="${k}" id="lv-${k}">0</b><span>${t}</span></div>`).join("")}</div>` });

  const a = b.apres, num = a ? a.plus : b.plus, phr = a ? ["sont passés encore", "moins cher depuis."] : ["étaient même", "plus chers."];
  const s3 = scene({ id: "s3", debut: T2 - W, duree: T3 - T2 + W, fond: ROUGE, piste: 2, bande: bandeaux("s3", "ENCORE MOINS CHER", "rgba(255,255,255,.2)"), corps: `
      <div class="nb" id="s3-n">0</div>
      <div class="phr" id="s3-p">${mots(phr)}</div>
      ${a ? `<div class="sous blanc" id="s3-s">sur ${a.n} produits suivis après le Black Friday</div>` : ""}
      ${pile("p3", imgs, { x: 194, y: 620, w: 380, h: 270 })}` });
  const s4 = fin({ debut: T3 - W, duree: TOTAL - T3 + W, chemin: "/black-friday", promesse: "Vérifie le tien" });

  const sfx = [{ role: "whoosh", t: 0.05 }, { role: "impact", t: bt(2) }, { role: "whooshLong", t: T1 }, ...[1, 3, 5].map((k) => ({ role: "pop", t: T1 + bt(k) })),
    { role: "impact", t: T1 + bt(7) }, { role: "whooshLong", t: T2 }, { role: "pop", t: T2 + bt(2) }, { role: "whoosh", t: T2 + bt(4) }, { role: "whooshLong", t: T3 }, { role: "pop", t: T3 + bt(1) }];

  const css = `
.etiq { position: absolute; background: ${ENCRE}; color: #fff; border: 6px solid #fff; font-size: 44px; font-weight: 800; letter-spacing: -0.01em; padding: 10px 26px; border-radius: 18px; white-space: nowrap; box-shadow: 0 16px 30px rgba(0,0,0,.45); }
.ent { position: absolute; left: 0; right: 0; top: 36px; text-align: center; font-size: 56px; font-weight: 800; letter-spacing: -0.02em; }
.ent span { font-variant-numeric: tabular-nums; }
.sous { position: absolute; left: 0; right: 0; top: 104px; text-align: center; font-size: 32px; font-weight: 600; color: rgba(255,255,255,.78); }
.sous.blanc { top: 540px; color: rgba(255,255,255,.92); }
.grille { position: absolute; top: 156px; }
.cs { position: absolute; border-radius: 12px; border: 3px solid rgba(255,255,255,.22); background: transparent; }
.tampon { position: absolute; left: 84px; top: 330px; width: 600px; background: #fff; color: ${ENCRE}; text-align: center; border-radius: 40px; padding: 24px 0 30px; box-shadow: 0 30px 60px rgba(0,0,0,.5); }
.tampon b { display: block; font-size: 118px; font-weight: 800; letter-spacing: -0.04em; line-height: 1; color: ${ROUGE}; }
.tampon span { display: block; font-size: 52px; font-weight: 800; margin-top: 6px; }
.leg { position: absolute; left: 0; right: 0; top: 826px; display: flex; justify-content: space-around; }
.li { text-align: center; width: 240px; }
.li b { display: block; font-size: 62px; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
.li b.v { color: #3fd48a; } .li b.g { color: #c9c9ce; } .li b.r { color: #ff5a4f; }
.li span { display: block; font-size: 30px; font-weight: 700; color: rgba(255,255,255,.88); margin-top: 6px; }
.nb { position: absolute; left: 0; right: 0; top: 64px; text-align: center; font-size: 310px; font-weight: 800; letter-spacing: -0.05em; line-height: 1; font-variant-numeric: tabular-nums; }
.phr { position: absolute; left: 0; right: 0; top: 380px; text-align: center; font-size: 72px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; }
`;
  const script = `
const T1 = ${T1}, T2 = ${T2}, T3 = ${T3};
// 1. Accroche.
vie("s1", 0, T1);
${JSON.stringify(q.map((_, k) => k))}.forEach((k) => tl.fromTo("#h-" + k, { x: (k % 2 ? 14 : -14) }, { x: (k % 2 ? -14 : 14), duration: T1, ease: "none" }, 0));
pileEntre("p1", 0.05); pileFlotte("p1", 0.6, T1); pileBrasse("p1", bt(3.5), 1);
tl.fromTo("#s1-e", { autoAlpha: 0, scale: 3, rotation: -30 }, { autoAlpha: 1, scale: 0.92, rotation: -9, duration: 0.2, ease: "power3.in" }, bt(2) - 0.2);
tl.to("#s1-e", { scale: 1, rotation: -7, duration: 0.6, ease: "elastic.out(1, 0.4)" }, bt(2));
onde("#s1-on", bt(2), 4); flash("#s1-fl", bt(2), 0.7); shake("#s1-st", bt(2), 22, 6); punch("s1", bt(2));
tl.fromTo("#h-${q.findIndex((x) => /^N’ÉTAI/.test(x))} .l", { yPercent: 0 }, { yPercent: -8, duration: 0.12, stagger: 0.025, yoyo: true, repeat: 1, ease: "power2.out" }, bt(3));
// 2. Grille : les cases se remplissent par groupe, les compteurs suivent ; puis le tampon « X sur N ».
vie("s2", T1 - W, T2 - T1 + W); volet("s2", "diag", T1);
tl.fromTo(["#s2-h", "#s2-s"], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.08, ease: "expo.out" }, T1 - 0.05);
compte("#s2-n", 0, ${b.n}, T1, bt(1.5));
tl.fromTo("#s2-g .cs", { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.3, stagger: { each: 0.004, from: "start" }, ease: "back.out(2)" }, T1 - 0.05);
const g = (k, c, t, d) => { tl.to("#s2-g .cs." + k, { backgroundColor: c, borderColor: "rgba(255,255,255,0)", duration: 0.2, stagger: d / Math.max(1, document.querySelectorAll("#s2-g .cs." + k).length), ease: "power2.out" }, t);
  tl.fromTo("#lg-" + k, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "back.out(2)" }, t - 0.05); };
g("v", "${VERT}", T1 + bt(1), bt(2)); compte("#lv-v", 0, ${b.moins}, T1 + bt(1), bt(2));
g("g", "#8a8a91", T1 + bt(3), bt(1.5)); compte("#lv-g", 0, ${b.pareil}, T1 + bt(3), bt(1.5));
g("r", "${ROUGE}", T1 + bt(5), bt(1)); compte("#lv-r", 0, ${b.plus}, T1 + bt(5), bt(1));
tl.to("#s2-g .cs.v", { opacity: 0.25, duration: 0.3, ease: "power2.out" }, T1 + bt(7) - 0.1);
tl.fromTo("#s2-g .cs.g, #s2-g .cs.r", { scale: 1 }, { scale: 1.18, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false }, T1 + bt(7));
tl.fromTo("#s2-t", { autoAlpha: 0, scale: 2.6, rotation: 14 }, { autoAlpha: 1, scale: 0.95, rotation: -4, duration: 0.2, ease: "power3.in" }, T1 + bt(7) - 0.2);
tl.to("#s2-t", { scale: 1, rotation: -3, duration: 0.6, ease: "elastic.out(1, 0.45)" }, T1 + bt(7));
shake("#s2-st", T1 + bt(7), 18, 6); punch("s2", T1 + bt(7));
// 3. Après le Black Friday.
vie("s3", T2 - W, T3 - T2 + W); volet("s3", "iris", T2, { x: 540, y: 820 });
compte("#s3-n", 0, ${num}, T2 - 0.05, bt(2));
tl.fromTo("#s3-n", { scale: 1.5, filter: "blur(10px)" }, { scale: 1, filter: "blur(0px)", duration: bt(2), ease: "power3.out" }, T2 - 0.05);
tl.to("#s3-n", { scale: 1.05, duration: 0.1, yoyo: true, repeat: 1, ease: "power2.out" }, T2 + bt(2));
tl.fromTo("#s3-p .w", { yPercent: 110 }, { yPercent: 0, duration: 0.4, stagger: 0.05, ease: "expo.out" }, T2 + bt(1));
if ($("#s3-s")) tl.fromTo("#s3-s", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "expo.out" }, T2 + bt(2));
pileEntre("p3", T2 + bt(0.5), { dy: 700 }); pileFlotte("p3", T2 + bt(1.5), T3 - T2); pileBrasse("p3", T2 + bt(4), -1);
punch("s3", T2 + bt(2));
// 4. Fin.
finale("fin", T3, TOTAL);
`;
  const pistes = bande(P, sfx, TOTAL);
  const html = page({ total: TOTAL, css, corps: [s1, s2, s3, s4].join("\n  "), script, pistes });
  exemplaires(P, html); writeFileSync(join(P, "index.html"), html);

  const k = Object.keys(deja ?? {}).filter((x) => x.startsWith(`bf:${b.an}-`)).length + 1;
  const phrase = `${part[0]}${part.slice(1).toLowerCase()} ${un ? "n’était pas moins cher" : "n’étaient pas moins chers"} au Black Friday ${b.an}.`;
  return {
    titre: `Black Friday ${b.an} : ${phrase.replace(/ au Black Friday \d+\.$/, "")} #Shorts`,
    legende: [phrase, "", `Sur ${b.n} produits dont nous relevons le prix en Belgique : ${b.moins} moins chers que leur plus bas des 3 mois précédents, ${b.pareil} au même prix, ${b.plus} plus chers.`,
      ...(a ? [`Depuis, ${a.plus} produits sur ${a.n} sont passés encore moins cher.`] : []), "", "Vérifie le tien : quandacheter.com/black-friday", "", "#blackfriday #quandacheter #bonplan #belgique #prix #shopping"].join("\n"),
    choix: [{ slug: `bf:${b.an}-${k}`, url: `${d.site ?? "https://quandacheter.com"}/black-friday/` }],
    resume: `${phrase} (${b.n} mesurés : ${b.moins} / ${b.pareil} / ${b.plus}${a ? ` ; ${a.plus} encore moins cher depuis` : ""})`,
  };
}
