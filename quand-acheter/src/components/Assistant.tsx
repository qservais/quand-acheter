"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { choisirT, comprisT, lireEnvieT } from "@/lib/besoin-tout";
import type { ItemA, RayonA } from "@/lib/assistant";
import { deviner, question, type Faits, type Rayon } from "@/lib/deviner";
import "./besoin.css";
import "./assistant.css";
// Assistant d'achat v2 (docs/superpowers/specs/2026-12-11-assistant-achat-v2-design.md).
// D'abord Claude (functions/api/assistant-ia.js) : il comprend la phrase, choisit le rayon, pose au besoin UNE question, répond aux
// questions générales d'après nos guides, puis choisit trois modèles parmi nos relevés. Prix, magasins et liens viennent de nos fichiers.
// Sans IA (pas de clé, quota, erreur ou plus de 14 s) : le calcul dans le navigateur à partir de nos fichiers publiés.
type Idx = Rayon[];
type Pick = { s: string; n: string; i: string; p: number; m: string; u: string; bas: boolean; d: number; titre: string; pourquoi: string };
type Fiche = Record<string, unknown> & { precision?: unknown };
type ResIA = { etat: "ok" | "precision" | "reponse" | "hors_sujet"; fiche: Fiche; compris: string; reponse: string | null; guide: { s: string; t: string } | null;
  precision?: { question: string; reponses: string[] }; rayon?: { s: string; n: string; mois: RayonA["mois"]; why: string; bas: number; total: number }; choix: Pick[]; assoupli?: string[] };
type Rep = { r: RayonA; autres: { s: string; n: string }[]; q: string };
type Msg = { moi: string } | { rep: Rep } | { ia: ResIA; dernier: boolean } | { rien: string; idees: { s: string; n: string }[]; lien?: { href: string; t: string } };
const eur = (x: number) => x.toLocaleString("fr-BE", { style: "currency", currency: "EUR", minimumFractionDigits: x % 1 ? 2 : 0 });
let idx: Promise<Idx> | null = null, faits: Promise<Faits | null> | null = null;
const rayons = new Map<string, Promise<RayonA | null>>();
const charger = (s: string) => { let p = rayons.get(s); if (!p) rayons.set(s, p = fetch(`/api/assistant-rayon/${s}.json`).then((r) => r.json())); return p; };

// Secours sans IA : le rayon dont le nom (ou un mot courant : télé, tv, gsm…) est dans la phrase, voir src/lib/deviner.ts.
const EXEMPLES = ["Une télé OLED de 55 pouces, moins de 1000 €", "Une batterie pour iPhone", "Quand commencent les soldes ?", "Un aspirateur robot pour les poils de chat", "Un casque à réduction de bruit"];
const SUITES = ["Moins cher", "Haut de gamme", "La meilleure affaire"];
const SENS: Record<string, string> = { "Moins cher": "le moins cher", "Haut de gamme": "haut de gamme", "La meilleure affaire": "en promo" };
const LAISSE: Record<string, string> = { mots: "certains mots", marques: "la marque", budget: "le budget" };

// Carte au style du site : image carrée sur fond sable, nom sur deux lignes, prix ; toute la carte mène à la fiche (historique),
// le bouton noir « Voir chez … » mène au magasin partenaire (data-z="assistant" : clics comptés dans le pilote).
function Carte({ c, k }: { c: Pick; k: number }) {
  const ecart = c.d < -30 ? Math.round(-c.d / 10) : 0;
  return (<li className="as-c" style={{ "--k": k } as CSSProperties}>
    <a href={`/produit/${c.s}/`} className="as-k">
      <span className="as-img">{c.i && <img src={c.i} alt="" width={300} height={300} loading="lazy" decoding="async" />}{c.bas && <span className="tag good">Prix le plus bas</span>}</span>
      <small className="as-t">{c.titre}</small>
      <span className="as-nm">{c.n}</span>
      <span className="as-px"><b>{eur(c.p)}</b>{ecart > 0 && <em>−{ecart} %</em>}</span>
      {c.pourquoi && <span className="as-why">{c.pourquoi.replace(/[\s.]*$/, ".")}</span>}
    </a>
    <a className="as-go" href={c.u} target="_blank" rel="sponsored nofollow noopener" data-m={c.m} data-z="assistant">Voir chez {c.m} ↗</a>
  </li>);
}

