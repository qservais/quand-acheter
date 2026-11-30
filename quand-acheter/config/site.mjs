// Réglages globaux. SITE_URL et les identifiants d'affiliation se règlent via variables d'environnement Cloudflare Pages.
export const SITE_NAME = "QuandAcheter";
export const SITE_URL = process.env.SITE_URL || "https://quandacheter.com";
export const CONTACT_EMAIL = "quent.servais@gmail.com";
// Mesure d'audience (identifiants publics, visibles dans chaque page).
export const GTM_ID = "GTM-NL83PSCW", GA_ID = "G-GRNTTYKV12";
