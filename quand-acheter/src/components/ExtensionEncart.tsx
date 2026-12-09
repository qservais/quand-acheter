"use client";
import { useEffect, useState } from "react";
import { prendre, rendre } from "@/lib/encart";
import { ID, STORE } from "../../config/extension.mjs";
// Invitation discrète à essayer l'extension Chrome, en ligne dans la page. Seulement quand elle est publiée (STORE), sur ordinateur
// (pointeur fin, écran d'au moins 1024 px), dans Chrome ou Edge, si elle n'est pas déjà installée, pas fermée depuis 90 jours,
// et si aucun autre encart (la lettre…) n'a déjà pris la place (lib/encart). Le lien mène à notre page /extension/, pas au Store.
const FERME = "qa-extension-ferme", QUATRE_VINGT_DIX_JOURS = 90 * 24 * 3600 * 1000, NOM = "extension";
type Marques = { brands?: { brand: string }[] };
type Chrome = { runtime?: { sendMessage?: (id: string, m: unknown, f: (r?: { ok?: boolean }) => void) => void; lastError?: unknown } };
function ferme() { try { const t = Number(localStorage.getItem(FERME)); return t > 0 && Date.now() - t < QUATRE_VINGT_DIX_JOURS; } catch { return true; } }
const navigateur = () => ((navigator as Navigator & { userAgentData?: Marques }).userAgentData?.brands ?? []).some((b) => /^(Google Chrome|Microsoft Edge)$/.test(b.brand));
// L'extension répond { ok: true } à « ping » si elle est installée (chrome.runtime n'existe sur la page que si une extension l'y autorise).
function installee(): Promise<boolean> {
  if (!ID) return Promise.resolve(false);
  return new Promise((ok) => {
    const fin = setTimeout(() => ok(false), 1500);
    try {
      const r = (globalThis as typeof globalThis & { chrome?: Chrome }).chrome?.runtime;
      if (!r?.sendMessage) { clearTimeout(fin); ok(false); return; }
      r.sendMessage(ID, { type: "ping" }, (x) => { clearTimeout(fin); ok(!r.lastError && x?.ok === true); });
    } catch { clearTimeout(fin); ok(false); }
  });
}
export default function ExtensionEncart() {
  const [vu, setVu] = useState(false);
  useEffect(() => {
    if (!STORE || ferme() || !navigateur() || !matchMedia("(pointer: fine) and (min-width: 1024px)").matches) return;
    let fini = false;
    installee().then((oui) => { if (!fini && !oui && prendre(NOM)) setVu(true); });
    return () => { fini = true; rendre(NOM); };
  }, []);
  if (!vu) return null;
  const fermer = () => { try { localStorage.setItem(FERME, String(Date.now())); } catch {} setVu(false); rendre(NOM); };
  return (<aside className="ext-e" aria-labelledby="ext-e-t">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7a2 2 0 0 1 2-2h3a2 2 0 1 1 4 0h3a2 2 0 0 1 2 2v3a2 2 0 1 1 0 4v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" /></svg>
    <div><b id="ext-e-t">Comparez sans y penser : notre extension Chrome</b>
      <p>Sur la page d’un produit chez Coolblue, bol, Vanden Borre et d’autres magasins, elle vous signale un prix plus bas ailleurs. Gratuite, sans compte.</p>
      <a href="/extension/">Voir l’extension</a></div>
    <button type="button" className="ext-e-x" onClick={fermer} aria-label="Fermer cette suggestion" title="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
  </aside>);
}