// Réponse de Claude : question de précision, réponse générale avec son guide, puis trois modèles.
function ReponseIA({ x, dernier, repondre }: { x: ResIA; dernier: boolean; repondre: (r: string) => void }) {
  if (x.etat === "precision" && x.precision) return (<div className="as-b">
    <p className="as-q">{x.compris}</p>
    <p className="as-ques">{x.precision.question}</p>
    {dernier && <div className="bs-ex as-pr">{x.precision.reponses.map((r) => <button key={r} type="button" onClick={() => repondre(r)}>{r}</button>)}</div>}
  </div>);
  const r = x.rayon;
  return (<div className="as-b">
    {x.reponse && <p>{x.reponse}</p>}
    {x.guide && <p><a className="as-gd" href={`/guides/${x.guide.s}/`}>Lire le guide : {x.guide.t} →</a></p>}
    {!x.reponse && x.compris && <p className="as-q">{x.compris}</p>}
    {r && <p className={`as-v ${r.mois?.bon ? "ok" : "att"}`}><span>{r.mois ? r.mois.texte : "Pas de saison marquée pour ce rayon"}</span></p>}
    {r?.why && <p className="as-q">{r.why}</p>}
    {r?.mois && !r.mois.bon && x.choix.length > 0 && <p className="as-q">Besoin maintenant ? Voici nos meilleurs choix aujourd’hui.</p>}
    {!x.reponse && (x.assoupli?.length ?? 0) > 0 && <p className="as-q">Rien ne coche tout : on a laissé de côté {x.assoupli!.map((a) => LAISSE[a] ?? a).join(", ")}.</p>}
    {x.choix.length > 0 ? <ol className="as-r">{x.choix.map((c, j) => <Carte key={c.s} c={c} k={j} />)}</ol> : r && <p>Aucun modèle ne correspond chez nos partenaires pour l’instant.</p>}
    {r && <p><a className="as-gd" href={`/meilleur-moment-pour-acheter/${r.s}/`}>Voir les {r.total} modèles du rayon {r.n} →</a></p>}
  </div>);
}

// Secours sans IA : le calcul dans le navigateur.
function Reponse({ rep, choisir }: { rep: Rep; choisir: (s: string) => void }) {
  const { r, q } = rep, e = lireEnvieT(q, r.faces, r.marques), x = choisirT(r.items, e, r.faces), vu = comprisT(e, r.faces, x.lus);
  return (<div className="as-b">
    {vu.length > 0 && <p className="as-q">{vu.join(" · ")}</p>}
    <p className={`as-v ${r.mois?.bon ? "ok" : "att"}`}><span>{r.mois ? r.mois.texte : "Pas de saison marquée pour ce rayon"}</span></p>
    <p className="as-q">{r.why}</p>
    {x.assoupli.length > 0 && <p className="as-q">Rien ne coche tout : on a laissé de côté {x.assoupli.join(", ")}.</p>}
    {x.choix.length ? <ol className="as-r">{x.choix.map((c, j) => { const it = c.it as ItemA; return <Carte key={it.s} k={j} c={{ s: it.s, n: it.n, i: it.i, p: it.p, m: it.m, u: it.u, bas: it.bas, d: it.d, titre: c.titre, pourquoi: c.pourquoi }} />; })}</ol> : <p>Aucun modèle en stock chez nos partenaires pour l’instant.</p>}
    <p><a className="as-gd" href={`/meilleur-moment-pour-acheter/${r.s}/`}>Voir tout le rayon {r.n} →</a>{rep.autres.length > 0 && <> · Autre rayon : {rep.autres.map((a) => <button key={a.s} type="button" className="as-l" onClick={() => choisir(a.s)}>{a.n}</button>)}</>}</p>
  </div>);
}

let iaFermee = false;
async function demanderIa(corps: { q: string; fiche: Fiche | null; reponse?: string }): Promise<ResIA | null> {
  if (iaFermee) return null;
  try {
    const res = await fetch("/api/assistant-ia", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps), signal: AbortSignal.timeout(14000) });
    // 503 (pas de clé) ou 429 (plafond atteint) : on ne rappelle plus le serveur pendant la visite, le calcul local prend le relais.
    if (res.status === 503 || res.status === 429) iaFermee = true;
    return res.ok ? await res.json() as ResIA : null;
  } catch { return null; }
}

