// /pilote : l'ancien tableau de bord a été fusionné dans l'admin. Renvoie vers /pilote/admin en gardant la requête
// (par exemple ?daisycon=ok) ; le navigateur garde l'ancre (#ventes…). Protégé par _middleware.js comme le reste du pilote.
export function onRequestGet({ request }) {
  const u = new URL(request.url);
  return new Response(null, { status: 302, headers: { Location: "/pilote/admin" + u.search, "Cache-Control": "no-store" } });
}
