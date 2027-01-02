// Provenance des clics : public/clics.js (posée sur le lien payé), config/origines.mjs (relue avec la vente). Aucun lien n'est ouvert.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { estSuivi, lienRemunere } from "../config/merchants.mjs";
import { origine, origines } from "../config/origines.mjs";

const SCRIPT = fs.readFileSync(new URL("../public/clics.js", import.meta.url), "utf8");
function page(hote, chemin, nav = {}) {
  const ecoute = {}, envois = [], w = { navigator: { webdriver: false, sendBeacon: (u, b) => envois.push(JSON.parse(b)), ...nav }, location: { hostname: hote, pathname: chemin }, innerWidth: 400, addEventListener: (t, f) => (ecoute[t] = f) };
  w.window = w; w.top = w; vm.runInNewContext(SCRIPT, w);
  const clic = (href, z = "liste") => { let h = href; const a = { dataset: { m: "Essai", z }, getAttribute: () => h, setAttribute: (_, x) => (h = x) }; ecoute.click?.({ target: { closest: () => a } }); return h; };
  return { clic, envois, ecoute };
}
const FICHE = "/produit/nintendo-switch-2-console-bleu-et-rouge-avec-mario-kart-world-4523678/";

test("chaque réseau reçoit la provenance, le lien reste un lien de suivi et l'adresse du produit ne change pas", () => {
  const { clic } = page("quandacheter.com", FICHE), u = "https://www.coolblue.be/fr/produit/1/a%20b.html?x=1&y=2";
  const cas = { coolblue: "clickref", bol: "subid", lotana: "ws", costway: "effi_id" };
  for (const [id, cle] of Object.entries(cas)) {
    const avant = lienRemunere(id, id === "lotana" ? "https://www.lotana.be/fr/jeu" : u), apres = clic(avant), q = (x) => new URL(x).searchParams;
    assert.ok(estSuivi(apres), id);
    const ref = q(apres).get(cle); assert.match(ref, /^b\.liste\.[a-z0-9-]+4523678$/, id); assert.ok(ref.length <= 50);
    for (const [k, v] of q(avant)) if (k !== cle) assert.equal(q(apres).get(k), v, `${id} ${k}`);
    assert.equal(apres.replace(ref, "").replace(`&${cle}=`, ""), avant.replace(`&${cle}=`, ""), id);
    assert.equal(clic(apres), apres, `${id} : second clic sans doublon`);
  }
  const awin = clic(lienRemunere("coolblue", u)); assert.ok(awin.indexOf("clickref=") < awin.indexOf("&ued=")); // Awin : avant ued
});

test("lien LEGO du flux, bannière Awin, Amazon et lien direct", () => {
  const { clic } = page("wanneerkopen.com", "/");
  assert.equal(clic("https://bdt9.net/c/?si=1&li=2&wi=458049&pid=ab&dl=link%3Fid%3D1"), "https://bdt9.net/c/?si=1&li=2&wi=458049&ws=n.liste.accueil&pid=ab&dl=link%3Fid%3D1");
  assert.equal(clic("https://www.awin1.com/cread.php?s=1&v=2&q=3&r=4", "pub-fiche"), "https://www.awin1.com/cread.php?s=1&v=2&q=3&r=4&clickref=n.pub-fiche.accueil");
  for (const u of ["https://www.amazon.fr/s?k=x&tag=quandachete0c-21", "https://www.coolblue.be/fr/produit/1/"]) assert.equal(clic(u), u);
});

test("version France, robot, refus de mesure", () => {
  const fr = page("quandacheter.com", "/fr" + FICHE); assert.match(fr.clic(lienRemunere("costway", "https://www.costway.fr/x")), /effi_id=f\.liste\./); assert.equal(fr.envois[0].a, "t"); assert.equal(fr.envois[0].d, 0);
  assert.deepEqual(page("quandacheter.com", "/", { webdriver: true }).ecoute.click, undefined);
  const refus = page("quandacheter.com", "/", { doNotTrack: "1" }); refus.clic("https://sovrn.co/x"); assert.equal(refus.envois[0].d, 1);
});

test("la provenance est relue par version et par zone, les ventes sans provenance restent comptées", () => {
  assert.deepEqual(origine("n.pub-fiche.accueil"), { version: "nl", zone: "pub-fiche", page: "accueil" });
  for (const x of [null, "", "fiche", "Fiche", "x.liste.a"]) assert.equal(origine(x), null);
  assert.deepEqual(origines([["b.liste.a", 2], ["f.liste.b", 1], ["fiche", 3], [undefined, 1]]), { parVersion: { be: 2, fr: 1 }, parZone: { liste: 3 }, inconnue: 4 });
});
