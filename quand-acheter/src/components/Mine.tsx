"use client";
import { useEffect, useRef, useState } from "react";
import { basculer, ecouter, lire, marquerVus, reference, remettre, type Suivi } from "@/lib/suivi";
import { nouvelles, prix, prixDuJour, type Entree } from "@/lib/prix";
import { index, type Item } from "./Search";
import { split } from "@/lib/title";
import Alerte, { ALERTES, confirmee, MSG_CONFIRME } from "./Alerte";
import Installer from "./Installer";
import Appareil from "./Appareil";
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
const vraie = (e: Entree | undefined): e is Entree => !!e && e[1] === 1 && e[2] >= 5;
// « Mes produits » : les vraies promos d'abord (celles pas encore vues en tête, marquées « Nouveau »), puis le reste.
// Ouvrir la page compte comme « vu » pour tous les produits (lib/suivi, marquerVus) : la pastille de l'en-tête repasse à zéro.
// Pas de saut à l'affichage (CLS) : la liste est rendue en UNE fois, quand l'index ET les prix sont lus (lignes grisées en attendant),
// et le pied de page reste masqué jusque-là (html[data-mine], posé par le script ci-dessous avant le premier affichage ; sans JavaScript, rien n'est masqué).
const ATTENTE = "document.documentElement.setAttribute('data-mine','')";
export default function Mine() {
  const [l, setL] = useState<Suivi[] | null>(null), [db, setDb] = useState<Map<string, Item> | null>(null), [px, setPx] = useState<Map<string, Entree>>(new Map()), [nv, setNv] = useState<Set<string>>(new Set()), [ok, setOk] = useState(false), [pxLu, setPxLu] = useState(false), [ote, setOte] = useState<{ x: Suivi; rang: number; nom: string } | null>(null), [panne, setPanne] = useState(false);
  // « Ne plus suivre » : le focus passe à la ligne suivante (ou précédente, ou au bouton de la liste vide) au lieu de se perdre (WCAG 2.4.3).
  const apres = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const f = () => setL(lire()); f(); setOk(confirmee());
    // Les baisses « nouvelles » sont relevées une fois, à l'ouverture, avant d'être marquées comme vues.
    const l0 = lire(); if (l0.length) prix(l0.map((x) => x.s)).then((m) => { setPx(m); setNv(new Set(nouvelles(l0, m).map((x) => x.s))); marquerVus(prixDuJour(m)); }, () => {}).finally(() => setPxLu(true)); else setPxLu(true);
    return ecouter(f);
  }, []);
  // L'index (plus d'1 Mo) n'est lu que si au moins un produit est suivi : rien à télécharger pour une liste vide.
  const suit = !!l?.length;
  useEffect(() => { if (suit) index().then((d) => setDb(new Map(d.items.map((i) => [i.slug, i]))), () => { setPanne(true); setDb(new Map()); }); }, [suit]);
  const pret = !!l && (!l.length || (!!db && pxLu));
  useEffect(() => { if (pret) document.documentElement.removeAttribute("data-mine"); }, [pret]);
  useEffect(() => () => document.documentElement.removeAttribute("data-mine"), []);
  useEffect(() => {
    if (apres.current === undefined || !l) return;
    const s = apres.current; apres.current = undefined;
    const cible = s ? document.querySelector<HTMLElement>(`.mine a[href="/produit/${s}/"]`) : document.querySelector<HTMLElement>(".mine-vide");
    (cible ?? document.querySelector<HTMLElement>(".mine .mi-x"))?.focus();
  }, [l]);
  const retirer = (x: Suivi, liste: Suivi[]) => { const k = liste.indexOf(x); apres.current = (liste[k + 1] ?? liste[k - 1])?.s ?? null; setOte({ x, rang: l!.findIndex((y) => y.s === x.s), nom: db?.get(x.s)?.name ?? "" }); basculer(x.s, x.p); };
  const annuler = ote && <div className="mi-an" role="status"><span>{ote.nom ? `${split(ote.nom).base} n’est plus suivi.` : "Produit retiré."}</span><button type="button" onClick={() => { remettre(ote.x, ote.rang); setOte(null); }}>Annuler</button></div>;
  if (!l) return <><p className="lead">La liste a besoin de JavaScript.</p><script dangerouslySetInnerHTML={{ __html: ATTENTE }} /></>;
  if (!l.length) return <>{annuler}<p className="lead">Aucun produit suivi. Sur une fiche, « Suivre ce prix » l’ajoute ici, sans compte.</p><p className="all"><a className="btn mine-vide" href="/produits/">Choisir un produit</a></p>{ok && <div className="ask-m good"><b>{MSG_CONFIRME.t}</b><p>{MSG_CONFIRME.p}</p></div>}</>;
  // Prix pas encore lus : des lignes grisées à la place de la liste, à la même hauteur (pas de saut à l'arrivée) ; le texte reste annoncé.
  if (!db || !pxLu) return <><p className="sr" role="status">Lecture des prix</p><ul className="mine mine-sk" role="list" aria-hidden="true">{l.slice(0, 8).map((x) => <li key={x.s}><span className="mi-sk"><i className="sk sk-img" /><i className="sk sk-t" /><i className="sk sk-p" /></span></li>)}</ul></>;
  const rang = (x: Suivi) => nv.has(x.s) ? 0 : vraie(px.get(x.s)) ? 1 : 2, liste = l.map((x, i) => ({ x, i })).sort((a, b) => rang(a.x) - rang(b.x) || a.i - b.i).map(({ x }) => x);
  // Alerte e-mail : les 20 derniers produits suivis, chacun avec son prix de référence (le plus bas entre suivi, dernier vu et prix du jour).
  const alerte = l.slice(0, 20).map((x) => { const e = px.get(x.s); return { s: x.s, p: e && e[1] === 1 ? Math.min(reference(x), e[0]) : reference(x) }; });
  // Index injoignable : ne pas laisser croire que les produits ne sont plus suivis.
  if (panne) return <><p className="lead">Les prix ne se chargent pas. Votre liste est gardée sur cet appareil.</p><p className="all"><button type="button" className="btn" onClick={() => location.reload()}>Réessayer</button></p></>;
  return <>{annuler}
    <ul className="mine" role="list">{liste.map((x) => { const i = db.get(x.s); if (!i) return <li key={x.s}><span className="mi-n"><b>Ce produit n’est plus suivi</b></span><button type="button" className="mi-x" onClick={() => retirer(x, liste)} aria-label="Retirer ce produit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></li>;
      const s = split(i.name), g = Math.round((i.p - x.p) * 100) / 100, d = new Date(x.d).toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" }), e = px.get(x.s), n = nv.has(x.s);
      return <li key={x.s} className={n ? "nv" : undefined}><a href={`/produit/${x.s}/`}><span className="mi-i">{i.img && <img src={i.img} alt="" width={96} height={96} loading="lazy" />}</span><span className="mi-n"><b>{s.base}</b>{s.specs.length > 0 && <small>{s.specs.join(", ")}</small>}
        {vraie(e) && <span className="mi-vb">{n && <i>Nouveau</i>}<b>Au plus bas</b><span>Prix le plus bas relevé, −{e[2]} % sous son prix habituel</span></span>}</span>
        <span className="mi-p"><strong>{i.stock ? i.price : "Indisponible"}</strong>{i.stock && <em className={g < 0 ? "down" : g > 0 ? "up" : ""}>{g < 0 ? `▼ ${eur(-g)}` : g > 0 ? `▲ ${eur(g)}` : "Même prix"} depuis le {d}</em>}<small>Suivi à {eur(x.p)}</small></span></a>
        <button type="button" className="mi-x" onClick={() => retirer(x, liste)} aria-label={`Ne plus suivre ${i.name}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></li>; })}</ul>
    {ALERTES && <section className="mi-al" aria-labelledby="mi-al-t"><h2 id="mi-al-t">Être prévenu quand le prix baisse</h2>
      <p className="muted">{l.length > 20 ? "Une seule inscription pour vos 20 derniers produits suivis." : l.length > 1 ? `Une seule inscription pour vos ${l.length} produits suivis.` : "Une inscription pour le produit que vous suivez."} Si vous suivez d’autres produits plus tard, revenez ici pour les ajouter.</p>
      <Alerte id="alerte-tous" produits={alerte} titre="Recevoir un e-mail quand un de mes produits baisse vraiment" depart={ok ? MSG_CONFIRME : null} />
      <Appareil /></section>}
    <Installer />
  </>;
}
