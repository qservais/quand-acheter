"use client";
import { useEffect, useState } from "react";
import { ecouter, ecouterInstallation, installer, plusTard, possible } from "@/lib/installer";
// Invitation discrète à garder le site sur l'écran d'accueil. Montrée seulement sur « Mes produits » et juste après
// le deuxième produit suivi (Follow), jamais à la première visite. « Plus tard » la masque 60 jours.
export default function Installer() {
  const [m, setM] = useState<ReturnType<typeof possible>>(null);
  useEffect(() => { ecouterInstallation(); const f = () => setM(possible()); f(); return ecouter(f); }, []);
  if (!m) return null;
  return (<aside className="inst" aria-labelledby="inst-t">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM10 18h4" /></svg>
    <div><b id="inst-t">Garder le site sur votre écran d’accueil</b>
      <p>{m === "ios" ? <>Dans Safari, touchez <b>Partager</b>, puis <b>Sur l’écran d’accueil</b>. Vos produits suivis s’ouvrent alors comme une application.</> : "Il s’ouvre comme une application, avec vos produits suivis. Rien à télécharger dans un magasin d’applications."}</p></div>
    <div className="inst-b">{m === "invite" && <button type="button" className="btn" onClick={() => { installer(); }}>Installer</button>}<button type="button" className="inst-x" onClick={plusTard}>Plus tard</button></div>
  </aside>);
}
