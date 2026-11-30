"use client";
import { useEffect, useRef, useState } from "react";
// Lien bol : recherche par défaut, prix en direct et page du produit quand ils sont connus.
export default function BolPrice({ slug, href }: { slug: string; href: string }) {
  const [o, set] = useState<{ prix: number; url: string; vendeur?: string } | null>(null);
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    let on = true;
    // Demandé seulement quand le lien est à l'écran, pour ménager l'API.
    const io = new IntersectionObserver((e) => { if (!e.some((x) => x.isIntersecting)) return; io.disconnect(); load(); });
    const load = () => fetch(`/api/bol?fiche=${encodeURIComponent(slug)}`).then((r) => (r.status === 200 ? r.json() : null)).then((b) => { if (on && b?.prix > 0 && /^https:\/\/partner\.bol\.com\//.test(b.url)) { set(b); dispatchEvent(new CustomEvent("qa-bol", { detail: { prix: b.prix, nom: b.vendeur ? "bol (vendeur tiers)" : "bol" } })); } }).catch(() => {});
    if (ref.current) io.observe(ref.current);
    return () => { on = false; io.disconnect(); };
  }, [slug]);
  return <a ref={ref} href={o?.url ?? href} rel="sponsored nofollow noopener" target="_blank"><span>{o ? <><b>bol</b>{o.vendeur && <small>vendu par {o.vendeur}</small>}</> : <>Chercher chez <b>bol</b></>}</span>{o && <strong>{o.prix.toLocaleString("fr-BE", { style: "currency", currency: "EUR" })}</strong>}<span className="go" aria-hidden="true">↗</span></a>;
}
