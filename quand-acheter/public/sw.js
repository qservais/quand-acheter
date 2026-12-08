// Service worker des notifications de baisse (src/lib/push.ts l'enregistre, à la demande du visiteur).
// Volontairement minimal : aucun gestionnaire fetch et aucun cache. Le site affiche des prix : ils viennent toujours du réseau.
const ORIGINE = self.location.origin;
const sur = (u) => { try { const x = new URL(u, ORIGINE); return x.origin === ORIGINE ? x.href : `${ORIGINE}/`; } catch { return `${ORIGINE}/`; } };
const texte = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

// Charge (functions/push/envoi.js) : { t: titre, b: texte, u: adresse sur ce site, g: sujet }.
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data?.json() ?? {}; } catch {}
  const nl = /wanneerkopen/.test(ORIGINE), titre = texte(d.t, 120) || (nl ? "Een van je producten is in prijs gedaald" : "Un de vos produits a baissé");
  const options = { body: texte(d.b, 300), icon: "/apple-icon", data: { url: sur(d.u) }, lang: nl ? "nl-BE" : "fr-BE" };
  if (texte(d.g, 32)) options.tag = texte(d.g, 32);
  e.waitUntil(self.registration.showNotification(titre, options));
});

// Clic : l'onglet déjà ouvert sur cette adresse, sinon un onglet du site qu'on y amène, sinon une nouvelle fenêtre. Jamais hors du site.
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = sur(e.notification.data?.url);
  e.waitUntil((async () => {
    const onglets = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter((c) => c.url.startsWith(`${ORIGINE}/`));
    const meme = onglets.find((c) => c.url.split("?")[0] === url.split("?")[0]);
    if (meme) return meme.focus();
    for (const c of onglets) { try { const n = await c.navigate(url); if (n) return n.focus(); } catch {} }
    return self.clients.openWindow(url);
  })());
});

// Le service push a changé l'abonnement : on se réabonne avec la même clé et on prévient le site, qui reporte les produits suivis.
self.addEventListener("pushsubscriptionchange", (e) => {
  e.waitUntil((async () => {
    const ancien = e.oldSubscription;
    let nouveau = e.newSubscription;
    if (!nouveau) {
      const cle = ancien?.options?.applicationServerKey ?? (await fetch("/api/push").then((r) => (r.ok ? r.json() : null)).catch(() => null))?.cle;
      if (!cle) return;
      nouveau = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cle });
    }
    // Sans ancien abonnement connu, « ancien » = le nouveau : ses produits éventuels sont gardés tels quels.
    await fetch("/api/push", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ancien: ancien?.endpoint ?? nouveau.endpoint, abonnement: nouveau.toJSON() }) });
  })().catch(() => {}));
});
