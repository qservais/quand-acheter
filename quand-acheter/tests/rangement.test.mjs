// Fiches Vanden Borre et Coolblue mal rangées dans le rayon TV (22 décembre 2026) : frigos Miele « K 4003 », casques TV, PC OLED, accessoires.
import { test } from "node:test";
import assert from "node:assert/strict";
import { rayonBol } from "../config/rangement.mjs";
import { categorize } from "../config/categories.mjs";
import { rayonAdresse } from "../config/listes.mjs";
const V = "https://www.vandenborre.be/fr/";

test("mots-clés : un frigo, un casque TV ou un PC OLED n'est pas une TV", () => {
  for (const t of ["miele-k-4003-d-ws " + V + "frigo-1-porte/k-4003-d-ws", "sennheiser-rs-2000 " + V + "casque-tv/rs-2000", "lg-fs22ta " + V + "autres-accessoires-tv/fs22ta", "Neomounts PLASMA-M1800E TV Trolley Argent", "Moulinex Cookeo Extra Crisp Airfryer EZ150800", "Jura Professional Fine Foam Frother G2", "ORAL-B IO GENTLE CARE WHITE x6", "ORAL-B PRO SENSITIVE CLEAN X8", "PHILIPS Sonicare Premium Plaque Defence HX9045/87"]) assert.equal(categorize(t), null, t);
  assert.equal(categorize("HP OMEN Max OLED 16-ah0985nd"), "ordinateurs-portables");
  assert.equal(categorize("Oral-B iO 9 Noir"), "brosses-a-dents");
  for (const t of ["Sony K-55XR80", "Sony Bravia 8 K-65XR80", "Proline PRO32M10 " + V + "tv-petite-taille/pro32m10", "LG OLED55C5"]) assert.equal(categorize(t), "televiseurs", t);
});

test("Vanden Borre : l'adresse donne le rayon, pas de fiche pour un accessoire", () => {
  assert.equal(rayonAdresse(V + "frigo-1-porte/k-4003-d-ws"), "refrigerateurs");
  assert.equal(rayonAdresse(V + "casque-tv/rs-2000"), "ecouteurs-casques");
  assert.equal(rayonAdresse(V + "tablette-multimedia/redmi-pad-2"), "tablettes");
  assert.equal(rayonAdresse(V + "lave-linge/x"), "lave-linge"); // tiré de LISTES
  assert.equal(rayonAdresse(V + "autres-accessoires-tv/fs22ta"), null);
  assert.equal(rayonAdresse(V + "tv-lcd-led-oled/x"), "televiseurs"); // 195 produits le 1/01/2027, tous des TV
  assert.equal(rayonAdresse(V + "adresse-inconnue/x"), undefined);
});
test("bol : un écran ou un portable lu dans la liste des smartphones va dans son rayon, sauf fiche rangée à la main", () => {
  assert.equal(rayonBol("bol-1", "Moniteur d'ordinateur Lenovo Legion Pro 27UD-10, résolution 4K", "smartphones"), "ecrans");
  assert.equal(rayonBol("bol-1", "Ordinateur portable HP EliteBook 830 G8 DDR4-SDRAM", "smartphones"), "ordinateurs-portables");
  assert.equal(rayonBol("bol-1", "Anker Power Bank pour ordinateur portable", "powerbanks"), "powerbanks");
  assert.equal(rayonBol("bol-1", "Support pour moniteur d'ordinateur", "bureaux"), "bureaux");
  assert.equal(rayonBol("bol-5397184508626", "DELL Latitude 5320", "smartphones"), "ordinateurs-portables");
});
test("liste bol des consoles : un PC Legion va dans son rayon, une Legion Go reste", () => {
  const r = (nom) => rayonBol("bol-1", nom, "consoles");
  assert.equal(r("Lenovo Legion T7 34IAS10 (90Y60044MH), PC de bureau, Intel Core Ultra 9"), "pc-bureau");
  for (const n of ["Lenovo Legion Pro 5, Ordinateur portable de jeu, 16 pouces, 32 Go de RAM", "Lenovo Legion 5 15AHP11 AMD Ryzen™ 7 250 Ordinateur portable 38,9 cm"]) assert.equal(r(n), "ordinateurs-portables");
  for (const n of ['Ordinateur portable LENOVO LEGION GO S 8ARP1, Écran 8" WUXGA, AMD Ryzen Z2', "Lenovo Legion Go 8AHP2, Console de jeux portable, 512 Go, 8,8 pouces", "Nintendo Switch 2"]) assert.equal(r(n), "consoles");
});
