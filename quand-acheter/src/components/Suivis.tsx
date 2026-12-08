"use client";
import { useEffect, useState } from "react";
import { ecouter, lire } from "@/lib/suivi";
import { nouvelles, prix } from "@/lib/prix";
import { noterVisite } from "@/lib/vus";
import { ecouterInstallation } from "@/lib/installer";
import { synchroniserSiActif } from "@/lib/notifications";
// « (2) » devant le titre de l'onglet et pastille sur l'icône de l'application installée, comme une messagerie.
// Les deux pastilles de l'en-tête (ordinateur, téléphone) appellent ceci : le résultat est le même.
let badge = false, compte = 0, veille: MutationObserver | null = null;
const prefixer = () => { const t = document.title.replace(/^\(\d+\+?\) /, ""), x = compte > 0 ? `(${compte > 99 ? "99+" : compte}) ${t}` : t; if (document.title !== x) document.title = x; };
function signaler(n: number) {
  compte = n; prefixer();
  // React (métadonnées de la page) peut réécrire le titre après nous : on remet le « (N) » quand il change.
  if (n > 0 && !veille) { veille = new MutationObserver(prefixer); veille.observe(document.head, { subtree: true, childList: true, characterData: true }); }
  else if (!n && veille) { veille.disconnect(); veille = null; }
  const nav = navigator as Navigator & { setAppBadge?: (n: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
  if (n > 0 && nav.setAppBadge) { badge = true; nav.setAppBadge(n).catch(() => {}); }
  else if (nav.clearAppBadge) { badge = false; nav.clearAppBadge().catch(() => {}); }
}
// Les produits suivis, dans l'en-tête : « Suivre ce prix » y envoie le produit (animation de Follow) et le compteur s'y met à jour.
// S'il y a de vraies baisses pas encore vues (lib/prix), la pastille montre leur nombre, en rouge. Sinon, le nombre de produits suivis.
export default function Suivis({ className = "sv" }: { className?: string }) {
  const [n, set] = useState(0), [b, setB] = useState(0);
  useEffect(() => {
    noterVisite(); ecouterInstallation();
    let tour = 0;
    const f = () => {
      const l = lire(), moi = ++tour; set(l.length); synchroniserSiActif();
      if (!l.length) { setB(0); if (badge || /^\(\d/.test(document.title)) signaler(0); return; }
      prix(l.map((x) => x.s)).then((m) => { if (moi !== tour) return; const k = nouvelles(l, m).length; setB(k); signaler(k); }, () => {});
    };
    f(); return ecouter(f);
  }, []);
  const label = b > 1 ? `Mes produits suivis : ${b} baisses de prix` : b ? "Mes produits suivis : 1 baisse de prix" : n ? `Mes produits suivis : ${n}` : "Mes produits suivis";
  return (<a href="/mes-produits/" className={className} data-suivis="" aria-label={label}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-5-6 5z" /></svg>{(b || n) > 0 && <b aria-hidden="true" className={b ? "nv" : undefined}>{(b || n) > 99 ? "99+" : b || n}</b>}</a>);
}
