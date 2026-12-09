"use client";
import { useEffect, useState } from "react";
// Partage ou copie du lien. Une fois fait, l'icône devient une coche (fondu croisé, ux-retours.css) ; « Lien copié » est annoncé.
export default function Share({ title }: { title: string }) {
  const [ok, setOk] = useState(false), [msg, setMsg] = useState(""), [fait, setFait] = useState(false);
  useEffect(() => setOk("share" in navigator || "clipboard" in navigator), []);
  if (!ok) return null;
  const go = async () => { const url = location.origin + location.pathname;
    try { if ("share" in navigator) await navigator.share({ title, url }); else { await (navigator as Navigator).clipboard.writeText(url); setMsg("Lien copié"); }
      setFait(true); setTimeout(() => { setMsg(""); setFait(false); }, 2500); } catch {} };
  return (<button type="button" className="share" aria-label="Partager" data-ok={fait ? "" : undefined} onClick={go}><svg className="sh-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 12v8h14v-8" /></svg><svg className="sh-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg><span role="status">{msg}</span></button>);
}
