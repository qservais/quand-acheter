"use client";
import { useRef, useState, type CSSProperties } from "react";
import { choisirT, comprisT, lireEnvieT } from "@/lib/besoin-tout";
import type { ItemA, RayonA } from "@/lib/assistant";
import "./besoin.css";
import "./assistant.css";
// Assistant d'achat : le visiteur écrit ce qu'il cherche, on devine le rayon, on dit si c'est le moment et on propose trois modèles.
// Sans IA : tout est calculé dans le navigateur à partir de nos fichiers publiés (prix relevés, verdicts, meilleurs mois). Aucun prix inventé.
type Idx = { s: string; n: string; nom: string[]; mots: string[]; marques: string[] }[];
type IA = { compris: string; choix: { s: string; titre: string; pourquoi: string }[] };
type Rep = { r: RayonA; autres: { s: string; n: string }[]; q: string; ia?: IA | null };
type Msg = { moi: string } | { rep: Rep } | { rien: string; idees: { s: string; n: string }[] };
const eur = (x: number) => x.toLocaleString("fr-BE", { style: "currency", currency: "EUR", minimumFractionDigits: x % 1 ? 2 : 0 });
const sans = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const proche = (a: string, b: string) => a === b || a.length >= 5 && b.length >= 5 && a.slice(0, 5) === b.slice(0, 5) || a.length >= 4 && b.length >= 4 && a + "s" === b || b + "s" === a;
let idx: Promise<Idx> | null = null;
const rayons = new Map<string, Promise<RayonA | null>>();
const charger = (s: string) => { let p = rayons.get(s); if (!p) rayons.set(s, p = fetch(`/api/assistant-rayon/${s}.json`).then((r) => r.json())); return p; };

// Le rayon de la phrase : son nom compte le plus, puis ses marques, puis les mots fréquents de ses produits.
function deviner(q: string, l: Idx) {
  const ws = sans(q).split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
  return l.map((r) => ({ r, n: ws.reduce((s, w) => s + (r.nom.some((x) => proche(w, x)) ? 6 : 0) + (r.marques.includes(w) ? 2 : 0) + (r.mots.some((x) => proche(w, x)) ? 1 : 0), 0) }))
    .filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
}
const EXEMPLES = ["Une télé OLED de 55 pouces, moins de 1000 €", "Un aspirateur robot pour les poils de chat", "Une console pour Noël", "Un airfryer pas cher", "Un casque à réduction de bruit"];
const SUITES = ["Moins cher", "Haut de gamme", "La meilleure affaire"];
const SENS: Record<string, string> = { "Moins cher": "le moins cher", "Haut de gamme": "haut de gamme", "La meilleure affaire": "en promo" };

// Même carte que le reste du site : toute la carte mène à la fiche (historique des prix) ; le lien marchand est à part, sous la carte.
function Carte({ titre, it, k, pourquoi }: { titre: string; it: ItemA; k: number; pourquoi: string }) {
  const ecart = it.d < -30 ? `${Math.round(-it.d / 10)} % sous son prix le plus haut` : null;
  return (<li className="as-c" style={{ "--k": k } as CSSProperties}>
    <small>{titre}</small>
    <p className="as-why">{pourquoi}.</p>
    <a href={`/produit/${it.s}/`} className="product">
      <span className="shot">{it.i && <img src={it.i} alt="" width={300} height={300} loading="lazy" decoding="async" />}{it.bas && <span className="tag good">Prix le plus bas</span>}</span>
      <span className="line1"><span className="nm">{it.n}</span><b>{eur(it.p)}</b></span>
      <span className="via">chez {it.m}{ecart ? ` · ${ecart}` : ""}</span>
    </a>
    <a className="as-go" href={it.u} target="_blank" rel="sponsored nofollow noopener">Voir chez {it.m} ↗</a>
  </li>);
}

