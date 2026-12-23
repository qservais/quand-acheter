// Feuille « Trier et filtrer » modale (src/lib/feuille-modale.ts) : reste de la page inerte pendant l'ouverture, aria-modal seulement ouverte,
// page redevenue active avant le rendu du focus, focus rendu au bouton qui ouvre la feuille. DOM réduit au strict nécessaire, comme tests/menu-modal.test.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { modale } from "../src/lib/feuille-modale.ts";

class El {
  constructor(nom, parent) { this.nom = nom; this.parentElement = parent ?? null; this.children = []; this.inert = false; this.attrs = {}; this.l = {}; this.id = ""; parent?.children.push(this); }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  removeAttribute(k) { delete this.attrs[k]; }
  matches(s) { return s === "script,style,link" && this.nom === "script"; }
  contains(x) { for (let y = x; y; y = y.parentElement) if (y === this) return true; return false; }
  addEventListener(t, f) { (this.l[t] ??= []).push(f); }
  removeEventListener(t, f) { this.l[t] = (this.l[t] ?? []).filter((g) => g !== f); }
  emit(t, e) { (this.l[t] ?? []).forEach((f) => f(e)); }
  // Comme le navigateur : un élément inerte, ou dans un parent inerte, ne prend pas le focus.
  focus() { for (let y = this; y; y = y.parentElement) if (y.inert) return; globalThis.document.activeElement = this; }
}
function page() {
  const body = new El("body"), entete = new El("header", body), main = new El("main", body), barre = new El("div", main), ouvreur = new El("button", barre), liste = new El("section", main), produit = new El("a", liste);
  const feuille = new El("div", main), choix = new El("input", feuille), script = new El("script", body), pied = new El("footer", body);
  feuille.id = "filtres";
  globalThis.HTMLElement = El;
  globalThis.document = { body, activeElement: body, querySelector: (s) => (s === '[popovertarget="filtres"]:not([popovertargetaction])' ? ouvreur : null) };
  return { body, entete, main, barre, ouvreur, liste, produit, feuille, choix, script, pied };
}
const ouvrir = (d) => { d.feuille.emit("beforetoggle", { newState: "open" }); document.activeElement = d.choix; d.feuille.emit("toggle", { newState: "open" }); };

test("ouverte : tout le reste de la page est inerte, la feuille et ses ancêtres non", () => {
  const d = page(); modale(d.feuille); ouvrir(d);
  assert.deepEqual([d.entete, d.barre, d.liste, d.pied].map((x) => x.inert), [true, true, true, true]);
  assert.deepEqual([d.main, d.feuille, d.script].map((x) => x.inert), [false, false, false]);
  assert.equal(d.feuille.attrs["aria-modal"], "true");
  // La tabulation ne peut plus atteindre un produit caché sous le voile.
  d.produit.focus(); assert.equal(document.activeElement, d.choix);
});

test("fermée par Échap : la page redevient active avant le rendu du focus, qui revient au bouton", () => {
  const d = page(); modale(d.feuille); ouvrir(d);
  d.feuille.emit("beforetoggle", { newState: "closed" });
  assert.equal([d.entete, d.barre, d.liste, d.pied].some((x) => x.inert), false);
  assert.equal(d.feuille.attrs["aria-modal"], undefined);
  // Le navigateur n'a pas rendu le focus (toucher sur le voile) : il reste dans la feuille masquée, ou retombe sur body.
  for (const reste of [d.choix, d.body]) { document.activeElement = reste; d.feuille.emit("toggle", { newState: "closed" }); assert.equal(document.activeElement, d.ouvreur); }
});

test("fermée alors que le focus est déjà ailleurs : il n'est pas repris", () => {
  const d = page(); modale(d.feuille); ouvrir(d);
  d.feuille.emit("beforetoggle", { newState: "closed" }); document.activeElement = d.produit; d.feuille.emit("toggle", { newState: "closed" });
  assert.equal(document.activeElement, d.produit);
});

test("un élément déjà inerte le reste après la fermeture, et le démontage libère la page", () => {
  const d = page(); d.pied.inert = true; const fin = modale(d.feuille); ouvrir(d);
  d.feuille.emit("beforetoggle", { newState: "closed" }); assert.equal(d.pied.inert, true); assert.equal(d.entete.inert, false);
  ouvrir(d); assert.equal(d.entete.inert, true); fin(); assert.equal(d.entete.inert, false);
  // Écouteurs retirés : une ouverture après le démontage ne rend plus rien inerte.
  ouvrir(d); assert.equal(d.entete.inert, false);
});