// auto : place le curseur dans le champ au montage (seulement dans la fenêtre, pas sur la page /assistant).
export default function Assistant({ auto = false }: { auto?: boolean }) {
  const [t, setT] = useState(""), [msgs, setMsgs] = useState<Msg[]>([]), [cur, setCur] = useState<{ s: string; q: string } | null>(null), [occupe, setOccupe] = useState(false);
  const [fiche, setFiche] = useState<Fiche | null>(null), [base, setBase] = useState("");
  const fin = useRef<HTMLDivElement>(null), champ = useRef<HTMLInputElement>(null);
  // Après le rendu de la réponse (effet, donc DOM à jour), on amène à l'écran son DÉBUT : ses trois modèles dépassent la hauteur de l'écran sur mobile.
  const [vise, setVise] = useState(0), bas = () => setVise((v) => v + 1);
  useEffect(() => { if (vise) fin.current?.previousElementSibling?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [vise]);
  const montrer = async (s: string, q: string, autres: { s: string; n: string }[]) => {
    const r = await charger(s);
    if (!r) return setMsgs((m) => [...m, { rien: "Ce rayon n’a pas assez de modèles en stock chez nos partenaires.", idees: autres }]);
    setCur({ s, q }); setMsgs((m) => [...m, { rep: { r, autres, q } }]);
  };
  const ajouterIa = (x: ResIA, q: string) => {
    setFiche(x.fiche); if (x.etat === "precision") setBase(q);
    if (x.rayon) setCur({ s: x.rayon.s, q });
    setMsgs((m) => [...m.map((y) => "ia" in y ? { ...y, dernier: false } : y), { ia: x, dernier: true }]);
  };
  const envoyer = async (q: string, reponse?: string) => {
    q = q.trim(); if (!q || occupe) return;
    setT(""); setOccupe(true); setMsgs((m) => [...m, { moi: reponse ?? q }]);
    const pause = new Promise((r) => setTimeout(r, 650 + Math.random() * 450));
    try {
      const x = await demanderIa(reponse ? { q: base || q, fiche, reponse } : { q, fiche });
      if (x) { await pause; ajouterIa(x, reponse ? base || q : q); setOccupe(false); bas(); return; }
      // Secours sans IA.
      const l: Idx = await (idx ??= fetch("/api/assistant.json").then((r) => r.json()));
      const g = deviner(reponse ? `${base} ${reponse}` : q, l), top = g[0];
      const sq = top ? null : question(q, await (faits ??= fetch("/api/assistant-guides.json").then((r) => r.json()).then((j) => j.faits ?? null).catch(() => null)));
      await pause;
      const suite = cur ? SENS[q] : undefined;
      if (suite && cur) await montrer(cur.s, `${cur.q} ${suite}`, []);
      else if (sq) setMsgs((m) => [...m, { rien: sq.texte, idees: [], lien: sq.lien }]);
      else {
        if (top && (!cur || top.r.s !== cur.s)) await montrer(top.r.s, q, g.slice(1, 3).filter((y) => y.n >= top.n / 2).map((y) => ({ s: y.r.s, n: y.r.n })));
        else if (cur) await montrer(cur.s, `${cur.q} ${q}`, []);
        else setMsgs((m) => [...m, { rien: "Je n’ai pas reconnu le type de produit. Essayez avec son nom (télé, aspirateur, casque…) ou choisissez un rayon :", idees: l.slice(0, 8).map((r: Idx[number]) => ({ s: r.s, n: r.n })) }]);
      }
    } catch { setMsgs((m) => [...m, { rien: "Impossible de charger nos données pour l’instant. Réessayez dans un instant.", idees: [] }]); }
    setOccupe(false); bas();
  };
  const choisir = async (s: string) => { setOccupe(true); await new Promise((r) => setTimeout(r, 500)); await montrer(s, "", []); setOccupe(false); };
  const repondre = (r: string) => envoyer(r, r);
  return (<section className="bs as" aria-label="Assistant d’achat">
    <div className="as-fil" aria-live="polite">
      {msgs.length === 0 && <div className="as-b"><p>Bonjour ! Dites-moi ce que vous cherchez, votre budget et à quoi il servira, ou posez votre question. Je vous dis si c’est le bon moment d’acheter et je vous propose trois modèles, d’après nos relevés de prix.</p></div>}
      {msgs.map((m, k) => "moi" in m ? <p key={k} className="as-moi">{m.moi}</p> : "ia" in m ? <ReponseIA key={k} x={m.ia} dernier={m.dernier} repondre={repondre} /> : "rep" in m ? <Reponse key={k} rep={m.rep} choisir={choisir} />
        : <div key={k} className="as-b"><p>{m.rien}</p>{m.lien && <p><a className="as-gd" href={m.lien.href}>{m.lien.t} →</a></p>}{m.idees.length > 0 && <div className="bs-ex">{m.idees.map((i) => <button key={i.s} type="button" onClick={() => choisir(i.s)}>{i.n}</button>)}</div>}</div>)}
      {occupe && <p className="as-b as-dots" role="status" aria-label="Je regarde nos relevés de prix"><i /><i /><i /><span>Je regarde nos relevés de prix…</span></p>}
      <div ref={fin} />
    </div>
    <div className="as-pied">
    <div className="bs-ex">{cur && <button type="button" className="as-new" onClick={() => { setMsgs([]); setCur(null); setFiche(null); setBase(""); champ.current?.focus(); }}>↺ Nouvelle recherche</button>}{(cur ? SUITES : EXEMPLES).map((x) => <button key={x} type="button" onClick={() => envoyer(x)}>{x}</button>)}</div>
    <form className="bs-f" onSubmit={(ev) => { ev.preventDefault(); envoyer(t); }}>
      <input ref={champ} autoFocus={auto} type="text" aria-label="Votre question" value={t} onChange={(ev) => setT(ev.target.value)} placeholder={cur ? "Précisez : budget, marque, taille…" : "Ex. : télé 55 pouces, moins de 800 €"} autoComplete="off" enterKeyHint="send" maxLength={200} />
      <button type="submit" className="btn" disabled={occupe}>Envoyer</button>
    </form>
    </div>
    <p className="as-n">Les prix viennent de nos relevés ; le choix des modèles est expliqué par une intelligence artificielle. Les liens « Voir chez » sont des liens partenaires : nous pouvons toucher une commission, sans surcoût pour vous.</p>
  </section>);
}
