"use client";
import { useState } from "react";
// Configurations repliées d'un modèle (tableau « Prix par modèle ») : le bouton les montre ou les cache.
// Les lignes restent dans la page (lues par les moteurs), seulement masquées par la feuille de style.
export default function Plus({ n }: { n: number }) {
  const [o, set] = useState(false);
  return <button type="button" className="qa-more" aria-expanded={o} onClick={(e) => { e.currentTarget.closest("tbody")?.toggleAttribute("data-open", !o); set(!o); }}>{o ? "Voir moins" : n === 1 ? "Voir l’autre" : `Voir les ${n} autres`}</button>;
}
