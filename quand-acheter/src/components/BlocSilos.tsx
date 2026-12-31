import AxePrix from "@/components/AxePrix";
import Facts from "@/components/Facts";
import Legende from "@/components/Legende";
import CycleAnnee, { type Phase, type Repere } from "@/components/CycleAnnee";
import TechTailles from "@/components/facings/tech-tailles";
import { eur, type Product } from "@/lib/data";
import { best } from "@/lib/offers";
import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
import { nextBlackFriday, nextSales, sales } from "@/lib/events";
import { members, ouverture, OUVERTURE, type Family } from "@/lib/families";
import { auPlusBas, BAISSE, ces, chiffres, estTv, paires, PHASES, rayonTv, type GroupePaires } from "@/lib/tv-silo";
import { offreFiable } from "@/lib/prix-fiable";
import { estApple, generations, generationsIphone, lignesDe, pairesMac, rumeurs, RYTHME, suivies, type Vue } from "@/lib/apple";
import { go } from "@/lib/facings/tech/lire";
// Blocs de données des silos « quand acheter » TV et Apple (docs/seo/2026-12-17-silos-quand-acheter.md) : un visuel et des chiffres propres à chaque page,
// calculés à chaque publication sur les prix relevés. Pages en français seulement (site belge et variante France) : rien sur le site néerlandais.
const JOUR = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const le = (d: string) => d ? JOUR.format(new Date(d)).replace(/^1 /, "1er ") : "";
const court = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" });
const p100 = (x: number) => `${Math.round(Math.abs(x) * 100)} %`;
const fr = () => LANGUE === "fr";
// Variante France : ces blocs lisent les relevés belges ; le titre le dit (la page parle, elle, des offres livrées en France).
const ICI = (PAYS as string) === "FR" ? " en Belgique" : "";
const nb = (n: number, s: string, pl = `${s}s`) => `${n} ${n > 1 ? pl : s}`;

// Fourchette du jour : un point par fiche en stock à prix fiable (lib/prix-fiable), à l'échelle du prix ; en vert, les modèles au plus bas relevé après une baisse ; le trait, la médiane.
// Toujours sur l'ensemble qui fait les chiffres de la page (TV : chiffres().ps ; Apple : générations suivies), pour que les bornes et les chiffres clés concordent.
function Fourchette({ ps, label }: { ps: Product[]; label: string }) {
  const l = ps.filter((p) => offreFiable(p)).map((p) => ({ p, x: best(p).price, bas: auPlusBas(p) })); if (l.length < 4) return null;
  const a = Math.min(...l.map((y) => y.x)), b = Math.max(...l.map((y) => y.x)), w = (x: number) => `${b > a ? ((x - a) / (b - a)) * 96 + 2 : 50}%`, m = l.map((y) => y.x).sort((x, y) => x - y)[l.length >> 1];
  return (<figure className="fq" aria-label={label}><div className="fq-bar">{l.map((y) => <i key={y.p.id} className={y.bas ? "bas" : undefined} style={{ left: w(y.x) }} />)}<u style={{ left: w(m) }} /></div>
    <div className="fq-ech"><span>{eur(a)}</span><span>médiane {eur(m)}</span><span>{eur(b)}</span></div><figcaption className="muted">{label}. En vert : au plus bas relevé, après une baisse d’au moins {p100(BAISSE)}.</figcaption></figure>);
}
// Historique court : la page le dit, avec la date du premier relevé, et reste hors index (lib/families, ouverture).
function Honnete({ f }: { f: Family }) {
  const o = ouverture(f); if (o.ok) return null;
  return <p className="stat">Prix relevés chaque jour depuis le {le(o.releves)}{o.debut && o.debut < o.releves ? <> (premier prix connu le {le(o.debut)})</> : null} : {nb(o.longs, "fiche est suivie", "fiches sont suivies")} par nos relevés depuis {OUVERTURE.jours} jours ou plus. Trop tôt pour juger les baisses de cette gamme ; cette page s’affinera à chaque relevé.</p>;
}

