// Contrôle du plan du site, des canoniques et des hreflang (scripts/verifier-seo.mjs), sur trois petits sites fabriqués ici.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { bilan, gabarit, lirePage, relever } from "../scripts/verifier-seo.mjs";
const BE = "https://quandacheter.com", NL = "https://wanneerkopen.com";
const html = ({ can, ferme, alt = {} }) => `<!DOCTYPE html><html><head>${ferme ? '<meta name="robots" content="noindex, follow"/>' : ""}${can ? `<link rel="canonical" href="${can}"/>` : ""}${Object.entries(alt).map(([h, u]) => `<link rel="alternate" hrefLang="${h}" href="${u}"/>`).join("")}</head><body>x</body></html>`;
const site = (pages, plan, fichierPlan = "sitemap.xml") => { const out = fs.mkdtempSync(path.join(os.tmpdir(), "seo-"));
  for (const [u, p] of Object.entries(pages)) { const d = path.join(out, new URL(u).pathname); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, "index.html"), html({ can: u, ...p })); }
  fs.mkdirSync(path.dirname(path.join(out, fichierPlan)), { recursive: true }); fs.writeFileSync(path.join(out, fichierPlan), `<urlset>${plan.map((u) => `<url><loc>${u}</loc></url>`).join("")}</urlset>`);
  return relever(out, new URL(Object.keys(pages)[0]).origin); };
test("sites d'accord : rien à signaler", () => {
  const be = `${BE}/produit/a/`, nl = `${NL}/product/a/`, fr = `${BE}/fr/produit/a/`;
  const b = bilan([site({ [be]: { alt: { "fr-BE": be, nl, "fr-FR": fr } } }, [be]), site({ [nl]: { alt: { nl, "fr-BE": be } } }, [nl]), site({ [fr]: { alt: { "fr-FR": fr, "fr-BE": be } } }, [fr], "fr/sitemap.xml")]);
  assert.deepEqual(b.erreurs, {}); assert.equal(b.pages, 3); assert.equal(b.plan, 3); });
test("plan du site : page absente, en noindex, canonique ailleurs, page ouverte oubliée", () => {
  const u = (x) => `${BE}/${x}/`, b = bilan([site({ [u("ferme")]: { ferme: true }, [u("copie")]: { can: u("original") }, [u("oubliee")]: {} }, [u("ferme"), u("copie"), u("partie")])]);
  assert.deepEqual(Object.keys(b.erreurs).sort(), ["page ouverte absente du plan", "plan : canonique vers une autre page", "plan : page absente", "plan : page en noindex"]); });
test("hreflang : posé sur une page fermée, vers une page fermée, vers une page absente, sans lien retour", () => {
  const p = (x) => `${BE}/produit/${x}/`, n = (x) => `${NL}/product/${x}/`, duo = (x) => ({ alt: { "fr-BE": p(x), nl: n(x) } });
  const b = bilan([site({ [p("1")]: { ferme: true, ...duo("1") }, [p("2")]: duo("2"), [p("3")]: duo("3"), [p("4")]: duo("4") }, [p("2"), p("3"), p("4")]), site({ [n("1")]: {}, [n("2")]: { ferme: true }, [n("4")]: {} }, [n("1"), n("4")])]);
  assert.deepEqual(b.erreurs, { "hreflang : posé sur une page fermée": [p("1")], "hreflang : vers une page fermée": [`${p("2")} → ${n("2")}`], "hreflang : vers une page absente": [`${p("3")} → ${n("3")}`], "hreflang : sans lien retour": [`${p("4")} → ${n("4")}`] }); });
test("une balise citée dans le corps de la page ne compte pas ; gabarits", () => {
  assert.equal(lirePage('<html><head><title>x</title></head><body><meta name="robots" content="noindex"></body></html>').ferme, false);
  assert.equal(gabarit(`${BE}/fr/produit/a/`), "/fr/produit/…"); assert.equal(gabarit(`${BE}/soldes/`), "/soldes"); assert.equal(gabarit(`${BE}/`), "/"); });
