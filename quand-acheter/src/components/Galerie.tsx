"use client";
import { useState } from "react";
import { petite } from "@/lib/vignette";
// Photo principale et vignettes des autres vues ; la première est rendue côté serveur (chargement prioritaire).
export default function Galerie({ list, alt }: { list: string[]; alt: string }) {
  const [i, setI] = useState(0);
  return (<>
    <img src={list[i]} alt={alt} width={560} height={560} fetchPriority="high" className={petite(list[i]) ? "pt" : undefined} />
    {list.length > 1 && <div className="pp-thumbs" role="group" aria-label="Photos">{list.map((u, k) => <button key={u} type="button" aria-label={`Photo ${k + 1} sur ${list.length}`} aria-pressed={k === i} onClick={() => setI(k)}><img src={u} alt="" width={56} height={56} loading="lazy" /></button>)}</div>}
  </>);
}
