"use client";
import { useEffect, useState } from "react";
import { ecouter, lire } from "@/lib/suivi";
// Les produits suivis, dans l'en-tête : « Suivre ce prix » y envoie le produit (animation de Follow) et le compteur s'y met à jour.
export default function Suivis({ className = "sv" }: { className?: string }) {
  const [n, set] = useState(0);
  useEffect(() => { const f = () => set(lire().length); f(); return ecouter(f); }, []);
  return (<a href="/mes-produits/" className={className} data-suivis="" aria-label={n ? `Mes produits suivis : ${n}` : "Mes produits suivis"}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-5-6 5z" /></svg>{n > 0 && <b aria-hidden="true">{n > 99 ? "99+" : n}</b>}</a>);
}
