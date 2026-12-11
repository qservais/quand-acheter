"use client";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { petite } from "@/lib/vignette";
// Change l'affichage par une transition de vue (fondu, photo qui s'agrandit depuis sa place) si le navigateur le permet et que le mouvement n'est pas réduit.
// La photo d'arrivée est décodée avant (250 ms au plus), sinon la transition partirait vers une image vide.
const vue = (f: () => void, src?: string) => { const d = document as Document & { startViewTransition?: (f: () => void) => unknown }; if (!d.startViewTransition || matchMedia("(prefers-reduced-motion:reduce)").matches) return f();
  const go = () => { const t = d.startViewTransition!(() => flushSync(f)) as { ready?: Promise<unknown>; finished?: Promise<unknown>; updateCallbackDone?: Promise<unknown> } | undefined; for (const x of [t?.ready, t?.finished, t?.updateCallbackDone]) x?.catch(() => {}); }; if (!src) return go(); const im = new Image(); im.src = src; Promise.race([im.decode().catch(() => {}), new Promise((r) => setTimeout(r, 250))]).then(go); };
// Ouvrir et fermer sans JavaScript (commandes natives) ; avec JavaScript, la même chose en transition.
const cmd = (c: string) => ({ command: c, commandfor: "pp-big" }) as object;
// Vignette bol en 250 × 200 (environ 11 Ko au lieu de 120 à 170 Ko pour la photo entière) ; les autres marchands gardent leur adresse.
const mini = (u: string) => u.startsWith("https://media.s-bol.com/") ? u.replace(/\/\d+x\d+\.jpg$/, "/250x200.jpg") : u;
// Photo principale et vignettes des autres vues ; la première est rendue côté serveur (chargement prioritaire). Toucher la photo l'ouvre en grand.
// Plusieurs photos : glisser à gauche ou à droite (au doigt) change de photo, en petit comme en grand ; boutons précédent/suivant ; flèches ← → au clavier.
const SEUIL = 48;
export default function Galerie({ list, alt }: { list: string[]; alt: string }) {
  const [i, setI] = useState(0), d = useRef<HTMLDialogElement>(null), g = useRef({ x: 0, y: 0, dx: 0, dy: 0, on: false }), b = useRef({ x: 0, y: 0, on: false, glisse: false }), n = list.length;
  const voir = (k: number) => { if (k !== i) vue(() => setI(k), list[k]); };
  const pas = (s: number) => { if (n > 1) voir((i + s + n) % n); };
  const ouvrir = (e: React.MouseEvent) => { const x = d.current; if (b.current.glisse) { b.current.glisse = false; e.preventDefault(); return; } if (!x?.showModal) return; e.preventDefault(); vue(() => x.showModal(), list[i]); };
  // Petite photo : un balayage horizontal du doigt change de photo (le défilement vertical de la page reste libre : touch-action pan-y).
  const pBas = (e: React.PointerEvent) => { b.current = { x: e.clientX, y: e.clientY, on: n > 1 && e.pointerType !== "mouse", glisse: false }; };
  const pLeve = (e: React.PointerEvent) => { const s = b.current; if (!s.on) return; s.on = false; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.abs(dx) > SEUIL && Math.abs(dx) > Math.abs(dy) * 1.5) { s.glisse = true; pas(dx < 0 ? 1 : -1); } };
  const fleches = (e: React.KeyboardEvent) => { const k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!k || n < 2) return; e.preventDefault(); pas(k); };
  const fermer = () => { const x = d.current; if (x?.open) vue(() => { x.close(); x.querySelector<HTMLElement>(".pp-g")?.style.removeProperty("translate"); }); };
  // Glisser la grande photo vers le bas la referme (au doigt) ; en deçà du seuil, elle revient.
  const bas = (e: React.PointerEvent<HTMLImageElement>) => { g.current = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, on: e.pointerType !== "mouse" }; if (g.current.on) e.currentTarget.setPointerCapture(e.pointerId); };
  const glisse = (e: React.PointerEvent<HTMLImageElement>) => { const s = g.current; if (!s.on) return; s.dx = e.clientX - s.x; s.dy = Math.max(0, e.clientY - s.y);
    const cote = n > 1 && Math.abs(s.dx) > s.dy; e.currentTarget.style.translate = cote ? `${s.dx}px 0` : `0 ${s.dy}px`; };
  const leve = (e: React.PointerEvent<HTMLImageElement>) => { const s = g.current, im = e.currentTarget; if (!s.on) return; s.on = false;
    const cote = n > 1 && Math.abs(s.dx) > s.dy, de = cote ? `${s.dx}px 0` : `0 ${s.dy}px`;
    if (!cote && s.dy > 90) return fermer();
    im.style.removeProperty("translate"); if (cote && Math.abs(s.dx) > SEUIL) { pas(s.dx < 0 ? 1 : -1); return; }
    if ((s.dx || s.dy) && !matchMedia("(prefers-reduced-motion:reduce)").matches) im.animate([{ translate: de }, { translate: "0 0" }], { duration: 200, easing: "cubic-bezier(.25,1,.5,1)" }); };
  // La première vignette reprend la grande photo, déjà chargée ; appuyer sur une autre commence déjà à charger sa photo entière.
  const vignettes = n > 1 && <div className="pp-thumbs" role="group" aria-label="Photos" onKeyDown={fleches}>{list.map((u, k) => <button key={u} type="button" aria-label={`Photo ${k + 1} sur ${n}`} aria-pressed={k === i} onPointerDown={() => { if (k !== i) new Image().src = u; }} onClick={() => voir(k)}><img src={k ? mini(u) : u} alt="" width={56} height={56} loading="lazy" /></button>)}</div>;
  const fleche = n > 1 && <>
    <button type="button" className="pp-fl pp-fl-g" aria-label="Photo précédente" onClick={() => pas(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
    <button type="button" className="pp-fl pp-fl-d" aria-label="Photo suivante" onClick={() => pas(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button></>;
  return (<>
    <img src={list[i]} alt={alt} width={560} height={560} fetchPriority="high" className={petite(list[i]) ? "pt pp-m" : "pp-m"} onClick={ouvrir} />
    <button type="button" className="pp-zoom" aria-label="Agrandir la photo" aria-haspopup="dialog" {...cmd("show-modal")} onClick={ouvrir} onPointerDown={pBas} onPointerUp={pLeve} onPointerCancel={() => { b.current.on = false; }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-6 6M4 20l6-6" /></svg></button>
    {fleche}
    {vignettes}
    <dialog ref={d} id="pp-big" className="pp-big" aria-label={alt} closedby="any" onCancel={(e) => { e.preventDefault(); fermer(); }}
      onClick={(e) => { if (!(e.target as Element).closest("button,.pp-thumbs") && g.current.dy < 8 && Math.abs(g.current.dx) < 8) fermer(); }}
      onKeyDown={(e) => { const k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (k && n > 1) { e.preventDefault(); voir((i + k + n) % n); } }}>
      <button type="button" className="pp-x" aria-label="Fermer" {...cmd("close")} onClick={(e) => { e.preventDefault(); fermer(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
      <img className={petite(list[i]) ? "pp-g pt" : "pp-g"} src={list[i]} alt={alt} width={800} height={800} decoding="sync" onPointerDown={bas} onPointerMove={glisse} onPointerUp={leve} onPointerCancel={leve} />
      {fleche}
      {vignettes}
    </dialog>
  </>);
}
