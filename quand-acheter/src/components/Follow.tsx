"use client";
import { useEffect, useState } from "react";
import { basculer, ecouter, suivi } from "@/lib/suivi";
// Bouton « Suivre » d'une fiche. Absent sans JavaScript.
export default function Follow({ slug, price }: { slug: string; price: number }) {
  const [on, set] = useState<boolean | null>(null);
  useEffect(() => { const f = () => set(suivi(slug)); f(); return ecouter(f); }, [slug]);
  if (on === null) return null;
  return <div className="fol"><button type="button" className="remind" aria-pressed={on} onClick={() => basculer(slug, price)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-5-6 5z" /></svg>{on ? "Suivi" : "Suivre ce prix"}</button>{on && <a href="/mes-produits/">Mes produits</a>}</div>;
}
