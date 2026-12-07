"use client";
import { useEffect, useState } from "react";
import { suggestions } from "@/lib/suggestions";
import { brief } from "@/lib/title";
export type Case = { cle: string; href: string; ext?: string; gauche: string; sous: string; etiquette: string; titre: string; bas: React.ReactNode; image: string; bouton: string };
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
const prix = (avant: number, maintenant: number) => <span className="bn-p"><s>{eur(avant)}</s><b>{eur(maintenant)}</b></span>;
// Défilement de la bannière (Banniere fournit les cases). Avec perso, un visiteur qui a un historique (lib/vus) voit à la place
// des baisses génériques ses fiches moins chères qu'à sa visite, puis les baisses de ses rayons ; les offres partenaires gardent leur place.
// Les éléments gardent leur position (clé = rang) : l'animation continue sans à-coup quand le contenu change.
export default function Defil({ l, emplacement, perso }: { l: Case[]; emplacement: string; perso?: boolean }) {
  const [cases, setCases] = useState(l);
  useEffect(() => {
    if (!perso) return;
    let fini = false;
    suggestions().then((sg) => {
      if (fini || !sg) return;
      const mes: Case[] = [
        ...sg.vus.filter((v) => v.stock && v.baisse && v.baisse >= 1 && v.avant).map((v) => ({ cle: `v-${v.s}`, href: `/produit/${v.s}/`, gauche: `−${Math.round(v.baisse!)} €`, sous: "depuis votre visite", etiquette: `Vu récemment · ${v.rayon}`, titre: brief(v.nom, 54), bas: prix(v.avant!, v.prix), image: v.img, bouton: "Voir le prix" })),
        ...sg.baisses.filter((b) => b.avant && b.pct).map((b) => ({ cle: `b-${b.s}`, href: `/produit/${b.s}/`, gauche: `−${b.pct} %`, sous: "sous le prix habituel", etiquette: `Pour vous · ${b.rayon}`, titre: brief(b.nom, 54), bas: prix(b.avant!, b.prix), image: b.img, bouton: "Voir le prix" })),
      ];
      if (!mes.length) return;
      let k = 0; setCases(l.map((x) => (x.ext || k >= mes.length ? x : mes[k++])));
    });
    return () => { fini = true; };
  }, [l, perso]);
  return (<aside className="bn" aria-label="Baisses de prix et offres du moment">
    <div className="bn-fond" aria-hidden="true"><i /><i /><i /></div>
    {cases.map((x, i) => <a key={i} className={`bn-s${x.ext ? " bn-o" : ""}`} href={x.href} style={{ "--d": `${i * -5}s` } as React.CSSProperties} {...(x.ext ? { rel: "sponsored nofollow noopener", target: "_blank", "data-m": x.ext, "data-z": `banniere-${emplacement}` } : {})}>
      <span className="bn-pct"><b>{x.gauche}</b><small>{x.sous}</small></span>
      <span className="bn-t"><small>{x.etiquette}</small><strong>{x.titre}</strong>{typeof x.bas === "string" ? <span className="bn-d">{x.bas}</span> : x.bas}</span>
      <span className="bn-img"><img src={x.image} alt="" width={220} height={220} loading="lazy" decoding="async" /></span>
      <span className="bn-go">{x.bouton}</span>
    </a>)}
    <span className="bn-dots" aria-hidden="true">{cases.map((x, i) => <i key={i} style={{ "--d": `${i * -5}s` } as React.CSSProperties} />)}</span>
  </aside>);
}
