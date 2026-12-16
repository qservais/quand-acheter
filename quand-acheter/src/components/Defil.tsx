"use client";
import { useEffect, useRef, useState } from "react";
import { suggestions } from "@/lib/suggestions";
import { brief } from "@/lib/title";
// fin : dernier jour d'une offre partenaire (AAAA-MM-JJ), pour les espaces publicitaires (lib/regie).
export type Case = { cle: string; href: string; ext?: string; fin?: string; gauche: string; sous: string; etiquette: string; titre: string; bas: React.ReactNode; image: string; bouton: string; test?: import("./Banniere").TestPromo; pr?: [number, number]; mag?: string };
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
const prix = (avant: number, maintenant: number) => <span className="bn-p"><s>{eur(avant)}</s><b>{eur(maintenant)}</b></span>;
// Défilement de la bannière (Banniere fournit les cases). Avec un historique (lib/vus), les offres partenaires gardent leur place et :
// - accueil : les baisses génériques cèdent la place aux fiches moins chères qu'à la visite, puis aux baisses des rayons consultés ;
// - fiche et rayon : la première baisse du rayon reste (elle va avec la page) ; les suivantes deviennent les fiches vues moins chères
//   qu'à la visite (celles du rayon de la page d'abord), puis une baisse d'un autre rayon consulté.
// Les éléments gardent leur position (clé = rang) : l'animation continue sans à-coup quand le contenu change.
// Défilement piloté ici (5 s par case) : survol ou focus = pause, mais seulement une fois la case arrivée, jamais au milieu d'un fondu.
// Sans JavaScript, la première case reste affichée.
export default function Defil({ l, emplacement, perso, cat, ici }: { l: Case[]; emplacement: string; perso?: "accueil" | "fiche" | "rayon"; cat?: string; ici?: string }) {
  const [cases, setCases] = useState(l), [i, setI] = useState(0), [avant, setAvant] = useState(-1), [pause, setPause] = useState(false), [vu, setVu] = useState(false), [tour, setTour] = useState(0), ref = useRef<HTMLElement>(null);
  const aller = (n: number) => { setAvant(i); setI(n); setTour((t) => t + 1); };
  // Les images des cases cachées se chargent dès que la bannière approche de l'écran : pas de case vide à l'arrivée.
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => { setVu(e.isIntersecting); if (e.isIntersecting) el.querySelectorAll("img").forEach((x) => { x.loading = "eager"; }); }, { rootMargin: "400px 0px" }); io.observe(el); return () => io.disconnect(); }, []);
  useEffect(() => { if (pause || !vu || cases.length < 2 || matchMedia("(prefers-reduced-motion:reduce)").matches) return; const t = setTimeout(() => aller((i + 1) % cases.length), 5000); return () => clearTimeout(t); }, [i, pause, vu, cases.length, tour]); // eslint-disable-line react-hooks/exhaustive-deps
  // Reprise après un survol : la case en cours repart pour 5 s, la jauge aussi.
  const reprendre = () => { setPause(false); setTour((t) => t + 1); };
  useEffect(() => {
    if (!perso) return;
    let fini = false;
    suggestions().then((sg) => {
      if (fini || !sg) return;
      const deja = new Set(l.map((x) => x.href)), fiche = perso !== "accueil";
      const vus = sg.vus.filter((v) => v.s !== ici && v.stock && v.baisse && v.baisse >= 1 && v.avant).sort((a, b) => Number(b.c === cat) - Number(a.c === cat)), baisses = fiche ? sg.baisses.filter((b) => b.c !== cat).slice(0, 1) : sg.baisses;
      const mes: Case[] = [
        ...vus.map((v) => ({ cle: `v-${v.s}`, href: `/produit/${v.s}/`, gauche: `−${Math.round(v.baisse!)} €`, sous: "depuis votre visite", etiquette: `Vu récemment · ${v.rayon}`, titre: brief(v.nom, 54), bas: prix(v.avant!, v.prix), image: v.img, bouton: "Voir le prix" })),
        ...baisses.filter((b) => b.avant && b.pct).map((b) => ({ cle: `b-${b.s}`, href: `/produit/${b.s}/`, gauche: `−${b.pct} %`, sous: "sous le prix habituel", etiquette: `Pour vous · ${b.rayon}`, titre: brief(b.nom, 54), bas: prix(b.avant!, b.prix), image: b.img, bouton: "Voir le prix" })),
      ];
      const neufs = mes.filter((x) => !deja.has(x.href)); if (!neufs.length) return;
      // Sur une fiche ou une page rayon, la première case de baisse reste celle du rayon.
      let k = 0, garde = fiche ? 1 : 0; setCases(l.map((x) => { if (x.ext) return x; if (garde > 0) { garde--; return x; } return k < neufs.length ? neufs[k++] : x; }));
    });
    return () => { fini = true; };
  }, [l, perso, cat, ici]);
  return (<aside ref={ref} className="bn" aria-label="Baisses de prix et offres du moment" aria-roledescription="carrousel" data-pause={pause ? "" : undefined}
    onMouseEnter={() => setPause(true)} onMouseLeave={reprendre} onFocus={() => setPause(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) reprendre(); }}>
    <div className="bn-fond" aria-hidden="true"><i /><i /><i /></div>
    {cases.map((x, k) => <a key={k} className={`bn-s${x.ext ? " bn-o" : ""}${k === i ? " on" : k === avant ? " out" : ""}`} href={x.href} aria-hidden={k === i ? undefined : true} tabIndex={k === i ? undefined : -1} {...(x.ext ? { rel: "sponsored nofollow noopener", target: "_blank", "data-m": x.ext, "data-z": `banniere-${emplacement}` } : {})}>
      <span className="bn-pct"><b>{x.gauche}</b><small>{x.sous}</small></span>
      <span className="bn-t"><small>{x.etiquette}</small><strong>{x.titre}</strong>{typeof x.bas === "string" ? <span className="bn-d">{x.bas}</span> : x.bas}</span>
      <span className="bn-img"><img src={x.image} alt="" width={220} height={220} loading="lazy" decoding="async" /></span>
      <span className="bn-go">{x.bouton}</span>
    </a>)}
    <span className="bn-dots">{cases.map((x, k) => <button key={k === i ? `${k}-${tour}` : k} type="button" className={k === i ? "on" : undefined} aria-label={`Case ${k + 1} sur ${cases.length}`} aria-current={k === i ? "true" : undefined} onClick={() => k !== i && aller(k)} />)}</span>
  </aside>);
}
