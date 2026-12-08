"use client";
import { useEffect, useState } from "react";
import { activer, desactiver, etat, type EtatPush } from "@/lib/push";
import { noterActif, produitsPush, retrouverActif } from "@/lib/notifications";
// « Me prévenir sur cet appareil » (notifications du navigateur, lib/push). Rien tant que le site n'a pas ses clés
// (« ferme ») ou que le navigateur ne sait pas faire (« indisponible »). La permission n'est demandée qu'au clic.
export default function Appareil() {
  const [e, setE] = useState<EtatPush | null>(null), [busy, setBusy] = useState(false);
  useEffect(() => {
    let fini = false;
    etat().then(async (x) => {
      // iPhone hors écran d'accueil : etat() ne lit pas la clé ; on n'explique rien si les notifications ne sont pas ouvertes.
      if (x === "installer") { const ok = await fetch("/api/push", { headers: { Accept: "application/json" } }).then((r) => r.ok ? r.json() : null).then((j) => typeof j?.cle === "string").catch(() => false); if (!ok) x = "ferme"; }
      if (x === "actif") retrouverActif(); else if (x !== "ferme") noterActif(false);
      if (!fini) setE(x);
    }, () => {});
    return () => { fini = true; };
  }, []);
  if (!e || e === "ferme" || e === "indisponible") return null;
  // activer() part directement du clic : Safari exige que la demande de permission suive le geste.
  const oui = () => { if (busy) return; setBusy(true); activer(produitsPush()).then((x) => { noterActif(x === "actif"); setE(x); }, () => {}).finally(() => setBusy(false)); };
  const non = () => { if (busy) return; setBusy(true); desactiver().then((x) => { noterActif(false); setE(x); }, () => {}).finally(() => setBusy(false)); };
  return (<div className="app-n" aria-live="polite">
    {e === "inactif" && <><button type="button" className="fol-l" onClick={oui} disabled={busy}>Me prévenir sur cet appareil</button><small>Une notification seulement quand le prix atteint le plus bas que nous ayons relevé.</small></>}
    {e === "actif" && <p>Notifications activées sur cet appareil · <button type="button" className="fol-l" onClick={non} disabled={busy}>Arrêter</button></p>}
    {e === "installer" && <p>Sur iPhone, ajoutez d’abord le site à l’écran d’accueil (Partager → Sur l’écran d’accueil).</p>}
    {e === "refuse" && <p>Les notifications sont bloquées dans les réglages du navigateur.</p>}
  </div>);
}
