"use client";
import { useEffect, useRef, useState } from "react";
import { SHOPS, parseLink } from "../../config/links.mjs";
import { index, type Item } from "./Search";
import { query, search, words } from "@/lib/search";
type St = { s: string; r?: string; slug?: string };
type Msg = { tone: "good" | "wait" | "bad"; t: string; p?: string; items?: Item[]; url?: string; mail?: boolean };
const REFUS: Record<string, string> = { rayon: "Ce type de produit n’est pas encore suivi.", prix: "Le prix n’est pas lisible sur cette page.", fiche: "Cette page n’est pas une fiche produit lisible.", robots: "Ce magasin ne permet pas la lecture de cette page." };
const NAMES = SHOPS.map((s) => s.name).join(", ").replace(/, ([^,]*)$/, " ou $1");
export default function Ask({ mail }: { mail: string }) {
  const [v, setV] = useState(""), [busy, setBusy] = useState(false), [m, setM] = useState<Msg | null>(null), [ready, setReady] = useState(false), trap = useRef<HTMLInputElement>(null);
  useEffect(() => { setReady(true); const u = new URLSearchParams(location.search).get("u"); if (u) { setV(u.slice(0, 600)); history.replaceState(null, "", location.pathname); } }, []);
  // Le même produit, déjà suivi sous un autre lien ?
  const like = async (t: string) => { const w = t.split(" ").filter((x) => x.length > 1 && !/^\d{6,}$/.test(x)).slice(0, 9).join(" "); if (query(w).length < 2) return []; const db = await index(), all = new Map(db.items.map((i) => [i.slug, words(`${i.name} ${i.cat}`)]));
    for (let q = w.split(" "); q.length > 1; q = q.slice(0, -1)) { const r = search(q.join(" "), db.items, (i) => all.get(i.slug)!, (i) => i.stock ? 3 : 0); if (r.exact && r.list.length) return r.list.slice(0, 4); } return []; };
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy || !v.trim()) return; setBusy(true); setM(null);
    try {
      const p = parseLink(v);
      if (!p.ok) {
        const items = p.words ? await like(p.words).catch(() => []) : [];
        if (p.why === "lien") setM({ tone: "bad", t: "Ce lien n’est pas valide.", p: "Copiez l’adresse complète de la page du produit." });
        else setM({ tone: items.length ? "wait" : "bad", t: p.why === "magasin" ? "Ce magasin n’est pas relevé." : "Ce n’est pas une fiche produit.", p: items.length ? "Produits proches, déjà suivis :" : `Essayez le lien du même produit chez ${NAMES}.`, items });
        return;
      }
      const st = await fetch("/api/demandes.json").then((r) => r.json() as Promise<Record<string, St>>).catch(() => ({} as Record<string, St>)), x = st[p.id];
      if (x?.s === "suivi" && x.slug) { setM({ tone: "good", t: "Ce produit est déjà suivi.", url: `/produit/${x.slug}/` }); return; }
      if (x?.s === "refus") { setM({ tone: "bad", t: REFUS[x.r ?? ""] ?? "Cette page n’a pas pu être analysée." }); return; }
      const r = await fetch("/api/demande", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: p.url, site: trap.current?.value ?? "" }) }), b = await r.json().catch(() => ({})) as { etat?: string };
      if (r.status === 202) { setM({ tone: "good", t: "Demande reçue.", p: "Le prix est analysé au prochain relevé, en général demain matin. Revenez coller ce lien pour voir le résultat." }); setV(""); }
      else if (b.etat === "deja") setM({ tone: "good", t: "Déjà demandé.", p: "L’analyse a lieu au prochain relevé." });
      else if (b.etat === "trop") setM({ tone: "wait", t: "Limite atteinte pour aujourd’hui.", p: "Cinq demandes par jour. Réessayez demain." });
      else if (b.etat === "plein") setM({ tone: "wait", t: "La file est pleine.", p: "Réessayez demain." });
      else setM({ tone: "wait", t: "Les demandes ne sont pas ouvertes pour le moment.", mail: true, url: p.url });
    } catch { setM({ tone: "bad", t: "La connexion a échoué.", p: "Réessayez dans un instant." }); }
    finally { setBusy(false); }
  };
  return (<div className="ask"><form onSubmit={go} className="ask-f" noValidate><label htmlFor="lien">Lien du produit</label>
    <div><input id="lien" type="url" inputMode="url" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={600} placeholder="https://www.coolblue.be/fr/produit/…" value={v} onChange={(e) => setV(e.target.value)} aria-describedby="ask-h" disabled={!ready} /><button className="btn" disabled={busy || !ready || !v.trim()}>{busy ? "Analyse…" : "Analyser"}</button></div>
    <p id="ask-h" className="muted">{NAMES}. Aucun compte, aucun e-mail.</p>
    <span className="sr" aria-hidden="true"><label>Ne pas remplir<input ref={trap} name="site" tabIndex={-1} autoComplete="off" /></label></span></form>
    <div aria-live="polite">{m && <div className={`ask-m ${m.tone}`}><b>{m.t}</b>{m.p && <p>{m.p}</p>}{m.mail && m.url && <p><a href={`mailto:${mail}?subject=${encodeURIComponent("Produit à suivre")}&body=${encodeURIComponent(m.url)}`}>L’envoyer par e-mail</a></p>}{!m.mail && m.url && <p><a className="btn" href={m.url}>Voir son prix</a></p>}{m.items && m.items.length > 0 && <div className="vers">{m.items.map((i) => <a key={i.slug} href={`/produit/${i.slug}/`}><span>{i.name}</span><b>{i.stock ? i.price : "Indisponible"}</b></a>)}</div>}</div>}</div></div>);
}
