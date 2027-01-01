// Compte les clics vers les marchands (voir functions/api/clic.js). Sans ce fichier, les liens marchent pareil.
// Comme usage.js : rien n'est compté sous automatisation (navigator.webdriver : Playwright, robots d'audit) ni dans un cadre.
// Provenance : au clic, le lien payé reçoit « version.zone.page » (b Belgique, f France, n néerlandais), 50 caractères au plus, rien sur la personne.
// Le réseau la rend avec la vente, ce qui dit quelle page vend (pilote/metriques.mjs). Lien inconnu ou Amazon : inchangé.
// Le lien est complété par simple insertion, jamais redécodé : l'adresse du produit reste celle du magasin. Testé par tests/provenance.test.mjs.
function qaRef(hote, chemin, zone) {
  var v = /wanneerkopen/.test(hote) ? "n" : /^\/fr(\/|$)/.test(chemin) ? "f" : "b", s = chemin.replace(/^\/fr(?=\/|$)/, "").split("/").filter(Boolean).pop() || "accueil";
  var t = v + "." + (zone || "autre").toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 24) + ".";
  return t + s.toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(t.length - 50).replace(/^-+/, "");
}
function qaLien(u, r) {
  if (/^https:\/\/www\.awin1\.com\/cread\.php\?/.test(u)) return /[?&]clickref=/.test(u) ? u : /&ued=/.test(u) ? u.replace("&ued=", "&clickref=" + r + "&ued=") : u + "&clickref=" + r;
  if (/^https:\/\/partner\.bol\.com\/click\//.test(u)) return /[?&]subid=/.test(u) ? u : u + "&subid=" + r;
  if (/^https:\/\/[a-z0-9]+\.net\/c\/\?(?=.*si=\d)(?=.*&wi=\d)/.test(u)) return /&ws=[^&]/.test(u) ? u : /&ws=(?=&|$)/.test(u) ? u.replace(/&ws=(?=&|$)/, "&ws=" + r) : u.replace(/(&wi=\d+)/, "$1&ws=" + r);
  if (/^https:\/\/track\.effiliation\.com\/servlet\/effi\.redir\?id_compteur=\d+/.test(u)) return /[?&]effi_id=/.test(u) ? u : u.replace(/(\?id_compteur=\d+)/, "$1&effi_id=" + r);
  return u;
}
// D : visiteur qui refuse la mesure. usage.js ne compte pas son arrivée, son clic ne doit donc pas entrer dans le taux (le serveur garde le total simple).
var D = navigator.doNotTrack == "1" || window.doNotTrack == "1" || navigator.globalPrivacyControl;
if (!navigator.webdriver && window.top === window) ["click", "auxclick"].forEach(function (t) {
  addEventListener(t, function (e) {
    var a = e.target.closest && e.target.closest("a[data-m]");
    if (!a) return;
    try { var l = a.getAttribute("href") || "", x = qaLien(l, qaRef(location.hostname, location.pathname, a.dataset.z)); if (x !== l) a.setAttribute("href", x); } catch (_) {}
    if (!navigator.sendBeacon) return;
    var W = innerWidth;
    try { navigator.sendBeacon("/api/clic", JSON.stringify({ m: a.dataset.m, z: a.dataset.z || "", p: location.pathname, a: W < 768 ? "t" : W < 1100 ? "a" : "o", d: D ? 1 : 0 })); } catch (_) {}
  }, true);
});
// Mesure d'usage anonyme (public/usage.js), chargée une fois la page prête pour ne rien ralentir.
addEventListener("load", function () {
  (window.requestIdleCallback || setTimeout)(function () { var s = document.createElement("script"); s.src = "/usage.js"; s.async = true; document.head.appendChild(s); }, { timeout: 4000 });
});
