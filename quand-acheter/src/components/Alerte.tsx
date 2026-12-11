"use client";
import { useEffect, useRef, useState } from "react";
import { LETTRE } from "../../config/lettre.mjs";
type Msg = { tone: "good" | "wait" | "bad"; t: string; p?: string };
export type Produit = { s: string; p: number };
// Alertes ouvertes dans cette langue (liste et e-mail de confirmation Brevo définis : config/lettre.mjs).
export const ALERTES = LETTRE.fr.alerte.liste > 0 && LETTRE.fr.alerte.modele > 0;
const MAIL = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 6 9-6" /></svg>;
// Retour du lien de confirmation (…?alerte=confirme) : lu une fois, puis retiré de l'adresse.
export function confirmee() {
  const q = new URLSearchParams(location.search); if (q.get("alerte") !== "confirme") return false;
  q.delete("alerte"); history.replaceState(null, "", location.pathname + (q.size ? `?${q}` : "") + location.hash); return true;
}
export const MSG_CONFIRME: Msg = { tone: "good", t: "Alerte confirmée.", p: "Vous recevrez un e-mail quand le prix atteint le plus bas que nous ayons relevé." };
// Formulaire d'alerte e-mail (functions/api/alerte.js) : un ou plusieurs produits avec leur prix de référence.
// Même fonctionnement que Rappel : double confirmation à la première alerte, champ piège pour les robots, aucune case à cocher.
export default function Alerte({ id, produits, titre, bouton = "Me prévenir", depart, auto = false }: { id: string; produits: readonly Produit[]; titre: string; bouton?: string; depart?: Msg | null; auto?: boolean }) {
  const [email, setEmail] = useState(""), [busy, setBusy] = useState(false), [m, setM] = useState<Msg | null>(depart ?? null), champ = useRef<HTMLInputElement>(null), trap = useRef<HTMLInputElement>(null);
  // Focus sur le champ seulement s'il vient d'être ouvert par un clic.
  useEffect(() => { if (auto && !depart) champ.current?.focus(); }, [auto, depart]);
  // Message d'erreur ou d'attente : amené à l'écran au-dessus de la barre d'achat (scroll-padding de la page) ; à la souris, le focus retourne au champ fautif.
  const msg = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!m || m.tone === "good" || m === depart) return; msg.current?.scrollIntoView({ block: "nearest" }); if (m.tone === "bad" && matchMedia("(pointer:fine)").matches) champ.current?.focus(); }, [m, depart]);
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy) return;
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setM({ tone: "bad", t: "Cette adresse e-mail n’est pas valide." }); return; }
    setBusy(true); setM(null);
    try {
      const r = await fetch("/api/alerte", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), produits: produits.slice(0, 20).map(({ s, p }) => ({ s, p: Math.round(p * 100) / 100 })), retour: location.pathname, site: trap.current?.value ?? "" }) }), b = await r.json().catch(() => ({})) as { etat?: string };
      if (r.ok) { setM({ tone: "good", t: "C’est noté.", p: "Si c’est votre première alerte, confirmez votre adresse avec le lien reçu par e-mail. Pensez à regarder dans les indésirables." }); setEmail(""); }
      else if (b.etat === "email") setM({ tone: "bad", t: "Cette adresse e-mail n’est pas valide." });
      else if (b.etat === "limite") setM({ tone: "wait", t: "Trop d’essais.", p: "Réessayez dans une heure." });
      else if (b.etat === "ferme") setM({ tone: "wait", t: "Les alertes par e-mail ouvrent très bientôt.", p: "En attendant, la pastille de « Mes produits » montre les vraies promos quand vous revenez." });
      else setM({ tone: "bad", t: "L’alerte n’a pas pu être enregistrée.", p: "Réessayez dans un instant." });
    } catch { setM({ tone: "bad", t: "La connexion a échoué.", p: "Réessayez dans un instant." }); }
    finally { setBusy(false); }
  };
  const fini = m?.tone === "good", faux = m?.tone === "bad";
  return (<div className="ask rap alr">
    {!fini && <form onSubmit={go} className="ask-f" noValidate>
      <label htmlFor={id}>{MAIL}{titre}</label>
      <div><input ref={champ} id={id} type="email" inputMode="email" autoComplete="email" maxLength={254} placeholder="Votre adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={faux || undefined} aria-describedby={m && !fini ? `${id}-e ${id}-h` : `${id}-h`} /><button className="btn" disabled={busy}>{busy ? "Envoi…" : bouton}</button></div>
      <p id={`${id}-h`} className="muted">Un e-mail seulement quand le prix atteint le plus bas que nous ayons relevé. Désinscription en un clic.</p>
      <span className="sr" aria-hidden="true"><label>Ne pas remplir<input ref={trap} name="site" tabIndex={-1} autoComplete="off" /></label></span></form>}
    <div aria-live="polite">{m && <div ref={msg} id={`${id}-e`} className={`ask-m ${m.tone}`}><b>{m.t}</b>{m.p && <p>{m.p}</p>}</div>}</div>
  </div>);
}
