// Compte les clics vers les marchands (voir functions/api/clic.js). Sans ce fichier, les liens marchent pareil.
["click", "auxclick"].forEach(function (t) {
  addEventListener(t, function (e) {
    var a = e.target.closest && e.target.closest("a[data-m]");
    if (!a || !navigator.sendBeacon) return;
    try { navigator.sendBeacon("/api/clic", JSON.stringify({ m: a.dataset.m, z: a.dataset.z || "", p: location.pathname })); } catch (_) {}
  }, true);
});
