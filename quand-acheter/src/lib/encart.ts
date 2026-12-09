// Un seul encart d'invitation à la fois (lettre, extension…) : le premier qui prend la place la garde, les autres cèdent.
// La place est notée sur <html data-encart="nom"> ; rendre(nom) la libère quand l'encart se ferme ou quitte la page.
export const libre = () => typeof document !== "undefined" && !document.documentElement.dataset.encart;
export function prendre(nom: string): boolean {
  if (typeof document === "undefined") return false;
  const d = document.documentElement.dataset, pris = d.encart;
  if (pris && pris !== nom) return false;
  d.encart = nom; return true;
}
export function rendre(nom: string) { if (typeof document !== "undefined" && document.documentElement.dataset.encart === nom) delete document.documentElement.dataset.encart; }
