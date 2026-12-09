// Script de contenu, sur les pages des magasins listés dans le manifeste. Il lit le code EAN et le prix de la page (lecture.mjs),
// demande au service worker de comparer (background.js : fichiers partagés, comparaison sur l'appareil) et, si un autre magasin
// est assez moins cher, montre une petite carte en bas à droite. La carte vit dans un Shadow DOM fermé : elle ne touche pas
// au site et le site ne la lit pas. Rien n'est envoyé ailleurs ; seul le résultat revient de background.js.
// commun.mjs et lecture.mjs sont recopiés au-dessus de ce fichier par construire.mjs.

const t = (k, ...s) => chrome.i18n.getMessage(k, s) || k;
let hote = null, derniere = "", essais = 0;
const fermes = new Set(); // cartes fermées dans cet onglet (oubliées en le fermant)

// Données structurées et balises meta de la page, rien d'autre.
function lirePage() {
  const blocs = [...document.querySelectorAll('script[type="application/ld+json"]')].slice(0, 30).map((s) => s.textContent ?? "");
  const m = (sel) => document.querySelector(sel)?.getAttribute("content") ?? document.querySelector(sel)?.textContent?.trim() ?? null;
  const metas = { gtin: m('[itemprop="gtin13"]') ?? m('[itemprop="gtin"]'), prix: m('meta[property="product:price:amount"]') ?? m('meta[property="og:price:amount"]') ?? m('[itemprop="price"]'),
    devise: m('meta[property="product:price:currency"]') ?? m('meta[property="og:price:currency"]') ?? m('[itemprop="priceCurrency"]') };
  return lireProduit({ blocs, metas, adresse: location.href });
}

async function examiner() {
  const ici = location.href.split("#")[0];
  if (ici === derniere) return;
  const magasin = magasinDe(location.hostname); if (!magasin) return;
  const cle = cleAdresse(ici), lu = lirePage();
  // Page qui se construit après coup (magasins en JavaScript) : on relit un peu plus tard, trois fois au plus.
  if (!lu?.ean && !cle) { if (essais++ < 3) setTimeout(examiner, 1500 * essais); return; }
  derniere = ici; essais = 0; retirer();
  let r = null;
  try { r = await chrome.runtime.sendMessage({ type: "page", magasin: magasin.id, ean: lu?.ean ?? null, cle, prix: lu?.prix ?? null }); } catch { return; }
  if (r?.etat !== "moins-cher" || location.href.split("#")[0] !== ici) return;
  const { muets = [] } = await chrome.storage.local.get("muets");
  if (muets.includes(location.hostname) || fermes.has(r.lien)) return;
  montrer(r);
}

function retirer() { hote?.remove(); hote = null; }

// Carte discrète, fermable, sans compte à rebours ni « dernière chance ».
function montrer(r) {
  hote = document.createElement("quandacheter-carte");
  hote.style.cssText = "all:initial;position:fixed;right:20px;bottom:20px;z-index:2147483646;";
  const ombre = hote.attachShadow({ mode: "closed" });
  ombre.innerHTML = `<style>
:host{all:initial}
.c{box-sizing:border-box;width:300px;max-width:calc(100vw - 40px);padding:14px 16px 12px;border-radius:16px;background:#fff;color:#0d0d0d;
 font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 10px 30px rgba(13,13,13,.16),0 0 0 1px rgba(13,13,13,.06);-webkit-font-smoothing:antialiased}
@media (prefers-reduced-motion:no-preference){.c{animation:in .28s cubic-bezier(.2,.7,.2,1)}@keyframes in{from{opacity:0;transform:translateY(10px)}}}
.h{display:flex;align-items:center;gap:8px;margin:0 0 8px;color:#5c5c63;font-size:12px}
.h svg{width:18px;height:18px;flex:none}
.x{margin-left:auto;display:grid;place-items:center;width:32px;height:32px;margin-right:-8px;border:0;border-radius:50%;background:none;color:#5c5c63;cursor:pointer}
.x:hover{background:#f4f4f5;color:#0d0d0d}.x svg{width:14px;height:14px;stroke:currentColor;stroke-width:2;fill:none}
p{margin:0}.t{font-size:15px;font-weight:600;letter-spacing:-.01em}.e{color:#0b7048;white-space:nowrap}
.s{margin-top:2px;color:#5c5c63;font-size:12.5px}
.a{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;margin-top:12px}
.v{display:inline-flex;align-items:center;min-height:36px;padding:0 16px;white-space:nowrap;border-radius:99px;background:#0d0d0d;color:#fff;font-weight:500;text-decoration:none}
.v:hover{background:#2b2b2f}
.m{padding:6px 0;white-space:nowrap;border:0;background:none;color:#5c5c63;font:inherit;font-size:12px;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.m:hover{color:#0d0d0d}
:focus-visible{outline:2px solid #e8190c;outline-offset:2px}
@media (forced-colors:active){.c{border:1px solid CanvasText}.v{border:1px solid}}
</style>
<aside class="c" role="complementary" lang="${t("langue")}"><div class="h"><svg viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="20" fill="#e8190c"/><g transform="translate(9 -1)" fill="none" stroke="#fff" stroke-width="13"><path d="M50 42A21 21 0 1 1 8 42A21 21 0 1 1 50 42ZM50 21V66H62V82H74"/></g></svg><span></span>
<button class="x" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<p class="t"></p><p class="s"></p>
<div class="a"><a class="v" target="_blank" rel="noopener noreferrer"></a><button class="m" type="button"></button></div></aside>`;
  const $ = (s) => ombre.querySelector(s);
  $(".c").setAttribute("aria-label", t("carteNom"));
  $(".h span").textContent = t("carteEntete");
  $(".x").setAttribute("aria-label", t("fermer")); $(".x").title = t("fermer");
  // textContent seulement : aucun texte venu des fichiers n'est interprété comme du HTML.
  const titre = $(".t"); titre.append(t("moinsCherChez", r.nom, r.prixTexte) + " ");
  const e = document.createElement("span"); e.className = "e"; e.textContent = `(${r.ecartTexte})`; titre.append(e);
  $(".s").textContent = t("ici", r.refTexte) + " · " + r.quand;
  $(".v").textContent = t("voirComparatif"); $(".v").href = r.lien;
  $(".m").textContent = t("plusSurCeSite");
  $(".x").addEventListener("click", () => { retirer(); fermes.add(r.lien); });
  $(".m").addEventListener("click", async () => { retirer(); const { muets = [] } = await chrome.storage.local.get("muets"); if (!muets.includes(location.hostname)) await chrome.storage.local.set({ muets: [...muets, location.hostname] }); });
  document.documentElement.append(hote);
}

// La fenêtre de l'icône peut rendre la carte de nouveau visible sur ce site.
chrome.storage.onChanged.addListener((c, zone) => { if (zone === "local" && c.muets) { derniere = ""; examiner(); } });
// Magasins qui changent de page sans recharger : on réexamine quand l'adresse change.
if (globalThis.navigation?.addEventListener) navigation.addEventListener("navigatesuccess", () => setTimeout(examiner, 800));
else { let a = location.href; setInterval(() => { if (location.href !== a) { a = location.href; setTimeout(examiner, 800); } }, 1500); }
examiner();
