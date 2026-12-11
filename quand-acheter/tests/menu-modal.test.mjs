// Menu modal (src/lib/menu-modal.ts) : aria-modal seulement pendant l'ouverture (R1 : l'encart de la lettre restait bloqué), focus rendu
// à l'ouvreur une fois le reste de la page redevenu actif (R5). Le script tourne ici dans un DOM réduit au strict nécessaire.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { MODAL } from "../src/lib/menu-modal.ts";

function dom() {
  const ecoute = (o) => { o.l = {}; o.addEventListener = (t, f) => { (o.l[t] ??= []).push(f); }; o.emit = (t, e) => (o.l[t] ?? []).forEach((f) => f(e)); return o; };
  const el = (nom, parent = null) => ecoute({ nom, parent, attrs: {}, inert: false, isConnected: true, ouvert: false,
    setAttribute(k, v) { this.attrs[k] = String(v); }, removeAttribute(k) { delete this.attrs[k]; }, getAttribute(k) { return this.attrs[k] ?? null; },
    contains(x) { for (let y = x; y; y = y.parent) if (y === this) return true; return false; },
    closest(s) { for (let y = this; y; y = y.parent) if (s === "[popovertarget=menu]" && y.attrs.popovertarget === "menu") return y; return null; },
    matches(s) { if (s === ":popover-open") return this.ouvert; if (s === "script,.tabbar") return this.nom === "script" || this.nom === "tabbar"; return false; },
    querySelector() { return null; },
    focus() { if (this.inert || (this.parent && this.parent.inert)) return; doc.activeElement = this; doc.focusInerte = false; } });
  const doc = ecoute({ body: { children: [] }, activeElement: null });
  const header = el("header"), ouvreur = el("button", header), tabbar = el("tabbar"), menu = el("menu"), lien = el("a", menu), script = el("script");
  ouvreur.attrs.popovertarget = "menu";
  doc.body.children.push(header, tabbar, menu, script); doc.activeElement = doc.body;
  doc.getElementById = (id) => (id === "menu" ? menu : null);
  return { doc, header, ouvreur, tabbar, menu, lien };
}
const lancer = (d) => new Function("document", MODAL)(d.doc);
// Ouverture comme le fait le navigateur : clic (écouteurs en capture), beforetoggle, affichage, focus dans le menu, toggle.
function ouvrir(d) {
  d.doc.activeElement = d.ouvreur; d.doc.emit("click", { target: d.ouvreur });
  d.menu.emit("beforetoggle", { newState: "open" }); d.menu.ouvert = true; d.doc.activeElement = d.lien; d.menu.emit("toggle", { newState: "open" });
}
// Fermeture : beforetoggle, masquage (le focus quitte le menu), rendu du focus par le navigateur si demandé (Échap, croix), puis toggle.
function fermer(d, rendNatif) {
  d.menu.emit("beforetoggle", { newState: "closed" }); d.menu.ouvert = false; d.doc.activeElement = d.doc.body;
  if (rendNatif) d.ouvreur.focus();
  d.menu.emit("toggle", { newState: "closed" });
}

test("R1 : le menu ne porte pas aria-modal dans le HTML, seulement quand il est ouvert", () => {
  assert.doesNotMatch(fs.readFileSync(new URL("../src/components/Menu.tsx", import.meta.url), "utf8"), /aria-modal=/);
  const d = dom(); lancer(d);
  assert.equal(d.menu.getAttribute("aria-modal"), null);
  ouvrir(d);
  assert.equal(d.menu.getAttribute("aria-modal"), "true");
  assert.equal(d.header.inert, true); assert.equal(d.tabbar.inert, false);
  fermer(d, true);
  assert.equal(d.menu.getAttribute("aria-modal"), null);
});

test("R1 : l'encart de la lettre ne compte comme occupé qu'un aria-modal ouvert", () => {
  const src = fs.readFileSync(new URL("../src/components/Encart.tsx", import.meta.url), "utf8");
  assert.match(src, /\[aria-modal=true\]:not\(\[popover\]:not\(:popover-open\)\)/);
});

test("R5 : Échap ou croix : la page redevient active avant que le navigateur rende le focus à l'ouvreur", () => {
  const d = dom(); lancer(d); ouvrir(d);
  fermer(d, true);
  assert.equal(d.header.inert, false);
  assert.equal(d.doc.activeElement, d.ouvreur);
});

test("R5 : toucher à côté (le navigateur ne rend pas le focus) : le script le rend à l'ouvreur", () => {
  const d = dom(); lancer(d); ouvrir(d);
  fermer(d, false);
  assert.equal(d.doc.activeElement, d.ouvreur);
});

test("R5 : le focus déjà posé ailleurs hors du menu n'est pas repris", () => {
  const d = dom(); lancer(d); ouvrir(d);
  d.menu.emit("beforetoggle", { newState: "closed" }); d.menu.ouvert = false; d.doc.activeElement = d.tabbar; d.menu.emit("toggle", { newState: "closed" });
  assert.equal(d.doc.activeElement, d.tabbar);
});
