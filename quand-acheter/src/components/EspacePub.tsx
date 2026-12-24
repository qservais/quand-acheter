import { creation, dims, EMPLACEMENTS, type Contexte, type Creation, type Ecran, type Format, type Page } from "@/lib/regie";
import { eur } from "@/lib/data";
import "./espace-pub.css";
// Espace publicitaire aux formats standard (970 × 90, 728 × 90, 336 × 280, 300 × 250, 320 × 50) : un par page, qui change de format
// avec l'écran (lib/regie, EMPLACEMENTS ; les formats des autres écrans restent masqués et leurs images ne se chargent pas).
// Contenu choisi par la régie (lib/regie) : visuel officiel d'un annonceur (image locale + lien de suivi), sinon création maison dessinée ici
// au même format : promotion d'un partenaire (lien rémunéré) ou baisse du moment (lien vers notre fiche, étiquetée comme telle, pas comme une publicité).
// Classes en tableaux : un gabarit « a b${x} » passerait pour une phrase à traduire (scripts/nl.mjs).
// « Partenaire » : seulement sur les créations maison, qui ressemblent au site (la publicité doit être reconnaissable, art. XII.12 du Code de droit économique).
// Un visuel officiel se reconnaît seul : pas d'étiquette (choix du propriétaire, 24/12/2026).
// Place réservée (hauteur fixe) : rien ne bouge au chargement. Mesure : data-z = pub-<page>-<format> (clics et carte de chaleur),
// data-c = identifiant court de la création (campagne, promo ou baisse), relevé par la carte de chaleur (public/usage.js).
// ecrans : seulement ces écrans (pages pauvres, ou espace posé à des endroits différents selon l'écran) ; n : espace glissé dans la grille d'un rayon
// après la n-ième carte (components/Sort le garde à ce rang quand la grille est triée).
const jm = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
// Fin d'une promotion proche (30 jours au plus) : rappelée sur tous les formats, au moins « jusqu'au 24/12 ».
const finProche = (d?: string) => !!d && Date.parse(d) - Date.now() < 31 * 864e5;
const Visuel = ({ x, z }: { x: Extract<Creation, { k: "visuel" }>; z: string }) => {
  const [l, h] = dims(x.format);
  return (<>
    <a className={["pub-img", `pub-i${x.format}`].join(" ")} href={x.href} rel="sponsored nofollow noopener" target="_blank" data-m={x.marchand} data-z={z} data-c={x.id} style={{ maxWidth: l, aspectRatio: `${l} / ${h}` }}>
      <img src={x.src} alt={x.alt} width={l} height={h} loading="lazy" decoding="async" />
    </a>
    {x.mention && <small className="pub-mention" style={{ maxWidth: l }}>{x.mention}</small>}
  </>);
};
const Maison = ({ x, f, z }: { x: Exclude<Creation, { k: "visuel" }>; f: Format; z: string }) => {
  const c = x.c, [l, h] = dims(f), promo = x.k === "promo", bande = f === "970x90" || f === "728x90";
  // La date de fin, si le sous-titre ne la dit pas déjà (il est visible en 970 × 90 seulement).
  const fin = promo && finProche(c.fin) ? <span className={["pub-fin", /\b(jusqu|tot)\b/i.test(c.sous) ? "pub-fin-s" : ""].join(" ").trim()}>jusqu’au {jm(c.fin!)}</span> : null;
  return (<a className={["pub-c", `pub-f${f}`, promo ? "pub-p" : ""].join(" ").trim()} href={c.href} style={{ maxWidth: bande ? undefined : l, height: h }} data-z={z} data-c={x.id}
    {...(promo ? { rel: "sponsored nofollow noopener", target: "_blank", "data-m": x.c.ext } : {})}>
    <span className="pub-ph"><img src={c.image} alt="" width={160} height={160} loading="lazy" decoding="async" /></span>
    <span className="pub-g"><b>{c.gauche}</b><small>{c.sous}</small></span>
    <span className="pub-t"><small>{promo ? x.c.ext : c.etiquette}</small><strong>{c.titre}</strong>
      {c.pr ? <span className="pub-x"><s>{eur(c.pr[0])}</s><b>{eur(c.pr[1])}</b>{c.mag && <span>chez {c.mag}</span>}</span> : <span className="pub-l">{fin}{typeof c.bas === "string" && c.bas && <span className="pub-d">{c.bas}</span>}</span>}</span>
    <span className="pub-go">{c.bouton}</span>
  </a>);
};
export default function EspacePub({ page, ecrans, n, ...ctx }: { page: Page; ecrans?: Ecran[]; n?: number } & Contexte) {
  const l = EMPLACEMENTS[page].filter(({ e }) => !ecrans || ecrans.includes(e)).map(({ f, e }) => ({ f, e, x: creation(page, f, ctx) })).filter((v) => v.x);
  if (!l.length) return null;
  return (<div className={["pub", `pub-${page}`, n ? "pub-rg" : "", n ? `pub-rg-${n}` : ""].join(" ").trim()} data-n={n}>
    {l.map(({ f, e, x }) => { const pub = x!.k !== "baisse", z = `pub-${page}-${x!.k === "visuel" ? x!.format : f}`;
      return (<aside key={f} className={["pub-v", `pub-sur-${e}`].join(" ")} aria-label={pub ? "Publicité" : "Baisse du moment"}>
        {x!.k !== "visuel" && <span className={["pub-e", pub ? "" : "pub-e-b"].join(" ").trim()}>{pub ? "Partenaire" : "Baisse du moment"}</span>}
        {x!.k === "visuel" ? <Visuel x={x!} z={z} /> : <Maison x={x!} f={f} z={z} />}
      </aside>); })}
  </div>);
}
