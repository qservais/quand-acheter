import { creation, dims, EMPLACEMENTS, type Creation, type Format, type Page } from "@/lib/regie";
import { eur } from "@/lib/data";
import "./espace-pub.css";
// Espace publicitaire aux formats standard (970 × 250, 970 × 90, 728 × 90, 336 × 280, 300 × 250, 320 × 50) : un par page, qui change de format
// avec l'écran (lib/regie, EMPLACEMENTS ; les formats des autres écrans restent masqués et leurs images ne se chargent pas).
// Contenu choisi par la régie (lib/regie) : visuel officiel d'un annonceur (image locale + lien de suivi), sinon création maison dessinée ici
// au même format : promotion d'un partenaire (lien rémunéré) ou baisse du moment (lien vers notre fiche).
// Classes en tableaux : un gabarit « a b${x} » passerait pour une phrase à traduire (scripts/nl.mjs).
// Place réservée (largeur et hauteur fixes) : rien ne bouge au chargement. Clics comptés par espace : data-z = pub-<page>-<format>.
const Visuel = ({ x, z }: { x: Extract<Creation, { k: "visuel" }>; z: string }) => {
  const [l, h] = dims(x.format);
  return (<>
    <a className="pub-img" href={x.href} rel="sponsored nofollow noopener" target="_blank" data-m={x.marchand} data-z={z} style={{ maxWidth: l, aspectRatio: `${l} / ${h}` }}>
      <img src={x.src} alt={x.alt} width={l} height={h} loading="lazy" decoding="async" />
    </a>
    {x.mention && <small className="pub-mention">{x.mention}</small>}
  </>);
};
const Maison = ({ x, f, z }: { x: Exclude<Creation, { k: "visuel" }>; f: Format; z: string }) => {
  const c = x.c, [l, h] = dims(f), promo = x.k === "promo";
  return (<a className={["pub-c", `pub-f${f}`, promo ? "pub-p" : ""].join(" ").trim()} href={c.href} style={{ maxWidth: l, height: h }}
    {...(promo ? { rel: "sponsored nofollow noopener", target: "_blank", "data-m": x.c.ext, "data-z": z } : {})}>
    <span className="pub-ph"><img src={c.image} alt="" width={160} height={160} loading="lazy" decoding="async" /></span>
    <span className="pub-g"><b>{c.gauche}</b><small>{c.sous}</small></span>
    <span className="pub-t"><small>{c.etiquette}</small><strong>{c.titre}</strong>
      {c.pr ? <span className="pub-x"><s>{eur(c.pr[0])}</s><b>{eur(c.pr[1])}</b>{c.mag && <span>chez {c.mag}</span>}</span> : typeof c.bas === "string" && <span className="pub-d">{c.bas}</span>}</span>
    <span className="pub-go">{c.bouton}</span>
  </a>);
};
export default function EspacePub({ page, cat }: { page: Page; cat?: string }) {
  const l = EMPLACEMENTS[page].map(({ f, e }) => ({ f, e, x: creation(page, f, cat) })).filter((v) => v.x);
  if (!l.length) return null;
  return (<div className={["pub", `pub-${page}`].join(" ")}>
    {l.map(({ f, e, x }) => { const pub = x!.k !== "baisse", z = `pub-${page}-${x!.k === "visuel" ? x!.format : f}`;
      return (<aside key={f} className={["pub-v", `pub-${e}`].join(" ")} aria-label={pub ? "Publicité" : "Baisse du moment"}>
        {pub && <span className="pub-e">Partenaire</span>}
        {x!.k === "visuel" ? <Visuel x={x!} z={z} /> : <Maison x={x!} f={f} z={z} />}
      </aside>); })}
  </div>);
}
