"use client";
import { useEffect, useRef, useState } from "react";
import { fermer, inscrire, mesure, prendre, rendre } from "@/lib/encart";
import "./encart.css";
type Msg = { t: string; p?: string };
const TITRE = "Recevoir les plus grosses baisses de prix de la semaine";
// Sur téléphone, la bande pliée garde un titre court pour tenir sur une ou deux lignes.
const COURT = "Les baisses de la semaine par e-mail";
// Encart de la lettre du jeudi : non bloquant, en bas de l'écran. Partout une bande pliée (titre, « S’inscrire », fermer) qui ne s'ouvre qu'au clic ;
// sur ordinateur elle se pose en bas à gauche, sous la photo de la fiche, loin des offres et des prix.
export default function EncartForm({ rayons, annoncer }: { rayons: string[]; annoncer: (t: string) => void }) {
  const [plie, setPlie] = useState(true), [tel] = useState(() => matchMedia("(max-width:760px)").matches), [etat, setEtat] = useState<"la" | "part" | "parti">("la");
  const [email, setEmail] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState<Msg | null>(null), [ok, setOk] = useState(false);
  const moi = useRef<HTMLElement>(null), champ = useRef<HTMLInputElement>(null), trap = useRef<HTMLInputElement>(null), dit = useRef(false);
  const partir = (compter: boolean) => {
    if (compter) { try { fermer(); } catch {} mesure("encart-ferme"); }
    if (moi.current?.contains(document.activeElement)) document.getElementById("contenu")?.focus({ preventScroll: true });
    setEtat("part"); setTimeout(() => { setEtat("parti"); rendre("lettre"); }, 220);
  };
  const fermerIci = () => partir(!ok);
  useEffect(() => { prendre("lettre"); return () => rendre("lettre"); }, []);
  // Bande pliée : elle s'efface tant qu'une offre, un prix ou le graphique passe dans le bas de l'écran (jamais par-dessus un prix), et revient ensuite.
  const [cache, setCache] = useState(false);
  useEffect(() => {
    if (!plie || ok) return setCache(false);
    const vus = new Set<Element>(), io = new IntersectionObserver((l) => {
      // Seulement ce qui passe sous la bande (même colonne) : sur ordinateur, les offres à droite ne la font pas disparaître.
      const a = moi.current?.getBoundingClientRect();
      l.forEach((e) => { const c = e.boundingClientRect; if (e.isIntersecting && (!a || (c.left < a.right && c.right > a.left))) vus.add(e.target); else vus.delete(e.target); }); setCache(vus.size > 0); }, { rootMargin: "-76% 0px 0px 0px" });
    document.querySelectorAll(".po li,.pp-else li,.pp-gauge,.qc-plot,.product,.qa-dec,.year,main a[rel~=sponsored]").forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [plie, ok]);
  useEffect(() => { if (dit.current) return; dit.current = true; annoncer(TITRE); mesure("encart-vu"); }, [annoncer]);
  // Focus clavier sous l'encart (WCAG 2.4.11) : un élément déjà à l'écran ne fait pas défiler la page, la marge de défilement (encart.css) ne joue pas.
  // L'encart s'efface donc tant que l'élément qui a le focus clavier se trouve dessous, et revient quand le focus passe ailleurs.
  // Revu aussi pendant le défilement : le navigateur fait défiler la page après l'événement de focus, et l'élément peut finir sous l'encart.
  const [sous, setSous] = useState(false);
  useEffect(() => {
    let img = 0;
    const f = () => { img = 0; const a = document.activeElement, m = moi.current; if (!m || !a || a === document.body || m.contains(a) || !a.matches(":focus-visible")) return setSous(false);
      const r = a.getBoundingClientRect(), b = m.getBoundingClientRect(); setSous(r.width > 0 && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top); };
    const defile = () => { img ||= requestAnimationFrame(f); };
    addEventListener("focusin", f); addEventListener("scroll", defile, { passive: true });
    return () => { removeEventListener("focusin", f); removeEventListener("scroll", defile); cancelAnimationFrame(img); };
  }, []);
  // Échap ferme l'encart affiché, où que soit le focus : sauf pendant une saisie ou un choix dans la page (champ, liste, élément déplié) et sous un menu ou une boîte de dialogue ouverts.
  useEffect(() => {
    const k = (e: KeyboardEvent) => { const a = document.activeElement; if (e.key !== "Escape" || e.defaultPrevented || etat !== "la") return;
      if (moi.current?.contains(a) || (!cache && !sous && !a?.matches("input,textarea,select,[contenteditable],[role=combobox],[aria-expanded=true]") && !document.querySelector(":popover-open,dialog[open]"))) { e.preventDefault(); fermerIci(); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  });
  const ouvrir = () => { setPlie(false); requestAnimationFrame(() => champ.current?.focus()); };
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy) return;
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setErr({ t: "Cette adresse e-mail n’est pas valide." }); champ.current?.focus(); return; }
    setBusy(true); setErr(null);
    try {
      const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), rayons, site: trap.current?.value ?? "", source: "encart" }) }), b = await r.json().catch(() => ({})) as { etat?: string };
      if (r.ok) { try { inscrire(); } catch {} setOk(true); annoncer("Vérifiez votre boîte : un clic pour confirmer."); }
      else if (b.etat === "email") setErr({ t: "Cette adresse e-mail n’est pas valide." });
      else if (b.etat === "limite") setErr({ t: "Trop d’essais.", p: "Réessayez dans une heure." });
      else if (b.etat === "ferme") setErr({ t: "Les inscriptions ouvrent très bientôt." });
      else setErr({ t: "L’inscription a échoué.", p: "Réessayez dans un instant." });
    } catch { setErr({ t: "La connexion a échoué.", p: "Réessayez dans un instant." }); }
    finally { setBusy(false); }
  };
  if (etat === "parti") return null;
  return (<aside ref={moi} className="enc" aria-labelledby="enc-t" data-plie={plie && !ok ? "" : undefined} data-part={etat === "part" ? "" : undefined} data-cache={cache || sous ? "" : undefined}>
    <p id="enc-t" className="enc-t">{tel && plie && !ok ? COURT : TITRE}</p>
    {plie && !ok && <button type="button" className="enc-o" aria-expanded="false" aria-controls="enc-c" onClick={ouvrir}>S’inscrire</button>}
    <button type="button" className="enc-x" aria-label="Fermer" onClick={fermerIci}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
    {ok ? <p className="enc-ok" role="status"><b>Vérifiez votre boîte : un clic pour confirmer.</b></p> : <div id="enc-c" className="enc-c" hidden={plie}>
      <p className="enc-p">Un e-mail le jeudi avec les plus fortes baisses de la semaine. Pas de spam, désinscription en un clic.</p>
      <form className="enc-f" onSubmit={go} noValidate>
        <label htmlFor="enc-e" className="sr">Adresse e-mail</label>
        <input ref={champ} id="enc-e" type="email" inputMode="email" autoComplete="email" maxLength={254} placeholder="Votre adresse e-mail" value={email} onChange={(e) => { setEmail(e.target.value); if (err) setErr(null); }} aria-invalid={err ? true : undefined} aria-describedby={err ? "enc-m" : undefined} />
        <button className="btn" disabled={busy}>{busy ? "Envoi…" : "S’inscrire"}</button>
        <span className="sr" aria-hidden="true"><label>Ne pas remplir<input ref={trap} name="site" tabIndex={-1} autoComplete="off" /></label></span>
      </form>
      <p id="enc-m" className="enc-m" role="alert">{err && <><b>{err.t}</b>{err.p && " " + err.p}</>}</p>
      <a className="enc-l" href="/confidentialite/">Confidentialité</a>
    </div>}
  </aside>);
}
