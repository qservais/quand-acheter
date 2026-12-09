// Fenêtre de l'icône : résultat de l'onglet ouvert (gardé par background.js le temps de la session) et choix « Montrer la carte sur ce site ».
import { MAGASINS } from "../commun.mjs";
const t = (k, ...s) => chrome.i18n.getMessage(k, s) || k;
const el = (tag, cls, texte) => { const e = document.createElement(tag); if (cls) e.className = cls; if (texte !== undefined) e.textContent = texte; return e; };
document.documentElement.lang = t("langue");
document.getElementById("marque").textContent = t("titre");
document.getElementById("vie").textContent = t("viePrivee");
const vie = document.getElementById("vie-lien"); vie.textContent = t("lienViePrivee"); vie.href = t("urlViePrivee");
const lien = (href) => { const a = el("a", "v", t("voirComparatif")); a.href = href; a.target = "_blank"; a.rel = "noopener"; return a; };

const [onglet] = await chrome.tabs.query({ active: true, currentWindow: true });
const r = onglet ? (await chrome.storage.session.get(`t${onglet.id}`))[`t${onglet.id}`] : null;
const zone = document.getElementById("etat");
if (r?.etat === "moins-cher") {
  const titre = el("p", "t", t("moinsCherChez", r.nom, r.prixTexte) + " "); titre.append(el("span", "e", `(${r.ecartTexte})`));
  zone.append(titre, el("p", "s", t("ici", r.refTexte) + " · " + r.quand), lien(r.lien));
} else if (r?.etat === "meilleur") zone.append(el("p", "t", t("popupMeilleur")), el("p", "s", t("popupMeilleurDetail", r.refTexte)), lien(r.lien));
else if (r?.etat === "sans-prix") zone.append(el("p", "s", t("popupSansPrix")), lien(r.lien));
else if (r?.etat === "inconnu") zone.append(el("p", "t", t("popupInconnu")), el("p", "s", t("popupExplication")));
else { const ul = el("ul"); for (const m of MAGASINS) ul.append(el("li", "", m.nom)); zone.append(el("p", "", t("popupAucune")), ul, el("p", "s", t("popupExplication"))); }

// Carte masquée ou non sur ce magasin (liste gardée dans le navigateur seulement).
if (r?.hote) {
  const box = document.getElementById("carte"), cb = box.querySelector("input");
  box.querySelector("span").textContent = t("afficherCarte");
  const { muets = [] } = await chrome.storage.local.get("muets");
  cb.checked = !muets.includes(r.hote); box.hidden = false;
  cb.addEventListener("change", async () => { const { muets = [] } = await chrome.storage.local.get("muets"); await chrome.storage.local.set({ muets: cb.checked ? muets.filter((h) => h !== r.hote) : [...new Set([...muets, r.hote])] }); });
}
