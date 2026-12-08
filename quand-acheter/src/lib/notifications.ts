// Notifications du navigateur : indicateur local « activées sur cet appareil » (qa-push = dernière liste envoyée).
// Sans lui, rien n'est chargé ni demandé au réseau : lib/push n'est importé qu'à la demande, pour qui a activé.
import { lire, reference } from "./suivi";
const CLE = "qa-push";
export const produitsPush = () => lire().map((x) => ({ s: x.s, p: reference(x) }));
const signature = (l: { s: string; p: number }[]) => JSON.stringify(l.map((x) => [x.s, x.p]));
export function noterActif(actif: boolean) { try { if (actif) localStorage.setItem(CLE, signature(produitsPush())); else localStorage.removeItem(CLE); } catch {} }
// Notifications trouvées actives sans indicateur (activées avant lui) : on renvoie la liste une fois pour être sûr.
export function retrouverActif() { try { if (!localStorage.getItem(CLE)) localStorage.setItem(CLE, "?"); } catch {} synchroniserSiActif(); }
let enCours = "";
// À appeler quand la liste des produits suivis change : envoie la nouvelle liste seulement si les notifications sont actives
// et que la liste a vraiment changé (produits ou prix de référence).
export function synchroniserSiActif() {
  let avant: string | null = null; try { avant = localStorage.getItem(CLE); } catch {}
  if (!avant) return;
  const l = produitsPush(), sig = signature(l); if (sig === avant || sig === enCours) return;
  enCours = sig;
  import("./push").then(async (m) => {
    if ((await m.etat()) !== "actif") { noterActif(false); return; }
    if (await m.synchroniser(l)) try { localStorage.setItem(CLE, sig); } catch {}
  }).catch(() => {}).finally(() => { if (enCours === sig) enCours = ""; });
}
