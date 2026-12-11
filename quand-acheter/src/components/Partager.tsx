"use client";
import { useEffect, useState } from "react";
import { cleAdresse, empreinte, fichierAdresse, lienFiche, MAGASINS } from "../../extension/src/commun.mjs";
// Reçoit l'adresse partagée (url, ou dans le texte), retrouve le produit dans les mêmes fichiers partagés que l'extension
// (rien n'est envoyé : le fichier couvre des dizaines de produits) et ouvre sa fiche. Sinon, une recherche sur le titre.
type Etat = { k: "cherche" } | { k: "inconnu"; titre: string } | { k: "vide" };
// nl : site néerlandais, transmis par la page (src/lib/langue.ts lit des fichiers : il ne peut pas venir dans le navigateur).
export default function Partager({ nl }: { nl: boolean }) {
  const [e, setE] = useState<Etat>({ k: "cherche" });
  useEffect(() => {
    const q = new URLSearchParams(location.search), texte = `${q.get("url") ?? ""} ${q.get("text") ?? ""}`;
    const url = texte.match(/https?:\/\/\S+/)?.[0] ?? "", titre = (q.get("title") ?? "").trim();
    const cle = url ? cleAdresse(url) : null;
    if (!cle) { setE(url || titre ? { k: "inconnu", titre } : { k: "vide" }); return; }
    fetch(fichierAdresse(cle)).then((r) => r.json()).then((f) => {
      const x = f?.p?.[empreinte(cle)];
      if (x) location.replace(lienFiche(x, nl).replace(/^https:\/\/[^/]+/, "").replace("utm_source=extension", "utm_source=partage"));
      else setE({ k: "inconnu", titre });
    }).catch(() => setE({ k: "inconnu", titre }));
  }, []);
  if (e.k === "cherche") return <p>Je cherche ce produit dans nos relevés…</p>;
  if (e.k === "inconnu") return <><p>Nous ne suivons pas encore ce produit.</p>{e.titre && <p><a className="btn" href={`/produits/?q=${encodeURIComponent(e.titre.slice(0, 80))}`}>Chercher « {e.titre.slice(0, 60)} »</a></p>}</>;
  return <><p>Depuis une fiche produit dans le navigateur de votre téléphone, touchez « Partager », puis « QuandAcheter » : vous arrivez sur son historique de prix et les autres magasins.</p>
    <p>Magasins reconnus : {MAGASINS.map((m) => m.nom).join(", ")}.</p></>;
}
