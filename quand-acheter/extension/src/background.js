// Service worker : reçoit du script de contenu le code EAN, le numéro lu dans l'adresse et le prix de la page, télécharge le fichier
// PARTAGÉ qui contient ce produit (le même pour des dizaines de produits et pour tout le monde), compare ici, met le badge sur l'icône
// et garde le résultat de l'onglet le temps de la session (pour la fenêtre de l'icône). Aucune adresse ni aucun historique n'est envoyé.
import { badge, comparer, empreinte, euros, fichierAdresse, fichierEan, lienFiche, MAGASINS } from "./commun.mjs";
import { BASE } from "./config.js";

const t = (k, ...s) => chrome.i18n.getMessage(k, s) || k;
const nl = () => chrome.i18n.getUILanguage().toLowerCase().startsWith("nl");

// Fichier partagé : cache HTTP du navigateur (6 h, en-têtes du site), puis rien d'autre.
async function fichier(chemin) {
  const r = await fetch(BASE + chemin, { credentials: "omit", referrerPolicy: "no-referrer" });
  if (!r.ok) throw new Error(String(r.status));
  const f = await r.json();
  return f && typeof f.p === "object" && f.p ? f : { p: {}, n: {} };
}
async function trouver(ean, cle) {
  if (ean) { const f = await fichier(fichierEan(ean)); if (f.p[ean]) return { e: f.p[ean], n: f.n ?? {} }; }
  if (cle) { const f = await fichier(fichierAdresse(cle)); const e = f.p[empreinte(cle)]; if (e) return { e, n: f.n ?? {} }; }
  return null;
}
const quand = (jour) => {
  const auj = new Date().toISOString().slice(0, 10), hier = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  if (jour === auj) return t("releveAujourdhui");
  if (jour === hier) return t("releveHier");
  return t("releveLe", new Date(jour + "T12:00:00Z").toLocaleDateString(chrome.i18n.getUILanguage(), { day: "numeric", month: "short" }));
};
const nomMagasin = (id, n) => n[id] ?? MAGASINS.find((m) => m.id === id)?.nom ?? id;
const valide = (m) => m && typeof m === "object" && MAGASINS.some((x) => x.id === m.magasin) && (m.ean === null || /^\d{13}$/.test(m.ean))
  && (m.cle === null || (typeof m.cle === "string" && m.cle.length < 200)) && (m.prix === null || (typeof m.prix === "number" && m.prix > 0 && m.prix < 1e6));

async function examiner(m, tabId) {
  const x = await trouver(m.ean, m.cle).catch(() => null);
  const res = x && comparer(x.e, m.magasin, m.prix);
  let r = null;
  if (res?.etat === "moins-cher") r = { etat: "moins-cher", nom: nomMagasin(res.offre[0], x.n), prixTexte: euros(res.offre[1]), ecartTexte: `−${euros(res.ecart)}`,
    refTexte: euros(res.ref), quand: quand(res.offre[3]), lien: lienFiche(x.e, nl()), badge: badge(res.ecart) };
  else if (res) r = { etat: "meilleur", refTexte: euros(res.ref), lien: lienFiche(x.e, nl()) };
  else r = { etat: x ? "sans-prix" : "inconnu", lien: x ? lienFiche(x.e, nl()) : null };
  const hote = MAGASINS.find((y) => y.id === m.magasin)?.hotes[0];
  await chrome.storage.session.set({ [`t${tabId}`]: { ...r, magasin: m.magasin, hote: m.hote ?? hote } });
  await chrome.action.setBadgeText({ tabId, text: r.etat === "moins-cher" ? r.badge : "" });
  if (r.etat === "moins-cher") { await chrome.action.setBadgeBackgroundColor({ tabId, color: "#0b7048" }); await chrome.action.setBadgeTextColor?.({ tabId, color: "#ffffff" }); }
  await chrome.action.setTitle({ tabId, title: r.etat === "moins-cher" ? t("moinsCherChez", r.nom, r.prixTexte) : t("titre") });
  return r;
}

chrome.runtime.onMessage.addListener((m, sender, reponse) => {
  const tabId = sender.tab?.id;
  if (sender.id !== chrome.runtime.id || tabId === undefined || m?.type !== "page") return false;
  if (!valide(m)) { reponse(null); return false; }
  (async () => { try { reponse(await examiner({ ...m, hote: sender.origin ? new URL(sender.origin).hostname : null }, tabId)); } catch { reponse(null); } })();
  return true;
});
// Nouvelle page dans l'onglet : on efface le badge et le résultat ; le script de contenu les remettra s'il y a lieu.
chrome.tabs.onUpdated.addListener(async (tabId, info) => {
  if (info.status !== "loading") return;
  await chrome.storage.session.remove(`t${tabId}`).catch(() => {});
  await chrome.action.setBadgeText({ tabId, text: "" }).catch(() => {});
});
chrome.tabs.onRemoved.addListener((tabId) => { chrome.storage.session.remove(`t${tabId}`).catch(() => {}); });
// Le site demande seulement si l'extension est installée (pour ne plus proposer son encart). Rien d'autre n'est répondu.
chrome.runtime.onMessageExternal.addListener((m, _s, reponse) => { reponse(m?.type === "ping" ? { ok: true } : null); return false; });
