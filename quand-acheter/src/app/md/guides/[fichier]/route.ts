// Chaque guide en Markdown, pour les assistants IA (idée « un fichier .md par page, relié par un sommaire ») :
// en-tête de données (titre, rayon, gammes liées, sources), puis le texte. Listés dans /llms.txt.
// Pas d'effet sur Google : ces fichiers portent « X-Robots-Tag: noindex » (public/_headers) et la page HTML reste la seule à référencer.
import { GUIDES } from "@/lib/guides";
import { SITE_URL } from "../../../../../config/site.mjs";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() { return GUIDES.map((g) => ({ fichier: `${g.slug}.md` })); }
const q = (s: string) => JSON.stringify(s);
export async function GET(_: Request, { params }: { params: Promise<{ fichier: string }> }) {
  const f = (await params).fichier, g = GUIDES.find((x) => `${x.slug}.md` === f)!;
  const liens = [
    ...(g.cat ? [`${SITE_URL}/meilleur-moment-pour-acheter/${g.cat}/`] : []),
    ...(g.familles ?? []).map((f) => `${SITE_URL}/quand-acheter/${f}/`),
  ];
  const md = [
    "---",
    `titre: ${q(g.title)}`,
    `page: ${SITE_URL}/guides/${g.slug}/`,
    `theme: ${q(g.topic)}`,
    `mis_a_jour: ${g.updated}`,
    ...(liens.length ? ["pages_liees:", ...liens.map((l) => `  - ${l}`)] : []),
    ...(g.sources.length ? ["sources:", ...g.sources.map((s) => `  - ${s.url}`)] : []),
    "---",
    "",
    `# ${g.title}`,
    "",
    g.answer,
    "",
    ...g.sections.flatMap((s) => [`## ${s.h}`, "", ...s.p.flatMap((p) => [p, ""])]),
    ...(g.sources.length ? ["## Sources", "", ...g.sources.map((s) => `- [${s.name}](${s.url})`), ""] : []),
  ].join("\n");
  return new Response(md, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
