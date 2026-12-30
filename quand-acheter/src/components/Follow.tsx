"use client";
import { useEffect, useRef, useState } from "react";
import { basculer, ecouter, lire, marquerVus, reference, suivi } from "@/lib/suivi";
import { prix } from "@/lib/prix";
import { jours } from "@/lib/vus";
import Alerte, { ALERTES, confirmee, MSG_CONFIRME } from "./Alerte";
import Installer from "./Installer";
import Appareil from "./Appareil";
// Le marque-page part du bouton et rejoint « Mes produits » dans l'en-tête, en arc ; la pastille du compteur pulse à l'arrivée.
function envoler(de: SVGSVGElement) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const cible = [...document.querySelectorAll<HTMLElement>("[data-suivis]")].find((e) => e.getBoundingClientRect().width > 0);
  if (!cible) return;
  const a = de.getBoundingClientRect(), b = cible.getBoundingClientRect(), dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const x = document.createElement("div"), y = de.cloneNode(true) as SVGSVGElement;
  x.className = "vol"; x.setAttribute("aria-hidden", "true"); Object.assign(x.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  x.append(y); document.body.append(x);
  const t = Math.min(620, 380 + Math.hypot(dx, dy) * 0.22);
  // La verticale part vite et la latérale accélère à la fin : le marque-page monte, puis file vers l.en-tête, en courbe.
  x.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], { duration: t, easing: "cubic-bezier(.55,0,.8,.55)", fill: "forwards" });
  y.animate([{ transform: "translateY(0) scale(1) rotate(0)" }, { opacity: 1, offset: 0.8 }, { transform: `translateY(${dy}px) scale(.55) rotate(-14deg)`, opacity: 0 }], { duration: t, easing: "cubic-bezier(.2,.85,.4,1)", fill: "forwards" })
    // À l'arrivée, la pastille pulse (ux-retours.css, data-pouls) ; on retire puis remet l'attribut pour relancer l'animation.
    .finished.then(() => { x.remove(); const p = cible.querySelector("b") ?? cible; p.removeAttribute("data-pouls"); void p.offsetWidth; p.setAttribute("data-pouls", ""); }, () => x.remove());
}
// Bouton « Suivre » d'une fiche. Absent sans JavaScript.
// Produit suivi : la fiche ouverte compte comme « vue » (lib/suivi, marquerVus) et un lien propose l'alerte e-mail.
// Produit pas suivi, ouvert un autre jour déjà (lib/vus) : une ligne explique à quoi sert le suivi. Pas de fenêtre.
export default function Follow({ slug, price }: { slug: string; price: number }) {
  const [on, set] = useState<boolean | null>(null), [fois, setFois] = useState(1), [mail, setMail] = useState(false), [retour, setRetour] = useState(false), [deux, setDeux] = useState(false), ic = useRef<SVGSVGElement>(null), dernier = useRef(0);
  useEffect(() => { const f = () => set(suivi(slug)); f(); setFois(jours(slug)); if (confirmee()) { setRetour(true); setMail(true); } return ecouter(f); }, [slug]);
  // Le prix du jour vient du même paquet que la pastille (déjà chargé par l'en-tête) ; à défaut, celui de la page.
  useEffect(() => { if (on) prix([slug]).then((m) => marquerVus(new Map([[slug, m.get(slug)?.[0] ?? price]])), () => marquerVus(new Map([[slug, price]]))); }, [on, slug, price]);
  if (on === null) return null;
  // Un double-clic (ou deux touchers rapprochés) suivait puis annulait aussitôt : le second clic, à moins d'une demi-seconde, est ignoré.
  const clic = () => { if (!on && ic.current) envoler(ic.current); basculer(slug, price); if (!on && lire().length >= 2) setDeux(true); };
  // Prix de référence de l'alerte : le plus bas entre le prix du jour et celui du suivi.
  const ref = () => { const x = lire().find((y) => y.s === slug); return x ? Math.min(price, reference(x)) : price; };
  return <div className="fol"><button type="button" className="remind" aria-pressed={on} onClick={(e) => { if (e.detail > 1 || e.timeStamp - dernier.current < 500) return; dernier.current = e.timeStamp; e.currentTarget.dataset.a = ""; clic(); }}><svg ref={ic} viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-5-6 5z" /></svg>{on ? "Suivi" : "Suivre ce prix"}</button>{on && <a href="/mes-produits/">Voir mes produits suivis</a>}
    {!on && fois >= 2 && <p className="fol-2">{fois === 2 ? "Vous regardez ce produit pour la deuxième fois." : `Vous regardez ce produit pour la ${fois}e fois.`} Suivez son prix : vous verrez ici quand il baisse vraiment.</p>}
    {ALERTES && (on || retour) && !mail && <button type="button" className="fol-l" onClick={() => setMail(true)}>Me prévenir par e-mail s’il baisse vraiment</button>}
    {on && <p className="fol-ou">Gardé sur cet appareil, sans compte.</p>}
    {on && <Appareil />}
    {ALERTES && mail && (on || retour) && <Alerte id={`alerte-${slug}`} produits={[{ s: slug, p: ref() }]} titre="Prévenez-moi quand le prix baisse" depart={retour ? MSG_CONFIRME : null} auto />}
    {on && deux && <Installer />}</div>;
}
