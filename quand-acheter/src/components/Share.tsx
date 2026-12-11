"use client";
import { useEffect, useRef, useState } from "react";
// Partage ou copie du lien. Une fois fait, l'icône devient une coche (fondu croisé, ux-retours.css) ; « Lien copié » est annoncé.
// Partage natif refusé (NotAllowedError, autre erreur) : on copie le lien à la place ; copie refusée : on le dit. Annuler la feuille de partage ne dit rien.
// Un second appui pendant que la feuille de partage est ouverte est ignoré.
export async function copier(url: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(url); return true; } catch {}
  // Ancien chemin (presse-papiers refusé ou absent) : un champ hors écran, sélectionné puis copié.
  try { const t = document.createElement("textarea"); t.value = url; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:0;left:-9999px;opacity:0";
    document.body.appendChild(t); t.select(); const ok = document.execCommand("copy"); t.remove(); return ok; } catch { return false; }
}
export default function Share({ title }: { title: string }) {
  const [ok, setOk] = useState(false), [msg, setMsg] = useState(""), [fait, setFait] = useState(false), occupe = useRef(false), minuterie = useRef(0);
  useEffect(() => setOk("share" in navigator || "clipboard" in navigator), []);
  if (!ok) return null;
  const dire = (m: string, coche: boolean) => { setMsg(m); setFait(coche); clearTimeout(minuterie.current); minuterie.current = window.setTimeout(() => { setMsg(""); setFait(false); }, m && !coche ? 4000 : 2500); };
  const go = async () => { if (occupe.current) return; occupe.current = true; const url = location.origin + location.pathname;
    try {
      if ("share" in navigator) {
        try { await navigator.share({ title, url }); return dire("", true); }
        catch (e) { if ((e as DOMException)?.name === "AbortError") return; }
      }
      if (await copier(url)) dire("Lien copié", true); else dire("Impossible de copier le lien", false);
    } finally { occupe.current = false; }
  };
  return (<button type="button" className="share" aria-label="Partager" data-ok={fait ? "" : undefined} onClick={go}><svg className="sh-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 12v8h14v-8" /></svg><svg className="sh-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg><span role="status">{msg}</span></button>);
}
