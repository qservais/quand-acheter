"use client";
import { useEffect, useState } from "react";
// Lien bol : recherche par défaut, prix en direct et page du produit quand ils sont connus.
export default function BolPrice({ slug, href }: { slug: string; href: string }) {
  const [o, set] = useState<{ prix: number; url: string } | null>(null);
  useEffect(() => {
    let on = true;
    fetch(`/api/bol?fiche=${encodeURIComponent(slug)}`).then((r) => (r.status === 200 ? r.json() : null)).then((b) => { if (on && b?.prix > 0 && /^https:\/\/partner\.bol\.com\//.test(b.url)) set(b); }).catch(() => {});
    return () => { on = false; };
  }, [slug]);
  return <a href={o?.url ?? href} rel="sponsored nofollow noopener" target="_blank"><span>{o ? <b>bol</b> : <>Chercher chez <b>bol</b></>}</span>{o && <strong>{o.prix.toLocaleString("fr-BE", { style: "currency", currency: "EUR" })}</strong>}<span className="go" aria-hidden="true">↗</span></a>;
}
