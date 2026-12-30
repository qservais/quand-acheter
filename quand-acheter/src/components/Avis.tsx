"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { avecBol, type Actuel, type BolDirect } from "@/lib/prix-actuel";
import { phrase, rejuger, sansSuivi, type Juge as Base } from "@/lib/score";
import { fine } from "@/lib/typo";
// Avis et jauge de la fiche. Rendus à la publication comme avant ; quand le prix bol arrive en direct (évènement qa-bol d'Offres) et devient
// le prix actuel (moins cher, ou seul en stock), ils le suivent, comme la liste, la barre d'achat et la courbe : un seul prix sur l'écran.
export function useBol() {
  const [b, set] = useState<BolDirect | null>(null);
  useEffect(() => { const on = (e: Event) => { const d = (e as CustomEvent<BolDirect>).detail; if (d?.prix > 0) set({ prix: d.prix, nom: d.nom }); }; addEventListener("qa-bol", on); return () => removeEventListener("qa-bol", on); }, []);
  return b;
}
const DATE = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }), EUR = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" });
const eur = (n: number) => EUR.format(n), jour = () => new Date().toISOString().slice(0, 10), le = (d: string) => DATE.format(new Date(d)).replace(/^1 /, "1er ");
type Juge = Base & { actuel: Actuel };
// titre : « Notre avis » (texte de la page, adapté sur la variante France) ; icones : par ton ; fausse : le paragraphe « Fausse promo ? ».
export function Avis({ juge, suite, titre, icones, fausse }: { juge: Juge; suite: string; titre: ReactNode; icones: Partial<Record<string, ReactNode>>; fausse?: ReactNode }) {
  const bol = useBol(), v = useMemo(() => { const a = avecBol(juge.actuel, bol, jour()); return sansSuivi(rejuger(juge, bol), juge.mag, a, le(a.date)); }, [juge, bol]);
  return (<div className={`pp-call ${v.tone}`}>
    {icones[v.tone]}{titre}<strong>{v.label}</strong><p>{fine(phrase(v, suite))}</p>
    {v.fakePromo && fausse}
    {/* Le verdict est la 1re source de clics morts des fiches (déc. 2026) : ce lien, étendu à tout le bloc en CSS (.pp-vers::after), mène à l'évolution du prix. */}
    <a className="pp-vers" href="#prix">Voir l’évolution du prix ↓</a>
  </div>);
}
// bas, haut : plus bas et plus haut de l'historique du magasin de la fiche, avec leur date. Le prix actuel qui en sort devient la borne, avec son magasin
// (ici : sa date et son magasin, formatés à la publication pour le prix actuel de départ).
export function Jauge({ actuel: a0, ici, bas, haut }: { actuel: Actuel; ici: string; bas: { p: number; l: string }; haut: { p: number; l: string } }) {
  const bol = useBol(), a = useMemo(() => avecBol(a0, bol, jour()), [a0, bol]);
  const lo = Math.min(bas.p, a.p), hi = Math.max(haut.p, a.p), l = a === a0 ? ici : `${le(a.date)}, chez ${a.name}`;
  const gBas = a.p < bas.p ? { p: a.p, l } : bas, gHaut = a.p > haut.p ? { p: a.p, l } : haut;
  if (hi <= lo) return null;
  return (<a className="pp-gauge" href="#prix" aria-label={`Prix actuel ${eur(a.p)}, entre ${eur(lo)} et ${eur(hi)} : voir l’évolution du prix`}>
    <div className="bar"><i style={{ left: `clamp(9px, ${Math.min(100, Math.max(0, ((a.p - lo) / (hi - lo)) * 100))}%, calc(100% - 9px))` }} /></div>
    <span>Plus bas <b>{eur(gBas.p)}</b><small>{gBas.l}</small></span><span className="pp-gv" aria-hidden="true">Évolution du prix ↓</span><span>Plus haut <b>{eur(gHaut.p)}</b><small>{gHaut.l}</small></span></a>);
}
// Phrase d'introduction de l'évolution du prix (children : la phrase de la publication). Quand le prix bol en direct devient le prix actuel,
// elle le cite à son tour, comme la jauge et l'en-tête du graphique ; suite : la fourchette des prix relevés chez le magasin de la fiche.
export function LeadVif({ actuel, nom, suite, children }: { actuel: Actuel; nom: string; suite: string; children: ReactNode }) {
  const bol = useBol(), a = useMemo(() => avecBol(actuel, bol, jour()), [actuel, bol]);
  return a === actuel ? <>{children}</> : <>{nom} coûte {eur(a.p)} chez {a.name} au {le(a.date)}. {suite}</>;
}
