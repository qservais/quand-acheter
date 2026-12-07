// Lettre hebdomadaire des plus fortes baisses, envoyée par Brevo.
// Identifiants Brevo non secrets (listes et modèles d'e-mail de confirmation) ; la clé d'API, elle, est un secret :
// BREVO_API_KEY dans Cloudflare (inscriptions) et dans GitHub (envoi du jeudi).
// Tant qu'une liste vaut 0, l'inscription est fermée dans cette langue et la page n'est pas indexée.
// Expéditeurs : domaines authentifiés dans Brevo (DKIM + DMARC) le 8 décembre 2026.
export const LETTRE = {
  fr: { liste: 0, modele: 0, expediteur: "lettre@quandacheter.com" },
  nl: { liste: 0, modele: 0, expediteur: "nieuwsbrief@wanneerkopen.com" },
};
