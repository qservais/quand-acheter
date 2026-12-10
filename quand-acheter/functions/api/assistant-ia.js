// Assistant d'achat, version intelligente : Claude Haiku choisit trois modèles parmi les candidats envoyés par la page
// et écrit pourquoi. Il ne voit que nos relevés (nom, prix, magasin, baisse) : aucun prix ne vient de lui, et un modèle
// qu'il citerait sans qu'il soit dans la liste est rejeté. Sans clé (secret ANTHROPIC_API_KEY), la page garde le calcul sans IA.
// Limites : 20 questions par visiteur et par jour (empreinte d'IP salée chaque jour, comme demande.js), 3 000 par jour en tout.
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

const MAX_IP = 20, MAX_JOUR = 3000, MAX_OCTETS = 12000, MAX_CANDIDATS = 30;
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const rep = (status, body) => new Response(JSON.stringify(body), { status, headers: H });
const jour = () => new Date().toISOString().slice(0, 10);

const Choix = z.object({
  compris: z.string(),
  choix: z.array(z.object({ slug: z.string(), titre: z.string(), pourquoi: z.string() })),
});

async function empreinte(kv, ip) {
  const k = `sel:${jour()}`; let sel = await kv.get(k);
  if (!sel) { sel = [...crypto.getRandomValues(new Uint8Array(24))].map((x) => x.toString(16).padStart(2, "0")).join(""); await kv.put(k, sel, { expirationTtl: 2 * 86400 }); }
  const net = ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${sel}|${net}`));
  return `ia:${[...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}
const compter = async (kv, k, max) => { const n = Number(await kv.get(k)) || 0; if (n >= max) return false; await kv.put(k, String(n + 1), { expirationTtl: 2 * 86400 }); return true; };

const SYSTEME = {
  fr: `Tu es l'assistant d'achat de QuandAcheter, un site belge qui relève les prix chaque jour. Le visiteur décrit ce qu'il cherche ; tu reçois des modèles candidats tirés de nos relevés.
Choisis jusqu'à trois modèles DIFFÉRENTS parmi les candidats, et uniquement parmi eux (recopie leur slug exact) :
1. titre « Le meilleur choix » : celui qui répond le mieux à la demande (usage, taille, budget, marque) ;
2. titre « Moins cher, presque aussi bien » : nettement moins cher que le premier et encore adapté ; omets-le si aucun ne convient ;
3. titre « La meilleure affaire » : la plus forte baisse réelle (champ baisse) parmi ceux qui conviennent ; omets-le si aucune baisse.
Pour chaque choix, « pourquoi » : une phrase courte (moins de 20 mots), en français simple, qui relie le modèle à la demande. N'utilise que ce que disent le nom du produit et nos chiffres ; n'invente aucune caractéristique, aucun prix, aucun avis. Pas de superlatifs publicitaires.
« compris » : ce que tu as compris de la demande, en moins de 12 mots.
Si aucun candidat ne correspond, renvoie une liste vide.`,
  nl: `Je bent de koopassistent van WanneerKopen, een Belgische site die elke dag prijzen meet. De bezoeker beschrijft wat hij zoekt; je krijgt kandidaat-modellen uit onze metingen.
Kies maximaal drie VERSCHILLENDE modellen, alleen uit de kandidaten (neem hun slug exact over):
1. titel « De beste keuze »: past het best bij de vraag (gebruik, maat, budget, merk);
2. titel « Goedkoper, bijna even goed »: duidelijk goedkoper dan de eerste en nog geschikt; laat weg als er geen is;
3. titel « De beste deal »: de grootste echte prijsdaling (veld daling) onder de geschikte; laat weg als er geen daling is.
Per keuze « pourquoi »: één korte zin (minder dan 20 woorden), in eenvoudig Nederlands, die het model aan de vraag koppelt. Gebruik alleen wat de productnaam en onze cijfers zeggen; verzin geen kenmerken, prijzen of meningen.
« compris »: wat je van de vraag begreep, in minder dan 12 woorden.
Past geen enkele kandidaat, geef dan een lege lijst.`,
};

export async function onRequestPost({ request, env }) {
  try {
    if (!env.ANTHROPIC_API_KEY || !env.DEMANDES) return rep(503, { etat: "ferme" });
    if (request.headers.get("Origin") !== new URL(request.url).origin) return rep(403, { etat: "origine" });
    const brut = await request.text(); if (brut.length > MAX_OCTETS) return rep(413, { etat: "trop" });
    const d = JSON.parse(brut), q = String(d.q ?? "").slice(0, 300).trim(), rayon = String(d.rayon ?? "").slice(0, 80);
    const cands = (Array.isArray(d.candidats) ? d.candidats : []).slice(0, MAX_CANDIDATS).map((c) => ({
      slug: String(c.s ?? "").slice(0, 160), nom: String(c.n ?? "").slice(0, 160), prix: Number(c.p) || 0, magasin: String(c.m ?? "").slice(0, 40),
      prix_le_plus_bas_releve: !!c.bas, baisse_vs_prix_le_plus_haut: c.d ? `${Math.round(-Number(c.d) / 10)} %` : "0 %",
    })).filter((c) => c.slug && c.prix > 0);
    if (!q || cands.length < 2) return rep(400, { etat: "vide" });
    const kv = env.DEMANDES, ip = request.headers.get("CF-Connecting-IP") ?? "0.0.0.0";
    if (!(await compter(kv, `iajour:${jour()}`, MAX_JOUR)) || !(await compter(kv, `${await empreinte(kv, ip)}:${jour()}`, MAX_IP))) return rep(429, { etat: "limite" });

    const nl = env.LANGUE === "nl", client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 12_000 });
    const r = await client.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 2000,
      output_config: { effort: "low", format: zodOutputFormat(Choix) },
      system: SYSTEME[nl ? "nl" : "fr"],
      messages: [{ role: "user", content: `Rayon : ${rayon}\nDemande du visiteur : ${q}\n\nCandidats (JSON) :\n${JSON.stringify(cands)}` }],
    });
    if (r.stop_reason === "refusal" || !r.parsed_output) return rep(502, { etat: "rien" });
    const ok = new Set(cands.map((c) => c.slug)), vus = new Set();
    const choix = r.parsed_output.choix.filter((c) => ok.has(c.slug) && !vus.has(c.slug) && vus.add(c.slug)).slice(0, 3)
      .map((c) => ({ s: c.slug, titre: c.titre.slice(0, 60), pourquoi: c.pourquoi.slice(0, 200) }));
    return rep(200, { compris: r.parsed_output.compris.slice(0, 120), choix });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return rep(429, { etat: "occupe" });
    if (e instanceof Anthropic.APIError) return rep(502, { etat: "api", status: e.status });
    return rep(500, { etat: "erreur" });
  }
}
