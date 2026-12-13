// Série « Cadeaux » : quatre vidéos datées de décembre 2026 (POSTS), en plus du Short du jour.
// Trois cadeaux Coolblue par vidéo, aux prix relevés le jour même. Un prix qui n'est plus le plus bas relevé, un produit
// épuisé ou un modèle moins cher ailleurs : erreur, donc pas de vidéo (youtube.yml n'envoie qu'un passage réussi).
//  0–2,5 s noir : l'accroche ;  puis 3,5 s par cadeau ;  13–16 s : quandacheter.com/idees-cadeaux.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROUGE, ENCRE, VERT, esc, eur, maj, titre, fit, bandeaux, pile, scene, fin, bande, page, photo, preparer, exemplaires, bt, W } from "./commun.mjs";

const DATA = join(import.meta.dirname, "../../data");
const ECART = 1; // un autre marchand à moins d'un euro près : même prix
// pareil : les autres fiches du même modèle (autres marchands, autres couleurs), pour ne jamais montrer un prix battu ailleurs.
export const CADEAUX = {
  bose: { id: "coolblue-953954", nom: "Bose QC Earbuds", quoi: "Écouteurs sans fil", pareil: /bose.*quietcomfort earbuds(?! ?ultra)/i },
  jbl: { id: "coolblue-959873", nom: "JBL Flip 7", quoi: "Enceinte portable", pareil: /jbl.*flip 7(?!\d)/i },
  sport: { id: "coolblue-953322", nom: "Soundcore Sport X20", quoi: "Écouteurs de sport", pareil: /soundcore.*sport x20/i },
  gopro: { id: "coolblue-953646", nom: "GoPro HERO", quoi: "Caméra d’action", pareil: /^gopro hero(?! ?\d)/i },
  garmin: { id: "coolblue-944160", nom: "Garmin Forerunner 165", quoi: "Montre de course", pareil: /forerunner 165(?! music)/i },
  dji: { id: "coolblue-934272", nom: "DJI Osmo Action 4", quoi: "Caméra d’action", pareil: /osmo action 4/i },
  airfryer: { id: "coolblue-959815", nom: "Airfryer Philips NA154", quoi: "Friteuse à air", pareil: /\bna154/i },
  liberty: { id: "coolblue-964773", nom: "Soundcore Liberty 5", quoi: "Écouteurs sans fil", pareil: /soundcore.*liberty 5(?! pro)/i },
  sony: { id: "coolblue-930336", nom: "Sony WF-1000XM5", quoi: "Écouteurs sans fil", pareil: /wf-?1000xm5/i },
  // Pack suivi depuis peu : l'argument est la console sans jeu, plus chère.
  switch: { id: "coolblue-987166", nom: "Switch Lite + 1 jeu", quoi: "Console portable", pareil: /switch lite/i, seule: "coolblue-882297" },
};
const BAS = "On suit ces prix chez Coolblue et on ne les a jamais vus plus bas.";
export const POSTS = {
  "2026-12-14": { q: ["3 CADEAUX", "QUI SONNENT", "BIEN"], l: ["bose", "jbl", "sport"], titre: "3 cadeaux son au plus bas prix", intro: "Pour ceux qui mettent de la musique jusque dans la salle de bain.", suite: BAS },
  "2026-12-16": { q: ["IL NE TIENT", "PAS EN PLACE ?", "3 CADEAUX"], l: ["gopro", "garmin", "dji"], titre: "3 cadeaux pour ceux qui ne tiennent pas en place", intro: "Pour la personne qui répond « je suis en rando » à chaque appel.",
    suite: "La Garmin, c'est pour courir. Les deux autres, pour filmer les chutes. Les trois sont au plus bas prix qu'on ait relevé chez Coolblue." },
  "2026-12-18": { q: ["3 CADEAUX", "À MOINS", "DE 100 €"], l: ["airfryer", "jbl", "liberty"], max: 100, titre: "3 cadeaux à moins de 100 €", intro: "Budget de 100 €, papier cadeau compris.", suite: "Prix Coolblue, les plus bas qu'on ait relevés pour ces trois-là." },
  "2026-12-20": { q: ["NOËL, C’EST", "VENDREDI.", "PAS DE PANIQUE"], l: ["switch", "sony", "airfryer"], titre: "Noël, c'est vendredi : 3 cadeaux pour les retardataires", intro: "Tu n'as encore rien acheté ? Nous non plus.",
    suite: "Regarde bien le délai de livraison affiché par le magasin avant de commander." },
};

