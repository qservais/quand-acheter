import { deals } from "@/lib/deals";
import { eur, groupe } from "@/lib/data";
import { photos } from "@/lib/photos";
import { brief } from "@/lib/title";
import { PROMOS } from "../../config/bannieres.mjs";
import "./banniere.css";
type Promo = { emplacements: string[]; du: string; au: string; lien: string; marchand?: string; pleine?: boolean; image: string; texte?: string;
  accroche?: string; sous?: string; etiquette?: string; titre?: string; detail?: string; bouton?: string };
type Case = { cle: string; href: string; ext?: string; gauche: string; sous: string; etiquette: string; titre: string; bas: React.ReactNode; image: string; bouton: string };
const N = 4;
// Emplacement de bannière, ordinateur seulement : quatre cases qui défilent (5 s chacune).
// Les offres actives (config/bannieres.mjs) passent d'abord ; le reste, ce sont les baisses du moment,
// de préférence dans le rayon (ou l'univers) de la page.
export default function Banniere({ emplacement, cat }: { emplacement: string; cat?: string }) {
  const jour = new Date().toISOString().slice(0, 10), actives = (PROMOS as Promo[]).filter((x) => x.emplacements.includes(emplacement) && x.du <= jour && jour <= x.au);
  const pleine = actives.find((x) => x.pleine);
  if (pleine) return <aside className="bn bn-promo" aria-label="Offre"><a href={pleine.lien} rel="sponsored nofollow noopener" target="_blank" data-m={pleine.marchand} data-z={`banniere-${emplacement}`}><img src={pleine.image} alt={pleine.texte ?? ""} width={1200} height={200} loading="lazy" /></a></aside>;
  const offres: Case[] = actives.slice(0, 2).map((x) => ({ cle: x.lien, href: x.lien, ext: x.marchand, gauche: x.accroche ?? "", sous: x.sous ?? "", etiquette: x.etiquette ?? "Offre", titre: x.titre ?? "", bas: x.detail, image: x.image, bouton: x.bouton ?? "Voir l’offre" }));
  const g = cat ? groupe(cat) : null, ici = cat ? deals.filter((x) => x.p.category === cat) : [], famille = g ? deals.filter((x) => groupe(x.p.category) === g) : [];
  // Au-delà de 70 % sous le prix habituel, c'est presque toujours un prix de référence erroné : écarté.
  const baisses: Case[] = [...ici, ...famille, ...deals].filter((x, i, all) => x.d.off < 0.7 && all.findIndex((y) => y.p.id === x.p.id) === i).slice(0, N - offres.length)
    .map((x) => ({ cle: x.p.id, href: `/produit/${x.p.slug}/`, gauche: `−${Math.round(x.d.off * 100)} %`, sous: "sous le prix habituel", etiquette: "Au plus bas connu", titre: brief(x.p.name, 54), bas: <span className="bn-p"><s>{eur(x.d.median)}</s><b>{eur(x.p.v.current)}</b></span>, image: photos(x.p)[0], bouton: "Voir le prix" }));
  // Une offre en deuxième position, l'autre en quatrième : les baisses ouvrent le défilement.
  const l = [...baisses]; offres.forEach((o, i) => l.splice(Math.min(1 + 2 * i, l.length), 0, o));
  if (l.length < N) return null;
  return (<aside className="bn" aria-label="Baisses de prix et offres du moment">
    <div className="bn-fond" aria-hidden="true"><i /><i /><i /></div>
    {l.map((x, i) => <a key={x.cle} className={`bn-s${x.ext ? " bn-o" : ""}`} href={x.href} style={{ "--d": `${i * -5}s` } as React.CSSProperties} {...(x.ext ? { rel: "sponsored nofollow noopener", target: "_blank", "data-m": x.ext, "data-z": `banniere-${emplacement}` } : {})}>
      <span className="bn-pct"><b>{x.gauche}</b><small>{x.sous}</small></span>
      <span className="bn-t"><small>{x.etiquette}</small><strong>{x.titre}</strong>{typeof x.bas === "string" ? <span className="bn-d">{x.bas}</span> : x.bas}</span>
      <span className="bn-img"><img src={x.image} alt="" width={220} height={220} loading="lazy" decoding="async" /></span>
      <span className="bn-go">{x.bouton}</span>
    </a>)}
    <span className="bn-dots" aria-hidden="true">{l.map((x, i) => <i key={x.cle} style={{ "--d": `${i * -5}s` } as React.CSSProperties} />)}</span>
  </aside>);
}
