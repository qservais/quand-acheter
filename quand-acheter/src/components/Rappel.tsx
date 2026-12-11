"use client";
import { useEffect, useRef, useState } from "react";
type Msg = { tone: "good" | "wait" | "bad"; t: string; p?: string };
const CAL = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M12 13v4M10 15h4" /></svg>;
// « Me le rappeler » : un seul e-mail au début du bon mois. Sans JavaScript, le lien télécharge l'événement de calendrier.
export default function Rappel({ id, quand, mois, fichier }: { id: string; quand: string; mois: string; fichier: string }) {
  const [open, setOpen] = useState(false), [email, setEmail] = useState(""), [busy, setBusy] = useState(false), [m, setM] = useState<Msg | null>(null), champ = useRef<HTMLInputElement>(null), trap = useRef<HTMLInputElement>(null);
  const ics = `/rappel/${id}.ics`, cle = `rappel-${id}`;
  useEffect(() => { const q = new URLSearchParams(location.search); if (q.get("rappel") === "confirme") { setOpen(true); setM({ tone: "good", t: "Rappel confirmé.", p: `Vous recevrez un e-mail début ${quand}.` }); q.delete("rappel"); history.replaceState(null, "", location.pathname + (q.size ? `?${q}` : "") + location.hash); } }, [quand]);
  useEffect(() => { if (open && !m) champ.current?.focus(); }, [open, m]);
  // Message d'erreur ou d'attente : amené à l'écran (au-dessus de la barre d'achat) ; à la souris, le focus retourne au champ fautif.
  const msg = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!m || m.tone === "good") return; msg.current?.scrollIntoView({ block: "nearest" }); if (m.tone === "bad" && matchMedia("(pointer:fine)").matches) champ.current?.focus(); }, [m]);
  // Fermer (bouton ou Échap) replie le formulaire et rend le focus au lien.
  const lien = useRef<HTMLAnchorElement>(null), revenir = useRef(false);
  useEffect(() => { if (!open && revenir.current) { revenir.current = false; lien.current?.focus(); } }, [open]);
  const fermer = () => { revenir.current = true; setOpen(false); setM(null); };
  if (!open) return <a ref={lien} className="remind" href={ics} download={fichier} onClick={(e) => { e.preventDefault(); setOpen(true); }}>{CAL}Me le rappeler en {quand}</a>;
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy) return;
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setM({ tone: "bad", t: "Cette adresse e-mail n’est pas valide." }); return; }
    setBusy(true); setM(null);
    try {
      const r = await fetch("/api/rappel", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), id, mois, retour: location.pathname, site: trap.current?.value ?? "" }) }), b = await r.json().catch(() => ({})) as { etat?: string };
      if (r.ok) { setM({ tone: "good", t: `C’est noté pour ${quand}.`, p: "Si c’est votre premier rappel, confirmez votre adresse avec le lien reçu par e-mail. Pensez à regarder dans les indésirables." }); setEmail(""); }
      else if (b.etat === "email") setM({ tone: "bad", t: "Cette adresse e-mail n’est pas valide." });
      else if (b.etat === "limite") setM({ tone: "wait", t: "Trop d’essais.", p: "Réessayez dans une heure." });
      else if (b.etat === "ferme") setM({ tone: "wait", t: "Les rappels par e-mail ouvrent très bientôt.", p: "En attendant, ajoutez-le à votre agenda." });
      else setM({ tone: "bad", t: "Le rappel n’a pas pu être enregistré.", p: "Réessayez dans un instant." });
    } catch { setM({ tone: "bad", t: "La connexion a échoué.", p: "Réessayez dans un instant." }); }
    finally { setBusy(false); }
  };
  const fini = m?.tone === "good", faux = m?.tone === "bad";
  return (<div className="ask rap" onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); fermer(); } }}>
    <button type="button" className="rap-x" onClick={fermer} aria-label="Fermer le rappel">✕</button>
    {!fini && <form onSubmit={go} className="ask-f" noValidate>
      <label htmlFor={cle}>{CAL}Recevoir un e-mail début {quand}</label>
      <div><input ref={champ} id={cle} type="email" inputMode="email" autoComplete="email" maxLength={254} placeholder="Votre adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={faux || undefined} aria-describedby={m && !fini ? `${cle}-e ${cle}-h` : `${cle}-h`} /><button className="btn" disabled={busy}>{busy ? "Envoi…" : "Me prévenir"}</button></div>
      <p id={`${cle}-h`} className="muted">Un seul e-mail, au bon mois, rien d’autre. <a href={ics} download={fichier}>Ou l’ajouter à mon agenda</a></p>
      <span className="sr" aria-hidden="true"><label>Ne pas remplir<input ref={trap} name="site" tabIndex={-1} autoComplete="off" /></label></span></form>}
    <div aria-live="polite">{m && <div ref={msg} id={`${cle}-e`} className={`ask-m ${m.tone}`}><b>{m.t}</b>{m.p && <p>{m.p}</p>}</div>}</div>
  </div>);
}
