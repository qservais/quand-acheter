"use client";
import { useEffect, useState } from "react";
export default function Share({ title }: { title: string }) {
  const [ok, setOk] = useState(false), [msg, setMsg] = useState("");
  useEffect(() => setOk("share" in navigator || "clipboard" in navigator), []);
  if (!ok) return null;
  const go = async () => { const url = location.origin + location.pathname;
    try { if ("share" in navigator) await navigator.share({ title, url }); else { await (navigator as Navigator).clipboard.writeText(url); setMsg("Lien copié"); setTimeout(() => setMsg(""), 2500); } } catch {} };
  return (<button type="button" className="share" aria-label="Partager" onClick={go}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 12v8h14v-8" /></svg><span role="status">{msg}</span></button>);
}
