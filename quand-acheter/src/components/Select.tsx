"use client";
import { useEffect, useId, useRef, useState } from "react";
// Liste déroulante au style du site : bouton « combobox » et liste, utilisables au clavier et au lecteur d'écran.
export type Opt = { v: string; l: string };
export default function Select({ label, value, options, onChange }: { label: string; value: string; options: Opt[]; onChange: (v: string) => void }) {
  const id = useId(), box = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null), typed = useRef({ t: "", at: 0 });
  const [open, setOpen] = useState(false), now = Math.max(0, options.findIndex((o) => o.v === value)), [i, setI] = useState(now), [up, setUp] = useState(false);
  const show = (k = now) => { if (!open) { const r = box.current!.getBoundingClientRect(), need = Math.min(344, options.length * 44 + 16) + 8, bar = matchMedia("(max-width:760px)").matches ? 72 : 0; setUp(innerHeight - bar - r.bottom < need && r.top - 100 > innerHeight - bar - r.bottom); } setI(k); setOpen(true); }, pick = (k: number) => { onChange(options[k].v); setOpen(false); };
  useEffect(() => { if (!open) return; const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener("pointerdown", out); return () => document.removeEventListener("pointerdown", out); }, [open]);
  useEffect(() => { if (!open) return; const u = list.current, li = u?.children[i] as HTMLElement | undefined; if (!u || !li) return; if (li.offsetTop < u.scrollTop) u.scrollTop = li.offsetTop - 8; else if (li.offsetTop + li.offsetHeight > u.scrollTop + u.clientHeight) u.scrollTop = li.offsetTop + li.offsetHeight - u.clientHeight + 8; }, [open, i]);
  const key = (e: React.KeyboardEvent) => {
    const n = options.length - 1, k = e.key;
    if (k === "Tab") { if (open) pick(i); return; }
    if (k === "Escape") { if (open) { e.preventDefault(); setOpen(false); } return; }
    if (k === "Enter" || k === " ") { e.preventDefault(); if (open) pick(i); else show(); return; }
    if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); if (!open) show(); else if (e.altKey && k === "ArrowUp") pick(i); else setI(Math.min(n, Math.max(0, i + (k === "ArrowDown" ? 1 : -1)))); return; }
    if (k === "Home" || k === "End") { e.preventDefault(); show(k === "Home" ? 0 : n); return; }
    if (k === "PageDown" || k === "PageUp") { e.preventDefault(); if (open) setI(Math.min(n, Math.max(0, i + (k === "PageDown" ? 8 : -8)))); return; }
    if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { // saisir les premières lettres
      const m = typed.current, t = performance.now(); m.t = t - m.at > 600 ? k : m.t + k; m.at = t; const s = m.t.toLowerCase(), from = m.t.length === 1 ? (open ? i + 1 : now + 1) : open ? i : now;
      for (let j = 0; j <= n; j++) { const x = (from + j) % (n + 1); if (options[x].l.toLowerCase().startsWith(s)) { show(x); break; } }
    }
  };
  return (<div className={`sel${open ? " on" : ""}${up ? " up" : ""}`} ref={box} onBlur={(e) => { if (!box.current?.contains(e.relatedTarget)) setOpen(false); }}>
    <span id={`${id}l`} className="sel-l">{label}</span>
    <button type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}u`} aria-labelledby={`${id}l ${id}v`} aria-activedescendant={open ? `${id}${i}` : undefined} onClick={() => (open ? setOpen(false) : show())} onKeyDown={key}>
      <span id={`${id}v`}>{options[now].l}</span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1 5 5 5-5" /></svg></button>
    <ul id={`${id}u`} ref={list} role="listbox" aria-labelledby={`${id}l`} hidden={!open}>{options.map((o, k) => <li key={o.v} id={`${id}${k}`} role="option" aria-selected={k === now} className={k === i ? "at" : undefined} onPointerMove={() => { if (k !== i) setI(k); }} onPointerDown={(e) => e.preventDefault()} onClick={() => pick(k)}>{o.l}<svg viewBox="0 0 16 12" aria-hidden="true"><path d="m1.500 6 4.500 4.500 8.500-9" /></svg></li>)}</ul>
  </div>);
}
