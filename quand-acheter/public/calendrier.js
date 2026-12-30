// Calendrier : Échap referme la fiche ouverte au clavier ou à l'appui (le reste marche sans script).
document.addEventListener("keydown", function (e) {
  if (e.key !== "Escape") return;
  var a = document.activeElement;
  if (a && a.closest && a.closest(".cal-m, .cal-table th")) a.blur();
});
// « Votre rayon est moins cher quand ? » : ouvre la vue Par rayon et ne garde que les rayons dont le nom contient la recherche.
(function () {
  var f = document.querySelector(".cal-q"); if (!f) return;
  var champ = f.querySelector("input"), etat = f.querySelector("p"), plat = function (t) { return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };
  f.hidden = false; f.addEventListener("submit", function (e) { e.preventDefault(); });
  champ.addEventListener("input", function () {
    var q = plat(champ.value.trim()), n = 0;
    if (q && location.hash !== "#rayons") { var y = scrollY; location.replace("#rayons"); scrollTo(0, y); champ.focus({ preventScroll: true }); }
    document.querySelectorAll(".cal-table tbody").forEach(function (b) { var k = 0; b.querySelectorAll("tr[data-r]").forEach(function (r) { var ok = !q || plat(r.dataset.r).indexOf(q) >= 0; r.hidden = !ok; if (ok) k++; }); b.hidden = !k; n += k; });
    etat.textContent = q && !n ? etat.dataset.vide : "";
  });
})();