// Le prix du jour, ou une erreur. p : la fiche ; autres : [{ id, prix }] en stock pour le même modèle ; seule : prix de la console sans jeu.
export function verifier(c, p, autres, jour, { max, seule } = {}) {
  const h = p?.history ?? [], x = h.at(-1), non = (m) => { throw new Error(`${c.nom} : ${m}`); };
  if (!x || p.lastSeen !== jour) non(`pas de relevé du ${jour}`);
  if (x.s !== 1) non("épuisé");
  const bas = Math.min(...h.map((y) => y.p));
  if (c.seule ? !(x.p < seule) : x.p > bas) non(c.seule ? `${x.p} €, plus moins cher que sans jeu (${seule})` : `${x.p} €, déjà vu à ${bas} €`);
  if (max && x.p >= max) non(`${x.p} €, pas sous ${max} €`);
  const m = autres.find((a) => a.prix < x.p - ECART);
  if (m) non(`${x.p} €, mais ${m.prix} € ailleurs (${m.id})`);
  return x.p;
}

function lire(cles, jour, max) {
  const offres = JSON.parse(readFileSync(join(DATA, "offers.json"), "utf8")).offers, P = new Map();
  const ids = new Set(cles.flatMap((k) => [CADEAUX[k].id, CADEAUX[k].seule]));
  for (const f of readdirSync(join(DATA, "products"))) {
    const t = readFileSync(join(DATA, "products", f), "utf8"), nom = JSON.parse(t).name;
    if (ids.has(f.replace(".json", "")) || cles.some((k) => CADEAUX[k].pareil.test(nom))) { const p = JSON.parse(t); P.set(p.id, p); }
  }
  return cles.map((k) => {
    const c = CADEAUX[k], p = P.get(c.id), ref = P.get(c.id)?.category;
    const autres = [...P.values()].filter((y) => y.category === ref && (y.id === c.id || c.pareil.test(y.name))).flatMap((y) => [
      ...(y.id !== c.id && y.lastSeen === jour && y.history.at(-1)?.s === 1 ? [{ id: y.id, prix: y.history.at(-1).p }] : []),
      ...Object.entries(offres[y.id] ?? {}).filter(([, o]) => o.s === 1 && o.d === jour).map(([m, o]) => ({ id: `${y.id} chez ${m}`, prix: o.p }))]);
    const seule = c.seule && P.get(c.seule)?.lastSeen === jour ? P.get(c.seule).history.at(-1).p : undefined;
    return { ...c, prix: verifier(c, p, autres, jour, { max, seule }), slug: p.slug, image: p.image.replace("/500x500/", "/max/800x800/") };
  });
}

