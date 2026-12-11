// Abonnés Brevo pour la page pilote (protégée par _middleware.js) : lettre, rappels et alertes, en français et en néerlandais.
// La clé (BREVO_API_KEY) ne quitte pas le Worker ; seuls les nombres de contacts par liste sont renvoyés.
import { LETTRE } from "../../config/lettre.mjs";
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (o) => new Response(JSON.stringify(o), { headers: H });
export async function onRequestGet({ env }) {
  if (!env.BREVO_API_KEY) return json({ configure: false });
  const n = async (id) => { const r = await fetch(`https://api.brevo.com/v3/contacts/lists/${id}`, { headers: { "api-key": env.BREVO_API_KEY, accept: "application/json" } });
    if (!r.ok) throw new Error(`Brevo ${r.status}`); const x = await r.json(); return Number(x.uniqueSubscribers ?? x.totalSubscribers) || 0; };
  try {
    const l = {};
    for (const [lg, c] of Object.entries(LETTRE)) l[lg] = { lettre: await n(c.liste), rappels: await n(c.rappel.liste), alertes: await n(c.alerte.liste) };
    return json({ configure: true, maj: new Date().toISOString(), ...l });
  } catch (e) { return json({ configure: true, erreur: String(e.message ?? e) }); }
}
