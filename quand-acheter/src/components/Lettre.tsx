"use client";
import { useEffect, useRef, useState } from "react";
import { inscrire } from "@/lib/encart";
type Msg = { tone: "good" | "wait" | "bad"; t: string; p?: string };
// Inscription à la lettre du jeudi : une adresse d'abord, puis les univers (tous par défaut, repliés sous « Tous les rayons »). La confirmation se fait par e-mail (Brevo). Une inscription retire l'encart (lib/encart).
export default function Lettre({ univers, ouverte }: { univers: { slug: string; nom: string }[]; ouverte: boolean }) {
  const [email, setEmail] = useState(""), [choix, setChoix] = useState<string[]>(() => univers.map((u) => u.slug)), [ouvert, setOuvert] = useState(false), [busy, setBusy] = useState(false), [m, setM] = useState<Msg | null>(null), trap = useRef<HTMLInputElement>(null);
  useEffect(() => { if (new URLSearchParams(location.search).get("confirme")) { try { inscrire(); } catch {} setM({ tone: "good", t: "Inscription confirmée.", p: "La prochaine lettre arrive jeudi matin." }); history.replaceState(null, "", location.pathname); } }, []);
  const tous = choix.length === univers.length;
  const basculer = (s: string) => setChoix((c) => c.includes(s) ? c.filter((x) => x !== s) : [...c, s]);
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy) return;
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setM({ tone: "bad", t: "Cette adresse e-mail n’est pas valide." }); return; }
    if (!choix.length) { setOuvert(true); setM({ tone: "bad", t: "Choisissez au moins un rayon." }); return; }
    setBusy(true); setM(null);
    try {
      const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), rayons: choix, site: trap.current?.value ?? "" }) }), b = await r.json().catch(() => ({})) as { etat?: string };
      if (r.ok) { try { inscrire(); } catch {} setM({ tone: "good", t: "Vérifiez votre boîte mail.", p: "Cliquez le lien de confirmation pour recevoir la lettre. Pensez à regarder dans les indésirables." }); setEmail(""); }
      else if (b.etat === "email") setM({ tone: "bad", t: "Cette adresse e-mail n’est pas valide." });
      else if (b.etat === "limite") setM({ tone: "wait", t: "Trop d’essais.", p: "Réessayez dans une heure." });
      else if (b.etat === "ferme") setM({ tone: "wait", t: "Les inscriptions ouvrent très bientôt." });
      else setM({ tone: "bad", t: "L’inscription a échoué.", p: "Réessayez dans un instant." });
    } catch { setM({ tone: "bad", t: "La connexion a échoué.", p: "Réessayez dans un instant." }); }
    finally { setBusy(false); }
  };
  const resume = tous ? "Tous les rayons" : !choix.length ? "Aucun rayon" : choix.length === 1 ? univers.find((u) => u.slug === choix[0])!.nom : `${choix.length} rayons sur ${univers.length}`;
  return (<div className="ask lettre"><form onSubmit={go} className="ask-f" noValidate>
    <label htmlFor="lettre-email">Adresse e-mail</label>
    <div><input id="lettre-email" type="email" inputMode="email" autoComplete="email" maxLength={254} placeholder="Votre adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)} aria-describedby="lettre-h" disabled={!ouverte} /><button className="btn" disabled={busy || !ouverte}>{busy ? "Envoi…" : "Recevoir la lettre"}</button></div>
    <details className="lt-d" open={ouvert} onToggle={(e) => setOuvert(e.currentTarget.open)}><summary><span>Rayons : <b>{resume}</b></span><span className="lt-m">Modifier</span></summary>
    <fieldset className="lt-r"><legend className="sr">Les rayons qui vous intéressent</legend>
      <div className="lt-c">{univers.map((u) => <label key={u.slug}><input type="checkbox" checked={choix.includes(u.slug)} onChange={() => basculer(u.slug)} />{u.nom}</label>)}</div>
      <button type="button" className="lt-t" onClick={() => setChoix(tous ? [] : univers.map((u) => u.slug))}>{tous ? "Tout décocher" : "Tout cocher"}</button></fieldset></details>
    <p id="lettre-h" className="muted">Un e-mail le jeudi, gratuit. Désinscription en un clic dans chaque lettre. Pour changer de rayons, réinscrivez-vous avec la même adresse.</p>
    <span className="sr" aria-hidden="true"><label>Ne pas remplir<input ref={trap} name="site" tabIndex={-1} autoComplete="off" /></label></span></form>
    <div aria-live="polite">{m && <div className={`ask-m ${m.tone}`}><b>{m.t}</b>{m.p && <p>{m.p}</p>}</div>}{!ouverte && !m && <div className="ask-m wait"><b>Les inscriptions ouvrent très bientôt.</b></div>}</div>
  </div>);
}
