// Feuille « Trier et filtrer » du téléphone (components/Facets.tsx sur /produits/, components/Sort.tsx sur les rayons) : modale, comme le menu (lib/menu-modal).
// Elle couvre tout l'écran avec un voile, mais la tabulation et le balayage d'un lecteur d'écran en sortaient vers les produits cachés dessous (WCAG 2.4.3 :
// 25 tabulations sur 45 hors de la feuille sur /produits/). À l'ouverture, tout ce qui n'est pas la feuille devient inerte : les frères de chacun de ses ancêtres.
// À la fermeture (Échap, croix, toucher sur le voile, « Voir les N produits »), la page redevient active avant que le navigateur rende le focus (beforetoggle),
// puis le focus revient au bouton qui ouvre la feuille s'il n'est allé nulle part ailleurs.
export function modale(p: HTMLElement): () => void {
  let g: HTMLElement[] = [];
  const libre = () => { g.forEach((x) => { x.inert = false; }); g = []; p.removeAttribute("aria-modal"); };
  const avant = (e: Event) => { if ((e as ToggleEvent).newState !== "open") libre(); };
  const apres = (e: Event) => {
    if ((e as ToggleEvent).newState === "open") { p.setAttribute("aria-modal", "true");
      for (let n: HTMLElement = p; n !== document.body && n.parentElement; n = n.parentElement) for (const x of n.parentElement.children) if (x !== n && x instanceof HTMLElement && !x.inert && !x.matches("script,style,link")) { x.inert = true; g.push(x); } }
    else { libre(); const a = document.activeElement, b = document.querySelector<HTMLElement>(`[popovertarget="${p.id}"]:not([popovertargetaction])`); if (b && (!a || a === document.body || p.contains(a))) b.focus({ preventScroll: true }); }
  };
  p.addEventListener("beforetoggle", avant); p.addEventListener("toggle", apres);
  return () => { p.removeEventListener("beforetoggle", avant); p.removeEventListener("toggle", apres); libre(); };
}
