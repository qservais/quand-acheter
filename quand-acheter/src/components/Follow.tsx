"use client";
import { useEffect, useState } from "react";
import { read, save } from "@/lib/watch";
export default function Follow({ slug, name, price }: { slug: string; name: string; price: number }) {
  const [on, setOn] = useState(false), [t, setT] = useState(String(Math.floor(price * 0.9))), [msg, setMsg] = useState("");
  useEffect(() => { const w = read().find((x) => x.slug === slug); if (w) { setOn(true); setT(String(w.target)); } }, [slug]);
  // La carte de prix affiche la même cible.
  useEffect(() => { const n = Number(t.replace(",", ".")); if (n > 0) dispatchEvent(new CustomEvent("qa-cible", { detail: n })); }, [t]);
  const submit = (e: React.FormEvent) => { e.preventDefault(); const target = Number(t.replace(",", "."));
    if (!(target > 0)) { setMsg("Indiquez un prix supérieur à 0 €."); return; }
    const ok = save([...read().filter((x) => x.slug !== slug), { slug, name, target, from: price }]); setOn(ok); setMsg(ok ? "Prix suivi sur cet appareil." : "Votre navigateur bloque l’enregistrement."); };
  return (<form className="follow" onSubmit={submit}><label htmlFor="cible">Mon prix cible</label><div><input id="cible" inputMode="decimal" enterKeyHint="done" value={t} onChange={(e) => setT(e.target.value)} /><span>€</span><button type="submit">{on ? "Modifier" : "Suivre"}</button></div>
    <p aria-live="polite">{msg} {on && <a href="/suivi/">Voir mes suivis</a>}</p></form>);
}
