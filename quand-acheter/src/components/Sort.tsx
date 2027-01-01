"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Name from "./Name";
import Select, { type Opt } from "./Select";
import { rangs } from "@/lib/tri";
import { modale } from "@/lib/feuille-modale";
// Nombre de fiches montrées d'abord, puis à chaque « Voir plus ».
const PAS = 24;
const TRI: Opt[] = [{ v: "", l: "Conseillés" }, { v: "prix", l: "Prix croissant" }, { v: "cher", l: "Prix décroissant" }, { v: "baisse", l: "Plus fortes baisses" }];
// Choix unique en pastilles, dans le panneau du téléphone.
function Pick({ name, label, value, options, onChange }: { name: string; label: string; value: string; options: Opt[]; onChange: (v: string) => void }) {
  return <fieldset className="fp-g"><legend>{label}</legend><div>{options.map((o) => <label key={o.v}><input type="radio" name={name} value={o.v} checked={value === o.v} onChange={() => onChange(o.v)} /><span>{o.l}</span></label>)}</div></fieldset>;
}
// Repères propres à un rayon (format, âge, besoin…) : chaque fiche porte les siens dans data-f.
export type Repere = { id: string; nom: string; opts: Opt[] };
// Un modèle au-delà des 240 de la page (/api/rayon-suite/<rayon>.json). stock 2 : en stock, prix à confirmer (lib/statut-prix).
export type Suite = [slug: string, nom: string, image: string, prix: number, marque: string, stock: 0 | 1 | 2, baisse: number, reperes: string, magasin: string, versions: number, plusBas: number, complet: string, type: string, puce: string];
const EUR = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" });
// Tri et filtres d'un rayon. Sans JavaScript, la liste complète reste dans son ordre d'origine.
// Les choix vivent dans l'adresse (?tri=prix&marque=Samsung&stock=1&max=300, plus un paramètre par repère) : un rayon filtré se partage,
// se recharge et se retrouve tel quel au retour arrière depuis une fiche. replaceState : pas d'entrée d'historique en plus.
// total : nombre de modèles du rayon quand la page n'en écrit qu'une partie (240 au plus) ; suite : le rayon dont les autres modèles
// arrivent dès qu'on trie, filtre ou arrive au bout de la liste, pour que les choix portent sur tout le rayon.
export default function Sort({ brands, id, tri: premier, reperes = [], total, suite }: { brands: string[]; id: string; tri?: string; reperes?: Repere[]; total?: number; suite?: string }) {
  const [rep, setRep] = useState<Record<string, string>>({}), tri = premier ? [{ v: "", l: premier }, ...TRI.slice(1)] : TRI;
  const [ready, setReady] = useState(false), [by, setBy] = useState(""), [brand, setBrand] = useState(""), [stock, setStock] = useState(false), [max, setMax] = useState(0), [n, setN] = useState(0), [prix, setPrix] = useState<number[]>([]), [montres, setMontres] = useState(0), [lim, setLim] = useState(PAS), [plus, setPlus] = useState<HTMLElement | null>(null);
  useEffect(() => { const q = new URLSearchParams(location.search), t = q.get("tri") ?? "", m = q.get("marque") ?? "", x = Number(q.get("max")) || 0, r: Record<string, string> = {};
    for (const p of reperes) { const v = q.get(p.id); if (v && p.opts.some((o) => o.v === v)) r[p.id] = v; }
    if (TRI.some((o) => o.v === t)) setBy(t); if (brands.includes(m)) setBrand(m); if (x > 0) setMax(x); setStock(q.get("stock") === "1"); setRep(r);
    setReady(true); setPlus(document.getElementById(`${id}-plus`)); const ps = [...document.querySelectorAll<HTMLElement>(`#${id} .product`)].map((e) => Number(e.dataset.p)); setPrix(ps.filter((x) => x > 0).sort((a, b) => a - b)); setMontres(ps.length); }, [id]);
  const [autres, setAutres] = useState<Suite[] | null>(null), [grille, setGrille] = useState<HTMLElement | null>(null), demande = useRef(false);
  const incomplet = !!suite && !!total && montres > 0 && total > montres && !autres, appel = incomplet && (!!by || !!brand || stock || !!max || Object.values(rep).some(Boolean) || lim + PAS * 2 >= montres);
  useEffect(() => { if (!appel || demande.current) return; demande.current = true; const el = document.getElementById(id), la = new Set([...(el?.querySelectorAll(".product") ?? [])].map((e) => e.getAttribute("href")));
    fetch(`/api/rayon-suite/${suite}.json`).then((r) => r.ok ? r.json() as Promise<Suite[]> : Promise.reject(r.status)).then((l) => { const x = l.filter((s) => !la.has(`/produit/${s[0]}/`)); setGrille(el); setAutres(x); setMontres((m) => m + x.length); setPrix((p) => [...p, ...x.map((s) => s[3]).filter((y) => y > 0)].sort((a, b) => a - b)); }).catch(() => { demande.current = false; }); }, [appel, suite, id, by, brand, stock, max, rep, lim]);
  useEffect(() => { setLim(PAS); }, [by, brand, stock, max, rep]);
  useEffect(() => { if (!ready) return;
    const u = new URL(location.href), pose = (k: string, v: string) => { if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); };
    pose("tri", by); pose("marque", brand); pose("stock", stock ? "1" : ""); pose("max", max ? String(max) : ""); for (const p of reperes) pose(p.id, rep[p.id] ?? "");
    const a = u.pathname + u.search + u.hash; if (a !== location.pathname + location.search + location.hash) history.replaceState(history.state, "", a);
  }, [ready, by, brand, stock, max, rep, reperes]);
  useEffect(() => { if (!ready) return;
    const els = [...document.querySelectorAll<HTMLElement>(`#${id} .product`)], keep: { e: HTMLElement; i: number }[] = [], vals: number[] = [];
    els.forEach((e, i) => { const p = Number(e.dataset.p), f = (e.dataset.f ?? "").split(" "), ok = (!brand || e.dataset.b === brand) && (!stock || e.dataset.s === "1") && (!max || p <= max) && Object.entries(rep).every(([k, v]) => !v || f.includes(`${k}:${v}`)), o = by === "prix" ? p : by === "cher" ? -p : by === "baisse" ? Number(e.dataset.d) : i; if (ok) keep.push({ e, i }); else e.hidden = true; vals.push(o); });
    // Rangs doublés : un espace publicitaire glissé dans la grille (EspacePub, data-n) se place juste après la n-ième carte montrée.
    const rg = rangs(vals); els.forEach((e, i) => { e.style.order = by ? String(2 * rg[i]) : ""; });
    keep.sort((a, b) => rg[a.i] - rg[b.i]).forEach(({ e }, i) => { e.hidden = i >= lim; });
    // Filtré sans tri : il garde sa place s'il suit encore n cartes montrées, sinon il passe après la liste.
    const filtre = !!(brand || stock || max || Object.values(rep).some(Boolean));
    document.querySelectorAll<HTMLElement>(`#${id}>.pub[data-n]`).forEach((e) => { const n = Number(e.dataset.n), k = keep[n - 1];
      e.style.order = by ? String(k ? 2 * rg[k.i] + 1 : 2 * els.length + 1) : filtre && keep.filter((x) => !x.e.hidden && x.e.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING).length < n ? "3" : ""; });
    // Filtre actif : le bloc du rayon (gabarit, besoin) passe après la liste, pour ne pas laisser croire qu'il ne reste que deux produits.
    document.getElementById(id)?.toggleAttribute("data-filtre", filtre);
    setN(keep.length); }, [ready, by, brand, stock, max, id, lim, rep, autres]);
  const pan = useRef<HTMLDivElement>(null);
  // Le panneau lui-même prend le focus à l'ouverture : pas d'anneau sur « Fermer ».
  useEffect(() => { const p = pan.current; if (!p) return; p.setAttribute("autofocus", ""); return modale(p); }, [ready]);
  // Avant hydratation : une réserve de la hauteur de la barre, pour que la grille ne saute pas sous le premier écran.
  if (!ready) return <div className="sort-attente" aria-hidden="true" />;
  // Paliers de budget répartis entre le moins cher et le plus cher de la liste (une page « entre 100 et 200 € » propose 110, 120, 140…, pas 0 à 200),
  // arrondis à un pas rond ; un palier qui ne garderait aucun produit, les garderait tous ou autant que le précédent n'est pas proposé.
  const bas = prix[0] ?? 0, haut = prix.at(-1) ?? 0, pas = [1, 5, 10, 50, 100, 500].findLast((x) => x <= (haut - bas) / 8) ?? 1, sous = (x: number) => prix.filter((p) => p <= x).length;
  const steps = haut > bas ? [0.1, 0.2, 0.35, 0.5, 0.75].map((x) => Math.round((bas + (haut - bas) * x) / pas) * pas).filter((x, i, a) => x > 0 && a.indexOf(x) === i && sous(x) > 0 && sous(x) < prix.length && (!i || sous(x) > sous(a[i - 1]))) : [];
  const marques: Opt[] = [{ v: "", l: "Toutes" }, ...brands.map((b) => ({ v: b, l: b }))], budgets: Opt[] = [{ v: "0", l: "Tous" }, ...steps.map((x) => ({ v: String(x), l: `Jusqu’à ${x.toLocaleString("fr-BE")} €` }))];
  const choisis = Object.values(rep).filter(Boolean).length, on = Number(!!by) + Number(!!brand) + Number(!!max) + Number(stock) + choisis, clear = () => { setBy(""); setBrand(""); setMax(0); setStock(false); setRep({}); };
  const opts = (r: Repere): Opt[] => [{ v: "", l: "Tous" }, ...r.opts], pose = (k: string) => (v: string) => setRep({ ...rep, [k]: v });
  // Tant que la suite du rayon n'est pas arrivée, les filtres ne portent que sur les fiches de la page : le compteur le dit.
  const filtre = on > Number(!!by), puces: [string, () => void][] = [...reperes.filter((r) => rep[r.id]).map((r): [string, () => void] => [r.opts.find((o) => o.v === rep[r.id])?.l ?? r.nom, () => pose(r.id)("")]), ...(brand ? [[brand, () => setBrand("")] as [string, () => void]] : []), ...(max ? [[`Jusqu’à ${max.toLocaleString("fr-BE")} €`, () => setMax(0)] as [string, () => void]] : []), ...(stock ? [["En stock", () => setStock(false)] as [string, () => void]] : [])];
  const count = on && filtre && total && total > montres ? `${n} sur les ${montres} premiers modèles` : !on && total && total > n ? `${n} sur ${total.toLocaleString("fr-BE")} modèles` : `${n} produit${n > 1 ? "s" : ""}`;
  return (<>
    <div className="sort" role="group" aria-label="Trier et filtrer">
      <Select label="Trier" value={by} onChange={setBy} options={tri} />
      {/* Deux repères au plus dans la barre ; les autres sont dans « Tous les filtres » (même panneau que sur téléphone). */}
      {reperes.slice(0, reperes.length > 3 ? 2 : 3).map((r) => <Select key={r.id} label={r.nom} value={rep[r.id] ?? ""} onChange={pose(r.id)} options={opts(r)} />)}
      {brands.length > 1 && <Select label="Marque" value={brand} onChange={setBrand} options={marques} />}
      <Select label="Budget" value={String(max)} onChange={(v) => setMax(Number(v))} options={budgets} />
      <label className="chk"><input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} /><span>En stock</span></label>
      {reperes.length > 3 && <button type="button" className="st-t" popoverTarget="filtres" aria-haspopup="dialog">Tous les filtres{on > 0 && <b><span className="sr">, choix actifs : </span>{on}</b>}</button>}
      <p role="status">{count}</p></div>
    <div className="fb"><button type="button" popoverTarget="filtres" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.5" /><circle cx="8" cy="17" r="2.5" /></svg>Trier et filtrer{on > 0 && <b><span className="sr">, choix actifs : </span>{on}</b>}</button><span>{count}</span></div>
    {puces.length > 0 && <div className="fa-x st-x" role="group" aria-label="Filtres actifs">{puces.map(([l, f]) => <button key={l} type="button" onClick={f}><span className="sr">Retirer le filtre </span>{l}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg></button>)}<button type="button" className="st-e" onClick={clear}>Tout effacer</button></div>}
    {on > 0 && n === 0 && <div className="fa-0"><p>Aucun produit avec ces filtres.</p><button type="button" className="btn" onClick={clear}>Effacer les filtres</button></div>}
    <div id="filtres" popover="auto" role="dialog" aria-label="Trier et filtrer" className="fp" ref={pan} tabIndex={-1}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.hidePopover(); }}><div className="fp-p">
      <div className="fp-top"><b>Trier et filtrer</b><button type="button" className="fp-x" popoverTarget="filtres" popoverTargetAction="hide" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
      <div className="fp-in">
        <Pick name="f-tri" label="Trier" value={by} onChange={setBy} options={tri} />
        {reperes.map((r) => <Pick key={r.id} name={`f-${r.id}`} label={r.nom} value={rep[r.id] ?? ""} onChange={pose(r.id)} options={opts(r)} />)}
        <label className="fp-s"><span>En stock seulement</span><input type="checkbox" role="switch" checked={stock} onChange={(e) => setStock(e.target.checked)} /></label>
        <Pick name="f-budget" label="Budget" value={String(max)} onChange={(v) => setMax(Number(v))} options={budgets} />
        {brands.length > 1 && <Pick name="f-marque" label="Marque" value={brand} onChange={setBrand} options={marques} />}
      </div>
      <div className="fp-end"><button type="button" className="fp-c" onClick={clear} disabled={!on}>Effacer</button><button type="button" className="btn" popoverTarget="filtres" popoverTargetAction="hide" aria-live="polite">{n ? n > 1 ? `Voir les ${count}` : `Voir ${count}` : "Aucun produit"}</button></div>
    </div></div>
    {grille && autres && createPortal(autres.map(([s, nom, img, p, m, st, d, f, mag, v, bas, complet, type, puce]) => <a key={s} href={`/produit/${s}/`} className="product" title={complet || undefined} hidden data-p={p} data-b={m} data-s={st ? 1 : 0} data-d={d} data-f={f}>
      <span className="shot">{img && <img src={img} alt="" loading="lazy" decoding="async" width={500} height={500} />}{!st && <span className="tag none">Indisponible</span>}{st === 2 && <span className="tag">Prix à confirmer</span>}{puce && <span className="elg-pu"><b>{puce}</b></span>}</span>
      <span className="line1"><Name type={type} name={nom} note={v > 1 ? `${v} versions` : undefined} /><b>{v > 1 && <small className="des">dès </small>}{EUR.format(p)}</b></span>
      <span className="pc-bas">{mag && <span className="pc-mag">{mag} · </span>}{bas > 0 ? <><span>Plus bas relevé</span> <b>{EUR.format(bas)}</b></> : <span>{bas ? "Au plus bas relevé" : "Prix stable"}</span>}</span></a>), grille)}
    {plus && n > lim && createPortal(<p className="all"><button type="button" className="btn" onClick={() => setLim(lim + PAS * 2)}>Voir plus <small>{Math.min(lim, n)} sur {n}</small></button></p>, plus)}</>);
}
