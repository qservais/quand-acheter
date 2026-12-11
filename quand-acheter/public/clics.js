// Compte les clics vers les marchands (voir functions/api/clic.js). Sans ce fichier, les liens marchent pareil.
// Comme usage.js : rien n'est compté sous automatisation (navigator.webdriver : Playwright, robots d'audit) ni dans un cadre.
if (!navigator.webdriver && window.top === window) ["click", "auxclick"].forEach(function (t) {
  addEventListener(t, function (e) {
    var a = e.target.closest && e.target.closest("a[data-m]");
    if (!a || !navigator.sendBeacon) return;
    try { navigator.sendBeacon("/api/clic", JSON.stringify({ m: a.dataset.m, z: a.dataset.z || "", p: location.pathname })); } catch (_) {}
  }, true);
});
// Mesure d'usage anonyme (public/usage.js), chargée une fois la page prête pour ne rien ralentir.
addEventListener("load", function () {
  (window.requestIdleCallback || setTimeout)(function () { var s = document.createElement("script"); s.src = "/usage.js"; s.async = true; document.head.appendChild(s); }, { timeout: 4000 });
});
