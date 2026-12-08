// Lettre hebdomadaire des plus fortes baisses, envoyée par Brevo.
// Identifiants Brevo non secrets (listes et modèles d'e-mail de confirmation) ; la clé d'API, elle, est un secret :
// BREVO_API_KEY dans Cloudflare (inscriptions), dans GitHub (envoi du jeudi) et sur le serveur OVH (alertes de baisse).
// Tant qu'une liste vaut 0, l'inscription est fermée dans cette langue et la page n'est pas indexée.
// rappel : liste et e-mail de confirmation des rappels « Me le rappeler en … » (functions/api/rappel.js, scripts/rappels.mjs).
// alerte : liste et e-mail de confirmation des alertes de baisse de prix (functions/api/alerte.js, scripts/alertes.mjs).
// 0 = alertes fermées ; identifiants affichés par scripts/brevo-preparer.mjs.
// Expéditeurs : domaines authentifiés dans Brevo (DKIM + DMARC) le 8 décembre 2026. Listes et modèles des alertes créés le 8 décembre 2026.
export const LETTRE = {
  fr: { liste: 4, modele: 1, expediteur: "lettre@quandacheter.com", rappel: { liste: 6, modele: 3 }, alerte: { liste: 8, modele: 5 } },
  nl: { liste: 5, modele: 2, expediteur: "nieuwsbrief@wanneerkopen.com", rappel: { liste: 7, modele: 4 }, alerte: { liste: 9, modele: 6 } },
};
