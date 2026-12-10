"use client";
import { useEffect, useRef, useState } from "react";
import Assistant from "./Assistant";
import "./assistant.css";
// Bouton « Assistant » sur tout le site : ouvre l'assistant d'achat en plein écran, fermé par la croix ou Échap.
export default function AssistantPlein() {
  const d = useRef<HTMLDialogElement>(null), [vu, setVu] = useState(false);
  useEffect(() => { if (location.hash === "#assistant") { setVu(true); d.current?.showModal(); } }, []);
  const ouvrir = () => { setVu(true); d.current?.showModal(); };
  return (<>
    <button type="button" className="as-o" onClick={ouvrir} aria-haspopup="dialog">✦ Assistant d’achat</button>
    <dialog ref={d} className="as-d" aria-label="Assistant d’achat" onClick={(e) => { if (e.target === d.current) d.current.close(); }}>
      <div className="as-h"><b>✦ Assistant d’achat</b><button type="button" className="as-x" onClick={() => d.current?.close()} aria-label="Fermer l’assistant">✕</button></div>
      <div className="as-in">{vu && <Assistant />}</div>
    </dialog>
  </>);
}
