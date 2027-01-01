// Une page fermée aux moteurs ne déclare pas de hreflang (Google ignore la paire et y voit une contradiction) : 340 pages belges et bien plus de
// fiches néerlandaises le faisaient le 1/01/2027. L'adresse jumelle reste dans la page, sous un nom que seuls nos scripts lisent
// (<meta name="page-nl">, « page-fr-BE », « page-fr-FR » : app/layout.tsx, SUIVRE, et public/france.js) : le visiteur change toujours de langue.
type Meta = { robots?: { index: boolean; follow: boolean }; alternates: { languages?: Record<string, string> }; other?: Record<string, string> };
export function coherent<M extends Meta>(m: M): M {
  const l = m.alternates.languages; if (!l || m.robots?.index !== false) return m;
  const { languages: _, ...alternates } = m.alternates;
  return { ...m, alternates, other: { ...Object.fromEntries(Object.entries(l).filter(([h]) => h !== "x-default").map(([h, u]) => [`page-${h}`, u])), ...m.other } };
}