// Mois favorables écrits à la main (config) : un repère habituel, jamais présenté comme un constat de nos relevés.
export const REPERE = "repère habituel, pas encore mesuré par nos relevés";
// Réponse d'une famille sans son préfixe « Repère habituel, pas encore mesuré par nos relevés : », là où la mention est déjà dite juste à côté
// (sous le titre, cartes du hub) ; la suite reprend sa majuscule. Le motif reconnaît aussi les deux tournures du site néerlandais.
export const sansRepere = (t: string) => { const x = t.replace(/^(?:Repère habituel|Gebruikelijke? richt(?:punt|lijn))[^:.]{0,70}: /i, ""); return x === t ? t : x[0].toUpperCase() + x.slice(1); };
// Ailleurs que sous le calendrier des mois, la précaution n'est pas répétée : « Repère habituel : … » suffit à dire que ce n'est pas une mesure.
export const repereCourt = (t: string) => t.replace(/(Repère habituel|Gebruikelijke? richt(?:punt|lijn))[^:.]{0,70}?(\s?: )/i, "$1$2");
// Le chiffre des paires, toujours avec ce qu'il compte (nombre de paires, marques, technologie, séries) et ses années réelles.
const ecartPaires = (g: GroupePaires) => <>sur {g.texte} vendues dans les deux gammes à la même taille, la gamme {g.a0} coûte en médiane {p100(g.mediane!)} {g.mediane! < 0 ? "de moins" : "de plus"} que la {g.a1}</>;

