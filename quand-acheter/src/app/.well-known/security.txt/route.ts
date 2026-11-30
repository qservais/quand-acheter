import { CONTACT_EMAIL, SITE_URL } from "../../../../config/site.mjs";
export const dynamic = "force-static";
// Échéance repoussée à chaque publication.
export function GET() { return new Response(`Contact: mailto:${CONTACT_EMAIL}\nExpires: ${new Date(Date.now() + 300 * 864e5).toISOString().slice(0, 10)}T00:00:00.000Z\nPreferred-Languages: fr, en\nCanonical: ${SITE_URL}/.well-known/security.txt\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } }); }
