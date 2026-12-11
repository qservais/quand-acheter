// Série « Extension Chrome » (lancée à la main) : un vrai écart du jour entre deux magasins pour le même produit
// (d.ecarts, jamais Amazon), puis la bulle de l'extension qui le signale.
//  0–2,5 s   noir : « MÊME PRODUIT, X € DE PLUS CHEZ <magasin>. » là dès la 1re image, photo du produit ;
//  2,5–7,5 s noir : la fiche du magasin cher, puis la bulle QuandAcheter « Moins cher chez <magasin> » et le tampon −X € ;
//  7,5–11 s  rouge : l'extension gratuite pour Chrome ;  11–14 s : quandacheter.com/extension.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROUGE, ENCRE, VERT, esc, eur, lignes, mots, titre, bandeaux, pile, scene, fin, bande, page, photos, preparer, exemplaires, bt, W, maj } from "./commun.mjs";

export async function composer(d, P, { deja }) {
  const vus = new Set(Object.keys(deja ?? {}));
  const l = (d.ecarts ?? []).filter((e) => !vus.has(`ext:${e.slug}`));
  const e = l[0] ?? d.ecarts?.[0];
  if (!e) return null;
  preparer(P);
  const imgs = await photos([e.image, e.image, e.image], P, "x");
  if (!imgs) return null;
  const T1 = bt(5), T2 = bt(15), T3 = bt(22), TOTAL = bt(28), g = eur(e.gap);
  const q = ["MÊME PRODUIT,", `${g} DE PLUS`, ...lignes(`CHEZ ${maj(e.cher.m)}.`, 12, 2)];
  const h = titre("h", q, { w: 700, max: 170, hmax: 500, couleurs: q.map((x, k) => (k === 1 ? ROUGE : "#fff")) });
  const py = Math.min(h.bas + 60, 900 - 300);
  const s1 = scene({ id: "s1", debut: 0, duree: T1, fond: ENCRE, piste: 0, bande: bandeaux("s1", "MÊME PRODUIT"), corps: `
      ${h.html}
      ${pile("p1", imgs, { x: 214, y: py, w: 340, h: 300 })}`, apres: `<div class="flash" id="s1-fl"></div>` });

  const s2 = scene({ id: "s2", debut: T1 - W, duree: T2 - T1 + W, fond: ENCRE, piste: 1, bande: bandeaux("s2", "TU ALLAIS PAYER"), corps: `
      <div class="fiche" id="s2-f">
        <div class="barre"><i></i><i></i><i></i><span>${esc(e.cher.m.toLowerCase())}.be</span></div>
        <div class="ph"><img src="assets/${imgs[0]}" alt=""></div>
        <div class="nm">${esc(e.nom)}</div>
        <div class="px" id="s2-px">${eur(e.cher.p)}</div>
        <div class="btn">Ajouter au panier</div>
      </div>
      <div class="bulle" id="s2-b" data-layout-allow-overlap><div class="bq">QuandAcheter</div><div class="bt">Moins cher chez <b>${esc(e.bas.m)}</b></div><div class="bp">${eur(e.bas.p)}</div></div>
      <div class="tampon" id="s2-t" data-layout-allow-overlap>−${g}</div>` });

  const s3 = scene({ id: "s3", debut: T2 - W, duree: T3 - T2 + W, fond: ROUGE, piste: 2, bande: bandeaux("s3", "GRATUIT", "rgba(255,255,255,.2)"), corps: `
      <div class="gros" id="s3-g">${mots(["L’extension", "gratuite"])}</div>
      <div class="chrome" id="s3-c">pour Chrome</div>
      <div class="phr" id="s3-p">${mots(["Elle compare", "pendant que", "tu achètes."])}</div>` });
  const s4 = fin({ debut: T3 - W, duree: TOTAL - T3 + W, chemin: "/extension", promesse: "Ajoute-la à Chrome" });

  const sfx = [{ role: "whoosh", t: 0.05 }, { role: "impact", t: bt(2) }, { role: "whooshLong", t: T1 }, { role: "pop", t: T1 + bt(3) },
    { role: "impact", t: T1 + bt(6) }, { role: "whooshLong", t: T2 }, { role: "pop", t: T2 + bt(2) }, { role: "whooshLong", t: T3 }, { role: "pop", t: T3 + bt(1) }];

  const css = `
.fiche { position: absolute; left: 104px; top: 60px; width: 560px; height: 820px; background: #fff; color: ${ENCRE}; border-radius: 36px; overflow: hidden; box-shadow: 0 40px 80px rgba(0,0,0,.55); }
.barre { height: 64px; background: #ececef; display: flex; align-items: center; gap: 10px; padding: 0 22px; }
.barre i { width: 16px; height: 16px; border-radius: 50%; background: #c7c7cc; }
.barre span { margin-left: 14px; flex: 1; background: #fff; border-radius: 20px; padding: 6px 18px; font-size: 24px; font-weight: 600; color: #6b6b72; }
.ph { height: 400px; display: grid; place-items: center; background: #f6f6f7; }
.ph img { max-width: 80%; max-height: 360px; object-fit: contain; }
.nm { padding: 22px 32px 0; font-size: 34px; font-weight: 700; line-height: 1.15; height: 120px; overflow: hidden; }
.px { padding: 6px 32px 0; font-size: 92px; font-weight: 800; letter-spacing: -0.04em; }
.btn { position: absolute; left: 32px; right: 32px; bottom: 30px; height: 84px; border-radius: 42px; background: #1a1a1f; color: #fff; display: grid; place-items: center; font-size: 32px; font-weight: 700; }
.bulle { position: absolute; left: 230px; top: 120px; width: 500px; background: ${ENCRE}; color: #fff; border: 6px solid #fff; border-radius: 30px; padding: 22px 30px 26px; box-shadow: 0 30px 60px rgba(0,0,0,.6); }
.bq { display: inline-block; background: ${ROUGE}; color: #fff; font-size: 26px; font-weight: 800; padding: 6px 16px; border-radius: 14px; }
.bt { margin-top: 14px; font-size: 38px; font-weight: 700; line-height: 1.1; }
.bt b { color: #3fd48a; }
.bp { font-size: 96px; font-weight: 800; letter-spacing: -0.04em; line-height: 1.05; color: #3fd48a; }
.tampon { position: absolute; left: 150px; top: 640px; background: ${VERT}; color: #fff; font-size: 120px; font-weight: 800; letter-spacing: -0.04em; padding: 10px 40px 16px; border-radius: 36px; border: 8px solid #fff; box-shadow: 0 30px 60px rgba(0,0,0,.5); }
.gros { position: absolute; left: 0; right: 0; top: 150px; text-align: center; font-size: 120px; font-weight: 800; letter-spacing: -0.04em; line-height: 1; }
.chrome { position: absolute; left: 0; right: 0; top: 430px; text-align: center; font-size: 64px; font-weight: 800; }
.phr { position: absolute; left: 0; right: 0; top: 600px; text-align: center; font-size: 66px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.08; color: rgba(255,255,255,.94); }
`;
  const script = `
const T1 = ${T1}, T2 = ${T2}, T3 = ${T3};
// 1. Accroche.
vie("s1", 0, T1);
${JSON.stringify(q.map((_, k) => k))}.forEach((k) => tl.fromTo("#h-" + k, { x: (k % 2 ? 14 : -14) }, { x: (k % 2 ? -14 : 14), duration: T1, ease: "none" }, 0));
pileEntre("p1", 0.05); pileFlotte("p1", 0.6, T1);
flash("#s1-fl", bt(2), 0.7); shake("#s1-st", bt(2), 18, 6); punch("s1", bt(2));
// 2. La fiche du magasin cher, puis la bulle de l'extension et le tampon.
vie("s2", T1 - W, T2 - T1 + W); volet("s2", "diag", T1);
tl.fromTo("#s2-f", { autoAlpha: 0, y: 120, rotation: -3 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.5, ease: "expo.out" }, T1 - 0.05);
tl.fromTo("#s2-px", { scale: 1 }, { scale: 1.08, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.out" }, T1 + bt(1.5));
tl.fromTo("#s2-b", { autoAlpha: 0, y: -260, scale: 0.7 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.8)" }, T1 + bt(3));
tl.to("#s2-px", { opacity: 0.35, duration: 0.3 }, T1 + bt(3.5));
tl.fromTo("#s2-t", { autoAlpha: 0, scale: 2.6, rotation: 14 }, { autoAlpha: 1, scale: 0.95, rotation: -6, duration: 0.2, ease: "power3.in" }, T1 + bt(6) - 0.2);
tl.to("#s2-t", { scale: 1, rotation: -5, duration: 0.6, ease: "elastic.out(1, 0.45)" }, T1 + bt(6));
shake("#s2-st", T1 + bt(6), 18, 6); punch("s2", T1 + bt(6));
// 3. L'extension.
vie("s3", T2 - W, T3 - T2 + W); volet("s3", "iris", T2, { x: 540, y: 820 });
tl.fromTo("#s3-g .w", { yPercent: 110 }, { yPercent: 0, duration: 0.45, stagger: 0.07, ease: "expo.out" }, T2 - 0.05);
tl.fromTo("#s3-c", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, T2 + bt(1.5));
tl.fromTo("#s3-p .w", { yPercent: 110 }, { yPercent: 0, duration: 0.4, stagger: 0.05, ease: "expo.out" }, T2 + bt(3));
punch("s3", T2 + bt(1.5));
// 4. Fin.
finale("fin", T3, TOTAL);
`;
  const pistes = bande(P, sfx, TOTAL);
  const html = page({ total: TOTAL, css, corps: [s1, s2, s3, s4].join("\n  "), script, pistes });
  exemplaires(P, html); writeFileSync(join(P, "index.html"), html);
  const site = d.site ?? "https://quandacheter.com";
  return {
    titre: `Même produit, ${g} de plus chez ${e.cher.m} : l'extension qui te prévient`,
    legende: [`${e.nom} : ${eur(e.cher.p)} chez ${e.cher.m}, ${eur(e.bas.p)} chez ${e.bas.m} (relevé du ${d.jour}).`, "",
      "Notre extension gratuite pour Chrome compare le prix pendant que tu fais tes achats dans les magasins belges, et te dit s'il est moins cher ailleurs.", "",
      `Ajoute-la : ${site}/extension`, "", "#bonplan #belgique #chrome #extension #prix #quandacheter"].join("\n"),
    choix: [{ slug: `ext:${e.slug}`, url: `${site}/extension/` }],
    resume: `${e.nom} : ${eur(e.cher.p)} (${e.cher.m}) contre ${eur(e.bas.p)} (${e.bas.m})`,
  };
}
