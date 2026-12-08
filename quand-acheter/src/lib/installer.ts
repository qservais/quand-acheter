// Installer le site comme une application. Chrome, Edge, Samsung : l'événement beforeinstallprompt, gardé par le petit
// script du layout (window.qaInstall) pour qu'aucune bannière ne s'affiche toute seule. iPhone et iPad (Safari) : pas d'API,
// seulement le menu Partager → « Sur l'écran d'accueil ». Rien si le site est déjà ouvert comme application.
type Invite = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
type Fenetre = Window & { qaInstall?: Invite | null };
const PLUS_TARD = "qa-installer-plus-tard", SOIXANTE_JOURS = 60 * 24 * 3600 * 1000, EV = "qa-installer";
let pret = false;
const fenetre = () => window as Fenetre;
export function ecouterInstallation() {
  if (pret || typeof window === "undefined") return; pret = true;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); fenetre().qaInstall = e as Invite; dispatchEvent(new Event(EV)); });
  addEventListener("appinstalled", () => { fenetre().qaInstall = null; dispatchEvent(new Event(EV)); });
}
export const application = () => matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
// Safari seulement : sur iPhone, les autres navigateurs n'ont pas tous « Sur l'écran d'accueil ».
const safari = () => ios() && /Safari\//.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(navigator.userAgent);
function masque() { try { const t = Number(localStorage.getItem(PLUS_TARD)); return t > 0 && Date.now() - t < SOIXANTE_JOURS; } catch { return true; } }
// "invite" : le navigateur peut installer d'un clic ; "ios" : expliquer le menu Partager ; null : ne rien montrer.
export function possible(): "invite" | "ios" | null {
  if (typeof window === "undefined" || application() || masque()) return null;
  if (fenetre().qaInstall) return "invite";
  return safari() ? "ios" : null;
}
export async function installer(): Promise<boolean> {
  const e = fenetre().qaInstall; if (!e) return false;
  fenetre().qaInstall = null;
  try { await e.prompt(); const r = await e.userChoice; return r.outcome === "accepted"; } catch { return false; } finally { dispatchEvent(new Event(EV)); }
}
export function plusTard() { try { localStorage.setItem(PLUS_TARD, String(Date.now())); } catch {} dispatchEvent(new Event(EV)); }
export function ecouter(f: () => void) { addEventListener(EV, f); return () => removeEventListener(EV, f); }