// ——— Silo TV ———
// Réponse directe en tête de la mère : verdict du mois, daté, et ce que les relevés montrent aujourd'hui.
export function TvVerdict() {
  if (!fr()) return null;
  // Le verdict du mois (mois saisis à la main) est déjà dans la ligne au-dessus, libellé « repère habituel » : ici, seulement ce que les relevés mesurent.
  const r = rayonTv(), pr = paires(), g = pr.principal, s = nextSales(), y = Number(s.from.slice(0, 4)), c = ces(y);
  return (<p className="lead">Mesuré au {le(r.jour)}{"\u00a0"}: {r.bas.length} des {r.suivis} téléviseurs suivis depuis au moins 14 jours sont à leur plus bas relevé après une baisse{r.stables > 0 && <>, {r.stables} autres ont un prix stable, sans baisse</>}
    {pr.ok && g && g.mediane !== null && <> ; {ecartPaires(g)}</>}.
    {s.from.slice(5, 7) === "01" && <> Les soldes commencent le {court(s.from)}{c && <>, le CES présente les modèles {y} du {Number(c[0].slice(8))} au {court(c[1])}</>}.</>}</p>);
}
// Cycle de l'année et chiffres du rayon : section « pourquoi » de la mère.
export function TvCycle() {
  if (!fr()) return null;
  const r = rayonTv(), pr = paires(), g = pr.principal, now = new Date(), y = now.getUTCMonth() === 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear(), c = ces(y), bf = nextBlackFriday(), s = sales(y);
  const phases: Phase[] = [...PHASES.map((p) => ({ ...p, vente: p.nom === "Black Friday" })), { mois: [1], nom: "Soldes", texte: "Fins de série", vente: true, bas: true }, { mois: [7], nom: "Soldes", texte: "Fins de série", vente: true, bas: true }];
  const reperes: Repere[] = [...(c ? [{ texte: `CES ${y} : du ${Number(c[0].slice(8))} au ${le(c[1])}` }] : []), { texte: `Soldes d’hiver : du ${court(s[0].from)} au ${le(s[0].to)}` }, { texte: `Black Friday : ${le(bf)}` }];
  // Le nombre de téléviseurs en stock est celui de la page (en tête et « En stock ») : pas de troisième compte ici.
  return (<section aria-labelledby="tv-cy"><h2 id="tv-cy">Le cycle des téléviseurs, et ce que montrent nos relevés</h2>
    <CycleAnnee phases={phases} reperes={reperes} label="Cycle habituel des fabricants (repère général, pas une mesure de nos relevés) et dates calculées ; le mois en cours est encadré." />
    <Facts items={[{ l: "Au plus bas après une baisse", v: `${r.bas.length} sur ${r.suivis} suivis depuis 14 jours` }, { l: "Prix stable, sans baisse", v: r.stables }, ...(r.an ? [{ l: `Téléviseurs ${r.an} en stock, chaque taille compte`, v: r.deLAnnee }, { l: `Téléviseurs ${r.an - 1} en stock, chaque taille compte`, v: r.avant }] : []),
      ...(pr.ok && g && g.mediane !== null ? [{ l: `Gamme ${g.a0} contre ${g.a1}`, v: `${g.mediane < 0 ? "−" : "+"}${p100(g.mediane)} en médiane, ${g.texte}` }] : []), { l: "Relevés chaque jour depuis le", v: le(r.depuis) }]} />
    {pr.ok && PAYS === "BE" && <p className="all"><a href="/guides/tv-attendre-ces-nouveaux-modeles/">Le calendrier des nouveaux modèles et l’écart série par série</a></p>}</section>);
}
// Fille TV (taille, marque, OLED) : fourchette du jour, plus bas relevé, modèles au plus bas, sur le même ensemble de fiches ; gabarit des tailles de la fille.
function TvFille({ f }: { f: Family }) {
  const c = chiffres(members(f)), pr = paires().l.filter((x) => f.pouces ? x.taille === f.pouces : f.slug === "tv-oled" ? /OLED/.test(x.serie) || /oled/i.test(x.nouveau.p.name) : new RegExp(`^${x.marque}$`, "i").test(f.name.replace(/^TV /, "")));
  if (!c.n) return null;
  return (<section aria-labelledby="qa-tv"><h2 id="qa-tv">{f.name} : ce que montrent nos relevés</h2>
    <Facts items={[{ l: "En stock", v: c.n }, ...(c.min != null ? [{ l: "Prix du jour", v: <>{eur(c.min)} à {eur(c.max!)}</> }, { l: "Prix médian", v: eur(c.mediane!) }] : []),
      ...(c.plusBas ? [{ l: "Plus bas relevé", v: <><a href={`/produit/${c.plusBas.f.slug}/`}>{eur(c.plusBas.prix)}</a> <small>le {le(c.plusBas.d)}</small></> }] : []), { l: "Au plus bas après une baisse", v: `${c.bas.length} sur ${c.suivis} suivis depuis 14 jours` }, ...(c.stables ? [{ l: "Prix stable, sans baisse", v: c.stables }] : [])]} />
    <Fourchette ps={c.ps} label={`Prix du jour des ${f.name} en stock, du moins cher au plus cher`} />
    {!f.pouces && <TechTailles cat="televiseurs" ps={c.ps} />}
    {c.bas.length > 0 && <><h3>Au plus bas relevé aujourd’hui, après une baisse</h3><ul>{c.bas.slice(0, 6).map((p) => <li key={p.id}><a href={`/produit/${p.slug}/`}>{p.name}</a> : {eur(best(p).price)}</li>)}</ul></>}
    {pr.length > 0 && <><h3>Gamme de l’année ou précédente ?</h3><ul>{pr.map((x) => <li key={x.cle}>{x.marque} {x.serie} {x.taille}″ : <a href={`/produit/${x.ancien.p.slug}/`}>{x.ancien.y}</a> à {eur(x.ancien.prix)}, <a href={`/produit/${x.nouveau.p.slug}/`}>{x.nouveau.y}</a> à {eur(x.nouveau.prix)} ({x.ecart < 0 ? "−" : "+"}{p100(x.ecart)})</li>)}</ul></>}
    <Honnete f={f} /></section>);
}

