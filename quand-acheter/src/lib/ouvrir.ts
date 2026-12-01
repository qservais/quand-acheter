// Ouvre la recherche plein écran du téléphone et place le curseur, dans le même geste (iOS n'affiche le clavier qu'à cette condition).
export const tel = () => matchMedia("(max-width:760px)").matches;
export function ouvrir(): boolean {
  const d = document.getElementById("raccourcis"); if (!d?.showPopover) return false;
  if (!d.matches(":popover-open")) d.showPopover(); d.querySelector<HTMLInputElement>("input[type=search]")?.focus({ preventScroll: true }); return true;
}
