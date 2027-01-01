// bol attache parfois un code-barres à une autre annonce : le prix d'un pull ne doit pas devenir celui d'une batterie (audit V3, 1/01/2027).
import { test } from "node:test";
import assert from "node:assert/strict";
import { autreProduit } from "../scripts/autre-produit.mjs";
import { CODES_BOL_FAUX, RANGEMENT } from "../config/rangement.mjs";
const u = (s, l = "fr") => `https://www.bol.com/be/${l}/p/${s}/9300000000000/`;
const f = (name, category, brand = null) => ({ name, category, brand });
test("l'annonce d'un autre produit est reconnue", () => {
  for (const [x, ...l] of [
    [f("Apple MacBook Air Ordinateur portable 33,8 cm (13.3\") Apple M 8 Go 256 Go", "ordinateurs-portables"), u("samsung-qe50q60c-ultra-hd-4k-50-inch-qled-europees-model", "nl")],
    [f("Fresh 'N Rebel 18000 mAh Dreamy Lilac", "powerbanks"), u("penn-ink-sweat-a-capuche-creme-femme-taille-xxl"), u("penn-ink-hoodie-creme-dames-maat-xxl", "nl")],
    [f("Fresh 'N Rebel 5000 Magn Dried Green", "powerbanks"), u("penn-ink-sweater-bruin-met-rug-print-dames-maat-m", "nl")],
    [f("Royal Swiss® Plaque de cuisson électrique, 2000 W", "grills"), u("support-d-essieu-6-tonnes-2-pieces-support-d-essieu-cric-cric-de-voiture")],
    [f("Aiidoits Matelas 180x200, Épaisseur 26 cm, 7 zones", "matelas"), u("fukstern-canapes-d-angle-haut-confort-ergonomique"), u("fukstern-hoekbanken-hooge-ergonomische-comfort", "nl")],
    [f("Bella BVR250-NF-040CW, Congélateur Pose, Label C, No-Frost", "congelateurs"), u("exquisit-gk220-zwart-wit-ingebouwd-gaskookplaat-4-zone", "nl")],
  ]) assert.equal(autreProduit(x, l), true, x.name);
});
test("le même produit décrit autrement reste", () => {
  for (const [x, ...l] of [
    // L'adresse française est fausse, la néerlandaise est la bonne.
    [f("Fresh 'N Rebel 12000 mAh Dreamy Lilac", "powerbanks"), u("penn-ink-sweat-a-capuche-creme-femme-taille-xl"), u("fresh-n-rebel-powerbank-12000-mah-dreamy-lilac", "nl")],
    [f("Bosch KIR21NSE0 - Série 2", "refrigerateurs"), u("9999")],
    [f("71L, 3650W, TFT-Touchdisplay", "fours"), u("bosch-serie-8-hbg676es6-four-71-l-a-acier-inoxydable")],
    [f("178,3 Wh/kg, 38 x 21 cm", "taques"), u("60cm-inductiekookplaat-bosch-ser6-pvs63khc1e-zwart", "nl")],
    [f("90 x 190 cm", "canapes"), u("vidaxl-canape-lit-90x190-cm-tissu-gris-fonce")],
    [f("SM-S921BZKDEUB", "smartphones"), u("6-2-fhd-dynamic-amoled-2x-8go-ram-128go-rom"), u("samsung-galaxy-s24-5g-128gb-onyx-black", "nl")],
    [f("Michelino Marmite à soupe, acier inoxydable", "balances-cuisine"), u("soehnle-page-compact-300-noir-comptoir-rectangle-balance-de-menage")],
    [f("Scanpart Garbage Bags 4x", "sacs-aspirateur"), u("irobot-roomba-vuilafvoerzakken-4st", "nl")], // l'accessoire nomme l'appareil
    [f("Brother DR1050", "cartouches-encre"), u("dr-1050-drum-unit-10-000-a4-pagina-s", "nl")],
    [f("Produit", "fours")], [f("Produit", "fours"), null, "https://exemple.test/x"],
  ]) assert.equal(autreProduit(x, l), false, x.name);
});
test("codes bol attachés à une autre annonce : la fiche bol ne revient pas", () => { for (const e of CODES_BOL_FAUX) assert.equal(RANGEMENT[`bol-${e}`], null, e); });
