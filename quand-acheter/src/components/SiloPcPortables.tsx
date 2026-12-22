import Courbe30 from "@/components/Courbe30";
import Legende from "@/components/Legende";
import { indexee } from "@/lib/indexee";
import Facts from "@/components/Facts";
import { rond } from "@/lib/data";
import { GUIDES } from "@/lib/guides";
import { members, type Family } from "@/lib/families";
import { fenetreCourte, le, plage } from "@/lib/soldes-silo";
import { chiffresFamille, chiffresRayon, DEP_FILLE, DEP_MERE, depuisMois, duRayon, estFille, filles, nomMois, rentreeNovembre, S30_MIN, type Bande, type Chiffres, type Depuis } from "@/lib/pc-silo";
// Silo « PC portables » (lib/pc-silo) : bloc de données de la page mère (rayon) et de chaque fille (famille), chiffres recalculés à chaque publication.
const GUIDE = "ordinateur-portable-black-friday-ou-rentree";
const pc = (x: number, n: number) => `${n ? Math.round((x / n) * 100) : 0} %`;
const signe = (x: number) => `${x < 0 ? "−" : "+"}${Math.round(Math.abs(x) * 100)} %`;
const nb = (x: number) => x.toLocaleString("fr-BE");
const borne = (b: Bande) => b.a === 0 ? `Moins de ${nb(b.b)} €` : b.b === Infinity ? `Plus de ${nb(b.a)} €` : `${nb(b.a)} à ${nb(b.b)} €`;
// Répartition des prix du jour par bande : une barre par bande, la part de la page à côté de celle de tout le rayon ; chaque bande mène à sa page « meilleur … entre a et b € ».
function Bandes({ c, r, nom }: { c: Chiffres; r?: Chiffres; nom: string }) {
  const max = Math.max(1, ...c.bandes.map((b) => b.n));
  return (<div className="qa-wrap" tabIndex={0} role="group" aria-label={`Prix du jour : ${nom}`}><table className="qa-table sd-c sd-t qa-et"><Legende t={`Prix du jour : ${nom}`} /><thead><tr><th scope="col">Prix du jour</th><th scope="col">Modèles en stock</th>{r && <th scope="col">Tous les portables</th>}</tr></thead><tbody>
    {c.bandes.map((b, i) => <tr key={b.a}><th scope="row">{b.path ? <a href={b.path}>{borne(b)}</a> : borne(b)}</th>
      <td data-l="Modèles en stock"><span aria-hidden="true" style={{ display: "inline-block", height: 10, width: `${Math.round((b.n / max) * 120)}px`, marginRight: 10, borderRadius: 5, background: "var(--good)", verticalAlign: "middle" }} />{b.n} <small>({pc(b.n, c.stock)})</small></td>
      {r && <td data-l="Tous les portables"><small>{pc(r.bandes[i]?.n ?? 0, r.stock)}</small></td>}</tr>)}</tbody></table></div>);
}
// Plus bas relevé pendant le dernier mois favorable contre le prix du jour (même magasin) : rien sous le seuil. Titre fidèle à la fenêtre réellement relevée.
function Mois({ d, fille }: { d: Depuis; fille?: boolean }) {
  const m = `${nomMois(d.mois)} ${d.an}`, plein = d.debut.endsWith("-01");
  if (!d.ok) return null;
  const titre = plein ? `Depuis ${m}, ${fille ? "un de ses mois favorables" : "un mois favorable"}` : d.debut === d.fin ? `Depuis notre relevé du ${le(d.fin)}` : `Depuis nos relevés du ${plage(d.debut, d.fin)} ${d.an}`;
  return (<><h3>{titre}</h3><Facts items={[{ l: "Modèles comparés", v: nb(d.n) }, { l: "Moins chers aujourd’hui", v: `${nb(d.moins)} (${pc(d.moins, d.n)})` }, { l: "Au même prix (à 1 % près)", v: `${nb(d.egal)} (${pc(d.egal, d.n)})` }, { l: "Plus chers aujourd’hui", v: `${nb(d.plus)} (${pc(d.plus, d.n)})` }]} />
    <p className="muted">{plein ? `Même magasin : prix du ${le(d.jour)} comparé au plus bas relevé en ${m}.` : `Même magasin : prix du ${le(d.jour)} comparé au plus bas relevé du ${d.debut === d.fin ? le(d.fin) : `${plage(d.debut, d.fin)} ${d.an}`} (nos relevés quotidiens de ${m} commencent le ${le(d.debut)}).`}</p></>);
}
// Chiffres des 30 jours (lib/soldes-silo, stats30), avec la vraie fenêtre de référence tant que nos relevés couvrent moins de 25 jours.
function Trente({ c }: { c: Chiffres }) {
  const s = c.s30; if (s.n < S30_MIN) return null;
  const ref = fenetreCourte(s.depuis, s.jour) ? `leur plus bas relevé depuis le ${le(s.depuis)}` : "leur plus bas des 30 jours";
  return <Facts items={[{ l: "Modèles suivis depuis 14 jours", v: nb(s.n) }, { l: `Sous ${ref}`, v: `${nb(s.sous)} (${pc(s.sous, s.n)})` }, { l: "Au plus bas, après une baisse", v: `${nb(s.apresBaisse)} (${pc(s.apresBaisse, s.n)})` }, { l: "Prix stables, sans baisse", v: `${nb(s.stables)} (${pc(s.stables, s.n)})` }]} />;
}
const guide = () => GUIDES.find((g) => g.slug === GUIDE);
// Page mère : le rayon entier, ses familles (filles), la rentrée contre novembre et le dernier mois favorable contre aujourd'hui.
export function MerePc({ mois }: { mois: number[] }) {
  const r = chiffresRayon(), d = depuisMois(duRayon(), mois, DEP_MERE), rn = rentreeNovembre(duRayon()), g = guide();
  const l = filles().map((f) => ({ f, c: chiffresFamille(f, members(f)) })).filter((x) => x.c.stock > 0);
  if (!r.stock) return null;
  return (<section aria-labelledby="pc-silo"><h2 id="pc-silo">PC portable : acheter maintenant ou attendre{"\u00a0"}?</h2>
    {d && <Mois d={d} />}
    {rn.ok && <><h3>Rentrée ou novembre</h3><Facts items={[{ l: `Modèles relevés à la rentrée ${rn.an} et en novembre`, v: nb(rn.n) }, { l: "Moins chers en novembre", v: `${nb(rn.novembre)} (${pc(rn.novembre, rn.n)})` }, { l: "Moins chers à la rentrée", v: `${nb(rn.rentree)} (${pc(rn.rentree, rn.n)})` }, ...(rn.mediane !== null ? [{ l: "Écart médian de novembre", v: signe(rn.mediane) }] : [])]} /></>}
    {l.length > 0 && <><h3>Par usage et par marque</h3><div className="qa-wrap" tabIndex={0} role="group" aria-label="PC portables par usage et par marque"><table className="qa-table sd-c sd-t qa-et"><Legende t="PC portables par usage et par marque" /><thead><tr><th scope="col">Famille</th><th scope="col">Modèles en stock</th><th scope="col">Prix médian</th><th scope="col">Sous leur référence</th><th scope="col">Revenus à leur plus bas</th></tr></thead><tbody>
      {l.map(({ f, c }) => <tr key={f.slug}><th scope="row">{indexee(f) ? <a href={`/quand-acheter/${f.slug}/`}>{f.name}</a> : f.name}</th><td data-l="Modèles en stock">{c.stock}{c.min != null && <small>{`dès ${rond(c.min)}`}</small>}</td><td data-l="Prix médian">{c.mediane != null ? rond(c.mediane) : "–"}</td>{c.s30.n >= S30_MIN ? <><td data-l="Sous leur référence">{c.s30.sous}<small>{`sur ${c.s30.n} suivis`}</small></td><td data-l="Revenus à leur plus bas">{c.s30.apresBaisse}</td></> : <><td data-l="Sous leur référence">–</td><td data-l="Revenus à leur plus bas">–</td></>}</tr>)}</tbody></table></div>
      <p className="muted">{`Un modèle compté une fois, à son prix le plus bas en stock tous magasins confondus. Référence : plus bas relevé dans les 30 jours précédents, ou depuis le début de nos relevés s’ils sont plus récents. Sous leur référence : au moins 1 % en dessous. Revenus à leur plus bas : à ce niveau après un prix plus haut. Une famille peut en recouper une autre (un Chromebook Lenovo est aussi un PC portable Lenovo).`}</p></>}
    <h3>Les prix du jour, par budget</h3><Bandes c={r} nom="ordinateurs portables" />
    <Trente c={r} />
    {g && <div className="chips"><a href={`/guides/${g.slug}/`}>{g.short}</a></div>}</section>);
}
// Page fille : la famille face au rayon (prix médian, bandes de prix), ses chiffres des 30 jours, son dernier mois favorable et une vraie baisse en courbe.
export function FillePc({ f }: { f: Family }) {
  if (!estFille(f)) return null;
  const ps = members(f), c = chiffresFamille(f, ps), r = chiffresRayon(), d = depuisMois(ps, f.months, DEP_FILLE), g = guide(); if (!c.stock) return null;
  const ecart = c.mediane !== null && r.mediane ? c.mediane / r.mediane - 1 : null;
  return (<section aria-labelledby="pc-fille"><h2 id="pc-fille">{`${f.name} : les prix relevés`}</h2>
    <Facts items={[{ l: "Modèles suivis", v: nb(c.modeles) }, { l: "En stock aujourd’hui", v: nb(c.stock) }, ...(c.mediane !== null ? [{ l: "Prix médian en stock", v: rond(c.mediane) }] : []), ...(ecart !== null ? [{ l: "Face à tous les portables", v: Math.abs(ecart) < 0.01 ? "même prix médian" : `${signe(ecart)} sur le prix médian` }] : [])]} />
    <h3>{`Prix du jour : ${f.name} face à tous les portables`}</h3><Bandes c={c} r={r} nom={f.name} />
    <Trente c={c} />
    {d && <Mois d={d} fille />}
    {c.exemple && <Courbe30 r={c.exemple} cas="vraie" />}
    {g && <div className="chips"><a href={`/guides/${g.slug}/`}>{g.short}</a></div>}</section>);
}