function Reponse({ rep, choisir }: { rep: Rep; choisir: (s: string) => void }) {
  const { r, q, ia } = rep, e = lireEnvieT(q, r.faces, r.marques), x0 = choisirT(r.items, e, r.faces), vu = comprisT(e, r.faces, x0.lus);
  // Choix de Claude quand il a répondu (modèles pris dans nos candidats, prix de nos relevés) ; sinon le calcul sans IA.
  const parS = new Map(r.items.map((i) => [i.s, i])), viaIa = ia?.choix.flatMap((c) => { const it = parS.get(c.s); return it ? [{ titre: c.titre, it, pourquoi: c.pourquoi }] : []; }) ?? [];
  const x = viaIa.length ? { ...x0, choix: viaIa } : x0;
  return (<div className="as-b">
    <p>Vous cherchez dans le rayon <a href={`/meilleur-moment-pour-acheter/${r.s}/`}><b>{r.n}</b></a>.{rep.autres.length > 0 && <> Ou plutôt : {rep.autres.map((a) => <button key={a.s} type="button" className="as-l" onClick={() => choisir(a.s)}>{a.n}</button>)} ?</>}</p>
    <p className={r.mois?.bon ? "as-ok" : "as-att"}><b>{r.mois ? r.mois.texte : "Pas de saison marquée pour ce rayon"}.</b> {r.why}</p>
    <p>Aujourd’hui, {r.bas} des {r.total} modèles en stock chez nos partenaires sont à leur prix le plus bas relevé.</p>
    {ia?.compris && viaIa.length > 0 ? <p className="bs-vu">Compris : <em>{ia.compris}</em></p> : vu.length > 0 && <p className="bs-vu">Compris : {vu.map((v) => <em key={v}>{v}</em>)}{x.assoupli.length > 0 && <span> Rien ne coche tout : on a laissé de côté {x.assoupli.join(", ")}.</span>}</p>}
    {x.choix.length ? <ol className="as-r">{x.choix.map((c, j) => <Carte key={c.it.s} titre={c.titre} it={c.it as ItemA} k={j} pourquoi={c.pourquoi} />)}</ol> : <p>Aucun modèle en stock chez nos partenaires pour l’instant.</p>}
  </div>);
}

// Claude Haiku (functions/api/assistant-ia.js) : choisit parmi nos candidats et dit pourquoi. 9 s au plus ; sinon, calcul sans IA.
let iaFermee = false;
async function demanderIa(r: RayonA, q: string): Promise<IA | null> {
  if (iaFermee) return null;
  const cands = choisirT(r.items, lireEnvieT(q, r.faces, r.marques), r.faces).cands.map(({ s, n, p, m, bas, d }) => ({ s, n, p, m, bas, d }));
  if (cands.length < 2) return null;
  try {
    const res = await fetch("/api/assistant-ia", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q, rayon: r.n, candidats: cands }), signal: AbortSignal.timeout(9000) });
    if (res.status === 503) iaFermee = true;
    return res.ok ? await res.json() as IA : null;
  } catch { return null; }
}

