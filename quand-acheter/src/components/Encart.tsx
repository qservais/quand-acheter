"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ecarte, montre, pageVue, prendre } from "@/lib/encart";
// Le formulaire (et sa feuille de style) n'est chargé qu'au moment de l'afficher : rien de plus pour qui ne le verra pas.
const Formulaire = dynamic(() => import("./EncartForm"), { ssr: false });
const EXCLUES = ["/pilote", "/confidentialite/", "/mentions-legales/", "/newsletter/", "/fr/"];
// Jamais à l'arrivée : seulement après un vrai intérêt (2e page de la visite, moitié de la page lue, 40 s sur une fiche), une fois par visite au plus,
// et seulement si aucun autre encart d'invitation n'a pris la place (lib/encart).
export default function Encart({ rayons }: { rayons: string[] }) {
  const p = usePathname(), [vu, setVu] = useState(false), [annonce, setAnnonce] = useState(""), fait = useRef(false), compte = useRef(""), n = useRef(0);
  useEffect(() => {
    if (fait.current || EXCLUES.some((x) => p.startsWith(x))) return;
    try { if (ecarte()) return; if (compte.current !== p) { compte.current = p; n.current = pageVue(); } } catch { return; }
    const stop: (() => void)[] = [], fin = () => stop.forEach((f) => f());
    // Rien par-dessus un menu, une recherche, une feuille ou une boîte de dialogue ouverts, ni pendant une saisie, ni sur un écran trop bas (téléphone couché) : on réessaie plus tard.
    // Une boîte modale fermée ne compte pas : un popover qui garderait aria-modal une fois fermé bloquait l'encart pour toujours (le menu le portait en permanence).
    const occupe = () => { try { return innerHeight < 520 || !!document.querySelector(":popover-open,dialog[open],[aria-modal=true]:not([popover]:not(:popover-open))") || document.activeElement?.matches("input,textarea,select") === true; } catch { return false; } };
    let attend = false; const go = () => {
      if (fait.current || attend) return; if (document.hidden || occupe()) { attend = true; const t = setTimeout(() => { attend = false; go(); }, 2500); stop.push(() => clearTimeout(t)); return; }
      try { if (ecarte()) return fin(); } catch { return fin(); }
      if (!prendre("lettre")) return fin(); // un autre encart (extension…) occupe déjà la place sur cette page
      fait.current = true; fin(); montre(); setVu(true);
    };
    if (n.current >= 2) { const t = setTimeout(go, 5000); stop.push(() => clearTimeout(t)); }
    // Moitié de la page lue, après un vrai défilement (une page courte ne déclenche rien à l'arrivée).
    let f = 0; const lu = () => { if (f) return; f = requestAnimationFrame(() => { f = 0; const L = document.documentElement; if (scrollY > 0 && L.scrollHeight > innerHeight * 1.3 && (scrollY + innerHeight) / L.scrollHeight >= 0.5) go(); }); };
    addEventListener("scroll", lu, { passive: true }); stop.push(() => { removeEventListener("scroll", lu); cancelAnimationFrame(f); });
    if (p.startsWith("/produit/")) { let s = 0; const i = setInterval(() => { if (!document.hidden && ++s >= 40) go(); }, 1000); stop.push(() => clearInterval(i)); }
    return fin;
  }, [p]);
  // Annonce polie, sans voler le focus : la zone existe dès le départ, le texte y arrive avec l'encart.
  return (<><div className="sr" aria-live="polite">{annonce}</div>{vu && <Formulaire rayons={rayons} annoncer={setAnnonce} />}</>);
}
