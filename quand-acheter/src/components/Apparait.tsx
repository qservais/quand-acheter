"use client";
import { useEffect, useRef } from "react";
// Rejoue les entrées animées d'une bannière quand elle arrive à l'écran (data-on), une seule fois.
// Sans JavaScript, rien n'est caché : data-js n'est posé qu'ici.
export default function Apparait({ className, label, children }: { className: string; label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    el.dataset.js = "";
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.on = ""; io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <aside ref={ref} className={className} aria-label={label}>{children}</aside>;
}