export default function Assistant() {
  const [t, setT] = useState(""), [msgs, setMsgs] = useState<Msg[]>([]), [cur, setCur] = useState<{ s: string; q: string } | null>(null), [occupe, setOccupe] = useState(false);
  const fin = useRef<HTMLDivElement>(null);
  const montrer = async (s: string, q: string, autres: { s: string; n: string }[]) => {
    const r = await charger(s);
    if (!r) return setMsgs((m) => [...m, { rien: "Ce rayon n’a pas assez de modèles en stock chez nos partenaires.", idees: autres }]);
    const ia = q ? await demanderIa(r, q) : null;
    setCur({ s, q }); setMsgs((m) => [...m, { rep: { r, autres, q, ia } }]);
  };
  const envoyer = async (q: string) => {
    q = q.trim(); if (!q || occupe) return;
    setT(""); setOccupe(true); setMsgs((m) => [...m, { moi: q }]);
    const pause = new Promise((r) => setTimeout(r, 650 + Math.random() * 450));
    try {
      const l: Idx = await (idx ??= fetch("/api/assistant.json").then((r) => r.json())); await pause;
      // Les boutons de suite précisent toujours la recherche en cours, jamais un autre rayon.
      const suite = cur ? SENS[q] : undefined;
      if (suite && cur) { await montrer(cur.s, `${cur.q} ${suite}`, []); setOccupe(false); requestAnimationFrame(() => fin.current?.scrollIntoView({ behavior: "smooth", block: "end" })); return; }
      const g = deviner(q, l), top = g[0];
      // Une nouvelle sorte de produit (son nom est dans la phrase) : on change de rayon ; sinon la phrase précise la recherche en cours.
      if (top && (!cur || top.r.s !== cur.s && top.n >= 6)) await montrer(top.r.s, q, g.slice(1, 3).filter((x) => x.n >= 6 && x.n >= top.n / 2).map((x) => ({ s: x.r.s, n: x.r.n })));
      else if (cur) await montrer(cur.s, `${cur.q} ${q}`, []);
      else setMsgs((m) => [...m, { rien: "Je n’ai pas reconnu le type de produit. Essayez avec son nom (télé, aspirateur, casque…) ou choisissez un rayon :", idees: l.slice(0, 8).map((r: Idx[number]) => ({ s: r.s, n: r.n })) }]);
    } catch { setMsgs((m) => [...m, { rien: "Impossible de charger nos données pour l’instant. Réessayez dans un instant.", idees: [] }]); }
    setOccupe(false); requestAnimationFrame(() => fin.current?.scrollIntoView({ behavior: "smooth", block: "end" }));
  };
  const choisir = async (s: string) => { setOccupe(true); await new Promise((r) => setTimeout(r, 500)); await montrer(s, "", []); setOccupe(false); };
  return (<section className="bs as" aria-label="Assistant d’achat">
    <div className="as-fil" aria-live="polite">
      {msgs.length === 0 && <div className="as-b"><p>Bonjour ! Dites-moi ce que vous cherchez, votre budget et à quoi il servira. Je vous dis si c’est le bon moment d’acheter et je vous propose trois modèles, d’après nos relevés de prix.</p></div>}
      {msgs.map((m, k) => "moi" in m ? <p key={k} className="as-moi">{m.moi}</p> : "rep" in m ? <Reponse key={k} rep={m.rep} choisir={choisir} />
        : <div key={k} className="as-b"><p>{m.rien}</p>{m.idees.length > 0 && <div className="bs-ex">{m.idees.map((i) => <button key={i.s} type="button" onClick={() => choisir(i.s)}>{i.n}</button>)}</div>}</div>)}
      {occupe && <p className="as-b as-dots" role="status" aria-label="Je regarde nos relevés de prix"><i /><i /><i /><span>Je regarde nos relevés de prix…</span></p>}
      <div ref={fin} />
    </div>
    <div className="bs-ex">{cur && <button type="button" className="as-new" onClick={() => { setMsgs([]); setCur(null); }}>↺ Nouvelle recherche</button>}{(cur ? SUITES : EXEMPLES).map((x) => <button key={x} type="button" onClick={() => envoyer(x)}>{x}</button>)}</div>
    <form className="bs-f" onSubmit={(ev) => { ev.preventDefault(); envoyer(t); }}>
      <input type="text" aria-label="Votre question" value={t} onChange={(ev) => setT(ev.target.value)} placeholder={cur ? "Précisez : budget, marque, taille…" : "Ex. : télé 55 pouces, moins de 800 €"} autoComplete="off" enterKeyHint="send" maxLength={200} />
      <button type="submit" className="btn" disabled={occupe}>Envoyer</button>
    </form>
    <p className="as-n">Les prix viennent de nos relevés ; le choix des modèles est expliqué par une intelligence artificielle. Les liens « Voir chez » sont des liens partenaires : nous pouvons toucher une commission, sans surcoût pour vous.</p>
  </section>);
}
