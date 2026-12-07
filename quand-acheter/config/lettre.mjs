// Lettre hebdomadaire des plus fortes baisses, envoyée par Brevo.
// Identifiants Brevo non secrets (listes et modèles d'e-mail de confirmation) ; la clé d'API, elle, est un secret :
// BREVO_API_KEY dans Cloudflare (inscriptions) et dans GitHub (envoi du jeudi).
// Tant qu'une liste vaut 0, l'inscription est fermée dans cette langue et la page n'est pas indexée.
// rappel : liste et e-mail de confirmation des rappels « Me le rappeler en … » (functions/api/rappel.js, scripts/rappels.mjs).
// Expéditeurs : domaines authentifiés dans Brevo (DKIM + DMARC) le 8 décembre 2026.
export const LETTRE = {
  fr: { liste: 4, modele: 1, expediteur: "lettre@quandacheter.com", rappel: { liste: 0, modele: 0 } },
  nl: { liste: 5, modele: 2, expediteur: "nieuwsbrief@wanneerkopen.com", rappel: { liste: 0, modele: 0 } },
};
