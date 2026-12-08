// Calendrier : Échap referme la fiche ouverte au clavier ou à l'appui (le reste marche sans script).
document.addEventListener("keydown", function (e) {
  if (e.key !== "Escape") return;
  var a = document.activeElement;
  if (a && a.closest && a.closest(".cal-m, .cal-table th")) a.blur();
});
