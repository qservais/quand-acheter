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

// Encart de la lettre du jeudi (EncartLettre, nom « lettre ») : repères gardés sur l'appareil (rien n'est envoyé) et mesure anonyme agrégée.
// INSCRIT : posé après une inscription réussie, depuis l'encart, le formulaire de /newsletter/ ou le lien de confirmation. FERME : { n: fermetures, j: masqué jusqu'à }.
export const INSCRIT = "qa-lettre", FERME = "qa-encart-ferme", VU = "qa-encart", PAGES = "qa-encart-pages";
const JOUR = 864e5;
const lire = <T,>(s: Storage, k: string, d: T): T => { try { return (JSON.parse(s.getItem(k) ?? "null") as T) ?? d; } catch { return d; } };
const ecrire = (s: Storage, k: string, v: unknown) => { try { s.setItem(k, JSON.stringify(v)); } catch {} };
export const inscrire = () => ecrire(localStorage, INSCRIT, 1);
// Première fermeture : 30 jours sans encart ; à partir de la deuxième : 90 jours.
export function fermer() { const f = lire(localStorage, FERME, { n: 0, j: 0 }), n = (f.n || 0) + 1; ecrire(localStorage, FERME, { n, j: Date.now() + (n > 1 ? 90 : 30) * JOUR }); }
export const ecarte = () => !!lire(localStorage, INSCRIT, 0) || lire(localStorage, FERME, { n: 0, j: 0 }).j > Date.now() || !!lire(sessionStorage, VU, 0);
export const montre = () => ecrire(sessionStorage, VU, 1);
export function pageVue() { const n = lire(sessionStorage, PAGES, 0) + 1; ecrire(sessionStorage, PAGES, n); return n; }
// Comme public/usage.js : rien pour les robots ni pour qui refuse le suivi. Compteurs par jour et par site, sans identifiant.
export function mesure(f: "encart-vu" | "encart-ferme") {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (n.webdriver || n.doNotTrack === "1" || n.globalPrivacyControl || !n.sendBeacon) return;
  try { n.sendBeacon("/api/usage", JSON.stringify({ p: location.pathname, a: innerWidth < 768 ? "t" : innerWidth < 1100 ? "a" : "o", f })); } catch {}
}
