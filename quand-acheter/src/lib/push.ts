// Notifications de baisse (Web Push), côté navigateur. Pas d'interface ici. activer() ne s'appelle que depuis un clic du visiteur.
// Envoyé au site : l'adresse d'abonnement du navigateur, ses clés et les produits suivis avec leur prix de référence (functions/api/push.js).
export type EtatPush = "indisponible" | "installer" | "ferme" | "refuse" | "actif" | "inactif";
export type ProduitPush = { s: string; p: number };

const MAX = 60;
const client = () => typeof window !== "undefined" && typeof navigator !== "undefined";
const supporte = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
// iPhone et iPad : Web Push seulement pour un site ajouté à l'écran d'accueil et ouvert depuis celui-ci (iOS 16.4 et plus).
const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const application = () => matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

let cle: Promise<string | null> | null = null, cleConnue: string | null = null;
function lireCle() {
  return (cle ??= fetch("/api/push", { headers: { Accept: "application/json" } })
    .then((r) => (r.ok ? (r.json() as Promise<{ cle?: unknown }>) : null))
    .then((j) => { cleConnue = typeof j?.cle === "string" && /^[A-Za-z0-9_-]{80,100}$/.test(j.cle) ? j.cle : null; if (!cleConnue) cle = null; return cleConnue; })
    .catch(() => { cle = null; return null; }));
}
const octets = (b64u: string) => Uint8Array.from(atob(b64u.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const memeCle = (s: PushSubscription, k: string) => {
  const a = s.options.applicationServerKey; if (!a) return true;
  const x = new Uint8Array(a), y = octets(k); return x.length === y.length && x.every((v, i) => v === y[i]);
};
const abonnement = async () => (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription() ?? null;
const poster = (corps: object) => fetch("/api/push", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) }).then((r) => r.ok).catch(() => false);
const liste = (l: readonly ProduitPush[]) => l.filter((x) => x && /^[a-z0-9-]{3,160}$/.test(x.s) && x.p > 0 && x.p < 100000).slice(0, MAX).map(({ s, p }) => ({ s, p }));

export async function etat(): Promise<EtatPush> {
  if (!client()) return "indisponible";
  if (ios() && !application()) return "installer";
  if (!supporte()) return "indisponible";
  const k = await lireCle(); if (!k) return "ferme";
  if (Notification.permission === "denied") return "refuse";
  const s = await abonnement().catch(() => null);
  return s && Notification.permission === "granted" && memeCle(s, k) ? "actif" : "inactif";
}

// Depuis un clic seulement. Si etat() a déjà lu la clé, la demande de permission part avant toute attente
// (Safari exige qu'elle suive directement le geste du visiteur).
export async function activer(produits: readonly ProduitPush[]): Promise<EtatPush> {
  if (!client()) return "indisponible";
  if (ios() && !application()) return "installer";
  if (!supporte()) return "indisponible";
  const demande = Notification.permission === "default" && cleConnue ? Notification.requestPermission() : null;
  const k = await lireCle(); if (!k) return "ferme";
  const p = demande ? await demande : Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
  if (p === "denied") return "refuse";
  if (p !== "granted") return "inactif";
  await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  const reg = await navigator.serviceWorker.ready;
  let s = await reg.pushManager.getSubscription();
  if (s && !memeCle(s, k)) { await s.unsubscribe().catch(() => {}); s = null; } // clés du site remplacées : ancien abonnement inutilisable
  s ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets(k) });
  if (await poster({ abonnement: s.toJSON(), produits: liste(produits) })) return "actif";
  await s.unsubscribe().catch(() => {}); return "inactif";
}

// À appeler quand la liste des produits suivis change : sans effet si les notifications ne sont pas actives.
export async function synchroniser(produits: readonly ProduitPush[]): Promise<boolean> {
  if ((await etat()) !== "actif") return false;
  const s = await abonnement(); return !!s && poster({ abonnement: s.toJSON(), produits: liste(produits) });
}

export async function desactiver(): Promise<EtatPush> {
  if (!client() || !supporte()) return "indisponible";
  const s = await abonnement().catch(() => null);
  if (s) { await poster({ stop: true, endpoint: s.endpoint }); await s.unsubscribe().catch(() => {}); }
  return "inactif";
}