// ——— Silo Apple ———
// Générations vues dans nos relevés : la plus récente encadrée, avec la date de son premier prix connu.
function Generations({ l, titre }: { l: Vue[]; titre: string }) {
  if (!l.length) return null;
  return (<><h3>{titre}</h3><ol className="ag" role="list">{l.map((g, i) => <li key={g.nom} className={i === l.length - 1 ? "neuf" : undefined}><b>{g.nom}</b><span>{g.des != null ? <>dès {eur(g.des)}</> : "indisponible"}</span>
    <small>vu sur le site depuis le {le(g.depuis)} · {nb(g.stock, "fiche")} en stock</small></li>)}</ol></>);
}
// Rumeurs, jamais présentées comme des faits : libellé, source, date de saisie ; masquées 120 jours après la saisie (config/apple-cycle.mjs).
function Rumeurs({ slugs }: { slugs: string[] }) {
  const l = rumeurs(slugs); if (!l.length) return null;
  return <div className="rum" role="note">{l.map((r) => <p key={r.texte}><em>Rumeur, non confirmé par Apple</em> ({r.quand}){" "}: {r.texte} <small>Source{" "}: {r.source}, noté le {le(r.saisie)}.</small></p>)}</div>;
}
// « Quand sort le prochain iPhone ? » (mère iPhone) : faits (rythme, générations vues) et rumeurs séparés, puis l'effet mesuré d'une sortie.
function ProchainIphone() {
  const g = generationsIphone(), d = g.at(-1);
  return (<section aria-labelledby="qa-next"><h2 id="qa-next">Quand sort le prochain iPhone{"\u00a0"}?</h2>
    <p><b>Ce que l’on sait</b>{" "}: Apple présente ses nouveaux iPhone chaque année en septembre ; un modèle d’entrée de gamme arrive parfois au printemps.{d && <> La génération la plus récente suivie sur le site est l’{d.nom}, vue depuis le {le(d.depuis)}, dès {d.des != null ? eur(d.des) : "–"} aujourd’hui{ICI}.</>}</p>
    <Rumeurs slugs={["iphone"]} />
    <CycleAnnee phases={RYTHME.map((r) => ({ ...r, vente: r.nom === "Septembre" }))} label="Mois habituels des annonces d’Apple (rythme général, pas une date annoncée)." />
    <Generations l={g} titre="Les générations suivies" /></section>);
}
// Courbe d'une génération : chaque jour relevé, le plus bas prix en stock à la capacité la plus vendue (archives comprises).
function CourbeGeneration({ v }: { v: Vue }) {
  const st = v.fiches.filter((p) => best(p).stock), cnt = new Map<number, number>(); for (const p of st) { const c = go(p.name, "smartphones"); if (c) cnt.set(c, (cnt.get(c) ?? 0) + 1); }
  const cap = [...cnt].sort((a, b) => b[1] - a[1])[0]?.[0]; if (!cap) return null;
  // Un jour connu seulement par des prix d'archive (avant nos relevés quotidiens) : la légende le dit.
  const jours = new Map<string, number>(), arch = new Set<string>(), nous = new Set<string>(); for (const p of v.fiches.filter((x) => go(x.name, "smartphones") === cap)) for (const h of p.history) if (h.s) { jours.set(h.d, Math.min(jours.get(h.d) ?? Infinity, h.p)); (h.a ? arch : nous).add(h.d); }
  // Le jour du dernier relevé, l'offre en stock d'un autre magasin compte aussi : la courbe finit au même prix que le « meilleur prix » du haut de page
  // (elle finissait à 1 032 € sous un meilleur prix affiché de 996,99 €).
  for (const p of st) if (go(p.name, "smartphones") === cap) { const o = best(p), dj = String(o.date).slice(0, 10); if (jours.has(dj)) { jours.set(dj, Math.min(jours.get(dj)!, o.price)); nous.add(dj); } }
  const pts = [...jours].sort((a, b) => a[0].localeCompare(b[0])); if (pts.length < 8) return null;
  const W = 640, H = 220, M = { g: 126, d: 12, h: 16, b: 40 }, t0 = Date.parse(pts[0][0]), t1 = Date.parse(pts.at(-1)![0]), ps = pts.map((x) => x[1]), lo = Math.min(...ps) * 0.97, hi = Math.max(...ps) * 1.03;
  const x = (d: string) => M.g + ((Date.parse(d) - t0) / Math.max(t1 - t0, 864e5)) * (W - M.g - M.d), y = (p: number) => M.h + (1 - (p - lo) / (hi - lo)) * (H - M.h - M.b);
  const d = pts.map(([dd, p], i) => `${i ? `H${x(dd).toFixed(1)}V` : `M${x(dd).toFixed(1)} `}${y(p).toFixed(1)}`).join(""), min = Math.min(...ps), cur = pts.at(-1)!;
  // Le dernier point vient d'une annonce trop peu suivie pour le « dès … » du haut de page (lib/prix-fiable) : la légende le dit.
  const isole = v.fiches.some((p) => go(p.name, "smartphones") === cap && p.history.some((h) => h.s && h.d === cur[0] && h.p === cur[1]) && !offreFiable(p));
  const capa = cap >= 1024 ? `${cap / 1024} To` : `${cap} Go`;
  return (<figure className="courbe30"><figcaption><b>{v.nom} {capa}</b>{" "}: le plus bas prix en stock du magasin de chaque fiche, chaque jour relevé{isole && ", annonces isolées comprises"}</figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${v.nom} ${capa} : ${eur(cur[1])} le ${le(cur[0])}, plus bas relevé ${eur(min)}`}><AxePrix ps={ps} y={y} g={M.g} w={W - M.d} /><path d={d} className="c30-prix" /><circle cx={x(cur[0])} cy={y(cur[1])} r="7" className="c30-ok" />
      <text x={M.g} y={H - 12} className="c30-t">{court(pts[0][0])} {pts[0][0].slice(0, 4)}</text><text x={W - M.d} y={H - 12} textAnchor="end" className="c30-t">{court(cur[0])}</text></svg>
    <ul className="c30-leg"><li>Le {court(cur[0])}{"\u00a0"}: <b>{eur(cur[1])}</b></li><li>Plus bas relevé{"\u00a0"}: <b>{eur(min)}</b></li><li>{pts.length} jours relevés{pts.some(([dd]) => arch.has(dd) && !nous.has(dd)) ? ", dont des prix d’archive avant nos relevés quotidiens" : ""}</li></ul></figure>);
}
// Fille Apple : générations, rumeurs de la gamme, écarts mesurés (Mac : même configuration ; iPhone et iPad : même capacité), courbe de la génération (iPhone).
function AppleFille({ f }: { f: Family }) {
  if (f.slug === "iphone") return <ProchainIphone />;
  const n = f.slug.match(/^iphone-(\d+)$/)?.[1];
  if (n) { const g = generationsIphone(), i = g.findIndex((x) => x.nom === `iPhone ${n}`), v = g[i]; if (!v) return null;
    const l = lignesDe("smartphones", /^iPhone/i).filter((x) => x.noeuds.some((y) => new RegExp(`^iPhone ${n}\\b`).test(y.nom)));
    return (<section aria-labelledby="qa-gen"><h2 id="qa-gen">Prix de l’iPhone {n}, génération par génération{ICI && ", prix belges"}</h2><CourbeGeneration v={v} />
      {l.length > 0 && <ul className="gn-l" role="list">{l.map((x) => <li key={x.nom}>{x.noeuds.map((y, k) => <span key={y.slug}>{k > 0 && " · "}<a href={`/produit/${y.slug}/`}>{y.nom}</a> {eur(y.prix)}{y.v && !x.v ? ` (${y.v})` : ""}</span>)}{x.v && ` (${x.v})`}{x.noeuds.at(-2)?.moins ? <> : la génération d’avant coûte <b>{eur(x.noeuds.at(-2)!.moins!)} de moins</b></> : !x.v ? <> : stockages différents, pas d’écart calculé</> : null}</li>)}</ul>}
      {i === g.length - 1 && <Rumeurs slugs={["iphone"]} />}<Honnete f={f} /></section>); }
  const g = generations(f.slug), mac = /^(macbook|imac|mac-mini)/.test(f.slug) ? pairesMac(f) : [], ip = f.slug.startsWith("ipad") ? lignesDe("tablettes", new RegExp(`^${f.name}\\b`, "i")) : [];
  // Fourchette sur les générations suivies seulement (lib/apple, suivies) : un vieux modèle d'un vendeur tiers n'en fait pas le bas.
  const ms = suivies(f.slug, members(f)).filter((p) => best(p).stock);
  if (!g.length && !mac.length && !ms.length) return null;
  return (<section aria-labelledby="qa-gen"><h2 id="qa-gen">{f.name} : générations et prix relevés{ICI}</h2>
    <Generations l={g} titre="Les générations suivies" />
    {mac.length > 0 && <><h3>Même configuration, puce d’avant ou nouvelle</h3><div className="qa-wrap" tabIndex={0} role="group" aria-label="Écarts entre générations de puce"><table className="qa-table sd-t qa-et"><Legende t="Écarts entre générations de puce" /><thead><tr><th scope="col">Configuration</th><th scope="col">Puce d’avant</th><th scope="col">Nouvelle puce</th><th scope="col">Écart</th></tr></thead><tbody>
      {mac.map((x) => <tr key={x.cle}><th scope="row">{x.cle}</th><td data-l="Puce d’avant"><a href={`/produit/${x.ancien.p.slug}/`}>{x.ancien.nom}</a> {eur(x.ancien.prix)}</td><td data-l="Nouvelle puce"><a href={`/produit/${x.nouveau.p.slug}/`}>{x.nouveau.nom}</a> {eur(x.nouveau.prix)}</td><td data-l="Écart">{x.ecart > 0 ? `${eur(x.ecart)} de plus` : x.ecart < 0 ? `${eur(-x.ecart)} de moins` : "même prix"}</td></tr>)}</tbody></table></div></>}
    {ip.length > 0 && <ul className="gn-l" role="list">{ip.map((x) => <li key={x.nom}>{x.noeuds.map((y, k) => <span key={y.slug}>{k > 0 && " · "}<a href={`/produit/${y.slug}/`}>{y.nom}</a> {eur(y.prix)}</span>)}{x.v && ` (${x.v})`}{x.noeuds.at(-2)?.moins ? <> : la génération d’avant coûte <b>{eur(x.noeuds.at(-2)!.moins!)} de moins</b></> : null}</li>)}</ul>}
    {ms.length >= 4 && <Fourchette ps={ms} label={`Prix du jour des ${f.name} en stock, toutes configurations des générations suivies`} />}
    <Rumeurs slugs={[f.slug]} /><Honnete f={f} /></section>);
}
// Bloc de données d'une page « quand acheter » d'une famille des silos.
export default function BlocSilos({ f }: { f: Family }) {
  if (!fr()) return null;
  if (estTv(f)) return <TvFille f={f} />;
  if (estApple(f.slug)) return <AppleFille f={f} />;
  return null;
}
// Questions propres aux mères du silo Apple (en plus des questions de la famille) : la requête de la page, pas celle d'une sœur.
export function faqSilo(f: Family): { q: string; a: string }[] {
  if (!fr()) return [];
  if (f.slug === "iphone") { const d = generationsIphone().at(-1), r = rumeurs(["iphone"]);
    return [{ q: "Quand sort le prochain iPhone ?", a: `Apple présente ses nouveaux iPhone chaque année en septembre ; un modèle d’entrée de gamme arrive parfois au printemps.${d ? ` La génération la plus récente suivie ici est l’${d.nom}, vue depuis le ${le(d.depuis)}.` : ""}${r.map((x) => ` Rumeur, non confirmé par Apple : ${x.texte} (${x.source}, noté le ${le(x.saisie)}).`).join("")}` }]; }
  if (f.slug === "macbook") return [{ q: "Quand acheter un Mac ?", a: "Pour un portable, les MacBook suivent le calendrier de cette page : génération précédente après l’arrivée d’une nouvelle puce, rentrée et novembre. L’iMac et le Mac mini ont leur propre page, avec leurs prix relevés." }];
  return [];
}
// Bloc de données des articles des silos (champ « donnees » des guides).
export function BlocGuideSilo({ id }: { id: "ces" | "iphone" }) {
  if (!fr() || PAYS !== "BE") return null;
  if (id === "iphone") { const g = generationsIphone(); return (<aside className="g-mid" aria-label="Nos relevés"><h2>iPhone : ce que montrent nos relevés</h2><Generations l={g} titre="Les générations suivies" /><Rumeurs slugs={["iphone"]} /><p className="all"><a href="/quand-acheter/iphone/">Quand acheter un iPhone : prix du jour</a></p></aside>); }
  const pr = paires(), g = pr.principal, now = new Date(), y = now.getUTCMonth() === 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear(), c = ces(y), s = sales(y)[0], bf = nextBlackFriday();
  // Angle propre au guide : le calendrier daté (CES, soldes, arrivée des gammes, Black Friday) ; le conseil « gamme précédente ou non » est celui de l'autre guide.
  const reperes: Repere[] = [...(c ? [{ texte: `CES ${y} : du ${Number(c[0].slice(8))} au ${le(c[1])}, annonce des gammes ${y}` }] : []), { texte: `Soldes d’hiver : du ${court(s.from)} au ${le(s.to)}` }, { texte: `Black Friday : ${le(bf)}` }];
  return (<aside className="g-mid" aria-label="Nos relevés"><h2>Le calendrier, et l’écart mesuré aujourd’hui</h2>
    <CycleAnnee phases={[...PHASES.map((p) => ({ ...p, vente: p.nom === "Black Friday" })), { mois: [1], nom: "Soldes", texte: "Fins de série", vente: true, bas: true }]} reperes={reperes} label="Cycle habituel des fabricants de téléviseurs (repère général) et dates publiées ou calculées ; le mois en cours est encadré." />
    {pr.ok && g && g.mediane !== null ? <Facts items={[{ l: "Paires comparées (même série, même taille)", v: g.texte }, { l: `Gamme ${g.a0} contre ${g.a1}`, v: `${g.mediane < 0 ? "−" : "+"}${p100(g.mediane)} en médiane` }, { l: "Écart le plus fort", v: `−${p100(Math.min(...g.l.map((x) => x.ecart)))}` }]} />
      : <p>Pas encore assez de séries vendues dans les deux générations ({nb(g?.n ?? 0, "paire")}) pour un chiffre honnête : le tableau se complète à chaque relevé.</p>}
    {pr.groupes.map((x) => <div key={`${x.a0}-${x.a1}`} className="qa-wrap" tabIndex={0} role="group" aria-label={`Paires ${x.a0} et ${x.a1}`}><table className="qa-table sd-t qa-et"><caption>{x.texte[0].toUpperCase() + x.texte.slice(1)}</caption><thead><tr><th scope="col">Série et taille</th><th scope="col">Gamme {x.a0}</th><th scope="col">Gamme {x.a1}</th><th scope="col">Écart</th></tr></thead><tbody>
      {x.l.map((z) => <tr key={z.cle}><th scope="row">{z.marque} {z.serie} {z.taille}″</th><td data-l={`Gamme ${x.a0}`}><a href={`/produit/${z.ancien.p.slug}/`}>{eur(z.ancien.prix)}</a></td><td data-l={`Gamme ${x.a1}`}><a href={`/produit/${z.nouveau.p.slug}/`}>{eur(z.nouveau.prix)}</a></td><td data-l="Écart">{z.ecart < 0 ? "−" : "+"}{p100(z.ecart)}</td></tr>)}</tbody></table></div>)}
    <p className="muted">Prix du jour, en stock, au moins cher des magasins suivis. Faut-il pour autant prendre la gamme d’avant{"\u00a0"}? <a href="/guides/televiseur-annee-precedente/">Notre guide sur le téléviseur de l’année précédente</a>.</p></aside>);
}
