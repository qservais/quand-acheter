import Icon from "./Icon";
import { eur, type Product } from "@/lib/data";
import Name from "./Name";
import { enListe } from "../../config/types-produit.mjs";
import { best } from "@/lib/offers";
import { basTous } from "@/lib/offers";
import { quote, set } from "@/lib/market";
import type { Verdict } from "@/lib/score";
import { groupe } from "@/lib/variantes";
import { marqueDe } from "@/lib/marque";
import { auPlusBas as record } from "@/lib/prix-fiable";
import { petite } from "@/lib/vignette";
import { facing as trouve, etiquettes } from "@/lib/facings";
export default function ProductCard({ p, lead, data, modele, facing, type }: { type?: boolean; p: Product & { v: Verdict }; lead?: boolean; data?: boolean; modele?: boolean; facing?: string }) {
  // Prix à confirmer (lib/statut-prix : vu depuis trop peu de jours, ou chute d'un jour) : la carte le dit sobrement et ne porte ni avis ni record. Une offre unique suivie n'a aucune alerte.
  const incertain = p.v.label === "Prix à confirmer";
  const q = quote(p), bo = best(p), g = modele ? groupe(p) : undefined; // modele : la carte représente toutes ses versions
  const prix = bo.stock ? bo.price : p.v.current, bas = basTous(p), auPlusBas = Math.round(bas * 100) >= Math.round(prix * 100); // même prix que la carte : pas de doublon. « Prix record » seulement après une vraie baisse (lib/prix-fiable) ; un prix qui n'a jamais bougé est « stable ».
  const jours = p.v.days; // même durée de suivi que l'avis de la fiche (lib/score) : la carte disait 24 jours quand la fiche en disait 26
  const n = enListe(g ? g.base : p.name, p.category, type); // type : page qui mêle plusieurs rayons. La référence du modèle reste sur la fiche (et au survol).
  const f = facing ? trouve(p.category) : undefined, k = f?.carte?.(p, !!g) ?? null; // facing du rayon : sa façon de montrer le prix (au kilo, à l'écran…)
  return (<a href={`/produit/${p.slug}/`} className="product" title={n.nom === (g ? g.base : p.name) ? undefined : p.name}{...(data ? { "data-p": bo.stock ? bo.price : p.v.current, "data-b": marqueDe(p), "data-s": bo.stock ? 1 : 0, "data-d": Math.round((p.v.current / Math.max(...p.history.map((h) => h.p)) - 1) * 1000), ...(f?.reperes ? { "data-f": etiquettes(f, p.category, p) } : {}) } : {})}>
    <span className="shot">{p.image && <img src={p.image} srcSet={set(p.image)} sizes="(max-width:760px) 36vw, 20vw" alt="" {...(lead ? { fetchPriority: "high" as const } : { loading: "lazy" as const, decoding: "async" as const })} width={500} height={500} className={petite(p.image) ? "pt" : undefined} />}{!p.image && <Icon id={p.category} className="sans-photo" />}{(p.v.tone !== "none" || p.v.label === "Indisponible") && <span className={`tag ${p.v.tone}`}>{p.v.label}</span>}{incertain && bo.stock && <span className="tag">Prix à confirmer</span>}{k?.puce}</span>
    <span className="line1">{g ? <Name type={n.type} name={n.nom} note={`${g.list.length} ${k?.note ?? "versions"}`} /> : <Name type={n.type} name={n.nom} />}{k?.prix ?? <b>{g && <small className="des">dès </small>}{eur(prix)}</b>}</span>
    {k?.sous ?? (!bo.own && bo.stock && <span className="via">chez {bo.name}</span>)}
    {/* Variation du magasin de la fiche : tue quand la carte montre le prix d'un autre magasin (« ▲ 7,99 € » à côté de « Au plus bas relevé »). */}
    {q.change !== 0 && (bo.own || !bo.stock) && <span className={`delta ${q.change < 0 ? "down" : "up"}`}>{q.change < 0 ? "▼" : "▲"} {eur(Math.abs(q.change))} <small>au dernier relevé</small></span>}
    {/* La preuve sous le prix, toujours visible : elle n'apparaissait qu'au survol, donc jamais sur téléphone. */}
    <span className="pc-bas">{/* Le magasin du prix affiché ouvre la preuve : un prix sans son magasin ne se vérifie pas (« chez X » le dit déjà quand un autre magasin est moins cher). */}{bo.stock && (bo.own || !!k?.sous) && <span className="pc-mag">{bo.name} · </span>}{auPlusBas ? <span>{!incertain && record(p) ? (jours >= 14 ? <>Au plus bas en {jours} jours de suivi</> : "Prix record") : p.history.every((h) => Math.abs(h.p / prix - 1) < 0.01) ? "Prix stable" : "Au plus bas relevé"}</span> : <><span>Plus bas relevé</span> <b>{eur(bas)}</b></>}</span>
  </a>);
}
