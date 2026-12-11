"use client";
import { useEffect, useRef, useState, type MouseEvent as RME } from "react";
import { createPortal } from "react-dom";
import Assistant from "./Assistant";
import "./assistant.css";
// Bouton « Assistant » sur tout le site : ouvre l'assistant d'achat en plein écran, fermé par la croix ou Échap.
export default function AssistantPlein() {
  // La fenêtre est rendue dans <body>, hors de l'en-tête : sinon ses liens prennent le style des liens du menu.
  const d = useRef<HTMLDialogElement>(null), [vu, setVu] = useState(false), [monte, setMonte] = useState(false);
  useEffect(() => setMonte(true), []);
  useEffect(() => { if (monte && location.hash === "#assistant") { setVu(true); d.current?.showModal(); champ(); } }, [monte]);
  // À chaque réouverture, le curseur va dans le champ (sinon showModal le met sur la croix). Au premier montage, autoFocus s'en charge.
  const champ = () => d.current?.querySelector<HTMLInputElement>(".bs-f input")?.focus();
  // Ouverture : un cercle part du bouton et remplit l'écran.
  const ouvrir = (e: RME<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), x = d.current;
    x?.style.setProperty("--ox", `${Math.round(r.left + r.width / 2)}px`); x?.style.setProperty("--oy", `${Math.round(r.top + r.height / 2)}px`);
    setVu(true); x?.showModal(); champ();
  };
  return (<>
    <button type="button" className="as-o" onClick={ouvrir} aria-haspopup="dialog" aria-label="Assistant d’achat"><span aria-hidden="true">✦</span><span className="as-lb"> Assistant d’achat</span></button>
    {monte && createPortal(<dialog ref={d} className="as-d" aria-label="Assistant d’achat" onClick={(e) => { if (e.target === d.current) d.current.close(); }}>
      <div className="as-h"><b>✦ Assistant d’achat</b><button type="button" className="as-x" onClick={() => d.current?.close()} aria-label="Fermer l’assistant">✕</button></div>
      <div className="as-in">{vu && <Assistant auto />}</div>
    </dialog>, document.body)}
  </>);
}
