// Soldes en France : dates à part publiées pour chaque édition (« <année>-hiver », « <année>-ete »), lues par /fr/soldes/ et /fr/soldes/dates/.
// Seulement les dates de début annoncées par l'administration, jamais déduites. Une édition absente : pas de dates à part affichées, seulement la règle nationale.
// Dans src/app/fr/ : absent du site néerlandais (scripts/nl.mjs). À compléter à chaque annonce (en général début décembre pour l'hiver, fin mai pour l'été).
export type ExceptionFr = { lieux: string; from: string; note?: string };
export const EXCEPTIONS_FR: Record<string, { source: string; maj: string; l: ExceptionFr[] }> = {
  "2027-hiver": { source: "https://www.service-public.gouv.fr/particuliers/actualites/A17952", maj: "2026-12-09", l: [
    { lieux: "Meurthe-et-Moselle, Meuse, Moselle et Vosges", from: "2027-01-04" },
    { lieux: "Guadeloupe", from: "2027-01-02" },
    { lieux: "Saint-Pierre-et-Miquelon", from: "2027-01-20" },
    { lieux: "Saint-Barthélemy et Saint-Martin", from: "2027-05-01" },
    { lieux: "La Réunion", from: "2027-09-04", note: "ses soldes d’été commencent avant, le samedi 6 février 2027" }] },
};
export const exceptionsFr = (s: { id: string; from: string }) => EXCEPTIONS_FR[`${s.from.slice(0, 4)}-${s.id}`] ?? null;