export async function composer(d, P, { date, deja }) {
  const jour = date.toISOString().slice(0, 10), x = POSTS[jour], cle = `cadeaux:${jour}`;
  if (!x || deja?.[cle]) return null;
  const l = lire(x.l, jour, x.max), le = date.toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" });
  preparer(P);
  const im = [];
  for (const [k, p] of l.entries()) { const i = await photo(p.image, P, `x${k}`); if (!i) throw new Error(`${p.nom} : photo absente`); im.push(i); }
  const T = [bt(5), bt(12), bt(19), bt(26)], TOTAL = bt(32), h = titre("h", x.q, { w: 700, max: 170, hmax: 430, couleurs: ["#fff", "#fff", ROUGE] });
  const sc = [scene({ id: "s0", debut: 0, duree: T[0], fond: ENCRE, piste: 0, bande: bandeaux("s0", "IDÉES CADEAUX"), corps: `${h.html}${pile("p0", im, { x: 184, y: h.bas + 70, w: 400, h: 360 })}`, apres: `<div class="flash" id="s0-fl"></div>` })];
  l.forEach((p, k) => { const id = `s${k + 1}`;
    sc.push(scene({ id, debut: T[k] - W, duree: T[k + 1] - T[k] + W, fond: k === 1 ? ENCRE : ROUGE, piste: (k + 1) % 3, bande: bandeaux(id, maj(p.quoi), "rgba(255,255,255,.14)"), corps: `
      <div class="num">${k + 1}/3 · ${esc(p.quoi)}</div><div class="nom" style="font-size:${fit(p.nom, 740, -0.03, 92)}px">${esc(p.nom)}</div>
      ${pile(`p${k + 1}`, [im[k]], { x: 154, y: 230, w: 460, h: 400 })}
      <div class="prix" id="${id}-px">${eur(p.prix)}</div><div class="bas" id="${id}-b">${p.seule ? "Moins cher que sans jeu" : "Au plus bas relevé"}</div>
      <div class="src">Chez Coolblue, prix du ${le}</div>` })); });
  sc.push(fin({ debut: T[3] - W, duree: TOTAL - T[3] + W, chemin: "/idees-cadeaux", promesse: "Offre au bon prix" }));
  const sfx = [{ role: "whoosh", t: 0.05 }, { role: "impact", t: bt(2) }, ...[0, 1, 2].flatMap((k) => [{ role: "whooshLong", t: T[k] }, { role: "impact", t: T[k] + bt(2) }]), { role: "whooshLong", t: T[3] }, { role: "pop", t: T[3] + bt(1) }];
  const css = `
.num { position: absolute; left: 0; right: 0; top: 20px; text-align: center; font-size: 40px; font-weight: 700; }
.nom { position: absolute; left: 0; right: 0; top: 80px; text-align: center; font-weight: 800; letter-spacing: -.03em; line-height: 1.05; white-space: nowrap; }
.prix { position: absolute; left: 0; right: 0; top: 665px; text-align: center; font-size: 170px; font-weight: 800; letter-spacing: -.04em; line-height: 1; }
.bas { position: absolute; left: 114px; width: 540px; top: 842px; text-align: center; background: #fff; color: ${VERT}; border-radius: 60px; padding: 8px 0 12px; font-size: 42px; font-weight: 800; }
.src { position: absolute; left: 0; right: 0; top: 930px; text-align: center; font-size: 30px; font-weight: 600; }`;
  const script = `
const T = ${JSON.stringify(T)};
vie("s0", 0, T[0]); pileEntre("p0", 0.05); pileFlotte("p0", 0.6, T[0]); flash("#s0-fl", bt(2), 0.7); punch("s0", bt(2)); pileBrasse("p0", bt(3));
[1, 2, 3].forEach((k) => { const t = T[k - 1], id = "s" + k;
  vie(id, t - W, T[k] - t + W); volet(id, ["diag", "iris", "monte"][k - 1], t);
  pileEntre("p" + k, t - 0.05, { rot: k % 2 ? 16 : -16 }); pileFlotte("p" + k, t + 0.6, T[k] - t - 0.6);
  tl.fromTo("#" + id + "-px", { autoAlpha: 0, scale: 2.2 }, { autoAlpha: 1, scale: 1, duration: 0.22, ease: "power3.in" }, t + bt(2) - 0.22);
  shake("#" + id + "-st", t + bt(2), 14, 6); punch(id, t + bt(2));
  tl.fromTo("#" + id + "-b", { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, t + bt(3)); });
finale("fin", T[3], TOTAL);
`;
  const html = page({ total: TOTAL, css, corps: sc.join("\n  "), script, pistes: bande(P, sfx, TOTAL) });
  exemplaires(P, html); writeFileSync(join(P, "index.html"), html);
  const site = d.site ?? "https://quandacheter.com";
  return {
    titre: x.titre,
    legende: [x.intro, "", ...l.map((p) => `${p.nom} : ${eur(p.prix)}`), "", x.suite, "", `Toutes les idées : ${site}/idees-cadeaux`,
      `Publicité : liens affiliés. Prix du ${le}, ils peuvent changer.`, "", "#ideecadeau #noel #belgique #bonplan"].join("\n"),
    choix: [{ slug: cle, url: `${site}/idees-cadeaux/` }],
    resume: l.map((p) => `${p.nom} ${eur(p.prix)}`).join(", "),
  };
}
