"use client";
import { useState, type ReactNode } from "react";
export default function TickerShell({ children }: { children: ReactNode }) {
  const [off, setOff] = useState(false);
  return (<div className={`ticker${off ? " off" : ""}`} role="region" aria-label="Derniers prix">
    <button type="button" className="ticker-stop" aria-pressed={off} aria-label="Mettre le défilement en pause" onClick={() => setOff(!off)}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d={off ? "M2 0L13 7L2 14Z" : "M1 0H5V14H1ZM9 0H13V14H9Z"} /></svg></button>
    {children}</div>);
}
