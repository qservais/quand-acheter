import Ariane from "@/components/Ariane";
import Icon from "@/components/Icon";
import { crumbs, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
import { MONTHS, rond } from "@/lib/data";
import { moisDuCalendrier, rayonsParUnivers, UNIVERS, type Mois, type Phare } from "@/lib/calendrier";
import "./calendrier.css";
export const metadata = share({ title: "Quel est le meilleur moment pour acheter ? Calendrier mois par mois", description: "Le calendrier des meilleurs moments pour acheter TV, smartphones, ordinateurs, consoles et électroménager en Belgique.", path: "/calendrier/", img: "calendrier" });

const Maj = (s: string) => s[0].toUpperCase() + s.slice(1);
const u = (nom: string) => `u-${Math.max(0, UNIVERS.indexOf(nom))}`;
const lien = (slug: string) => `/meilleur-moment-pour-acheter/${slug}/`;

function Phares({ l, grand }: { l: Phare[]; grand?: boolean }) {
  return <ul className={`cal-phares${grand ? " grand" : ""}`}>{l.map((p) => <li key={p.slug}><a href={lien(p.slug)}>
    <img src={p.image} alt="" width={grand ? 96 : 52} height={grand ? 96 : 52} loading="lazy" decoding="async" />
    <span><b>{p.nom}</b><small>dès {rond(p.prix)}</small></span></a></li>)}</ul>;
}

function Repartition({ m, tout }: { m: Mois; tout?: boolean }) {
  const max = Math.max(1, ...m.parUnivers.map((x) => x.n)), l = tout ? m.parUnivers : m.parUnivers.slice(0, 5), reste = m.parUnivers.slice(l.length);
  return <><ul className="cal-rep">{l.map((x) => <li key={x.nom}><span><i className={u(x.nom)} />{x.nom}</span>
    <span className="cal-jauge"><i className={u(x.nom)} style={{ inlineSize: `${(100 * x.n) / max}%` }} /></span><b>{x.n}</b></li>)}</ul>
    {reste.length > 0 && <p className="cal-f-plus">+ {reste.reduce((a, x) => a + x.n, 0)} dans {reste.length} autre{reste.length > 1 ? "s" : ""} univers</p>}</>;
}

function Fiche({ m, grand }: { m: Mois; grand?: boolean }) {
  return <div className={grand ? "cal-fiche grand" : "cal-fiche"} role="group" aria-label={`${Maj(m.nom)} en détail`}>
    <p className="cal-f-t"><b>{Maj(m.nom)}</b>{m.evenements.length > 0 && <span>{m.evenements.join(" · ")}</span>}</p>
    {m.n === 11 && <p className="cal-f-n"><a href="/black-friday/">Black Friday : date et vraies promos</a></p>}
    {m.rayons.length ? <>
      <p className="cal-f-n"><b>{m.rayons.length}</b> rayon{m.rayons.length > 1 ? "s" : ""} au bon moment, par univers</p>
      <Repartition m={m} tout={grand} />
      {m.phares.length > 0 && <><p className="cal-f-n">À surveiller, prix du jour</p><Phares l={m.phares} grand={grand} /></>}
    </> : <p className="cal-f-n">Pas de période favorable : mieux vaut attendre un mois plus loin dans l’année.</p>}
  </div>;
}

export default function Page() {
  const now = new Date().getMonth() + 1, mois = moisDuCalendrier(), univers = rayonsParUnivers(), ici = mois[now - 1];
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(crumbs(["Calendrier"])) }} />
    <Ariane l={[["Calendrier", "/calendrier/"]]} />
    <h1 className="h-ic"><Icon id="calendrier" className="ic-xl" /><span>Quel mois acheter quoi ?</span></h1>
    <p className="lead cal-lead">Mois par mois, les rayons dont les prix sont habituellement au plus bas, et les grands rendez-vous des promotions en Belgique. Survolez ou touchez un mois pour le détail. Cartes à collectionner : <a href="/prochaines-sorties/">les prochaines sorties</a>.</p>
    <div className="calq">
      <nav className="cal-onglets" aria-label="Vues du calendrier"><a href="#annee">Année</a><a href="#rayons">Par rayon</a><a href="#ce-mois">Ce mois-ci</a></nav>

      <section id="annee" className="cal-vue cal-annee" aria-label="L’année mois par mois">
        <ol className="cal-grille">{mois.map((m) => <li key={m.n} tabIndex={0} className={`cal-m${m.n === now ? " now" : ""}${m.rayons.length ? "" : " calme"}`}>
          <h2>{Maj(m.nom)}{m.n === now && <small>ce mois-ci</small>}</h2>
          <p className="cal-ev">{m.evenements[0] ?? " "}</p>
          <p className="cal-n"><b>{m.rayons.length}</b> rayon{m.rayons.length > 1 ? "s" : ""} au bon moment</p>
          <span className="cal-barre" aria-hidden="true">{m.parUnivers.map((x) => <i key={x.nom} className={u(x.nom)} style={{ flexGrow: x.n }} />)}</span>
          <Fiche m={m} />
        </li>)}</ol>
        <ul className="cal-legende" aria-label="Couleurs des univers">{UNIVERS.map((nom) => <li key={nom}><i className={u(nom)} />{nom}</li>)}</ul>
      </section>

      <section id="rayons" className="cal-vue cal-rayons" aria-label="Les bons mois de chaque rayon">
        <div className="cal-table" tabIndex={0} role="group" aria-label="Tableau des rayons et des mois">
          <table><thead><tr><th scope="col">Rayon</th>{MONTHS.map((m, i) => <th key={m} scope="col" className={i + 1 === now ? "now" : undefined}><abbr title={m}>{Maj(m.slice(0, 3))}</abbr></th>)}</tr></thead>
            {univers.map((g) => <tbody key={g.nom}><tr className="cal-u"><th colSpan={13} scope="colgroup"><i className={u(g.nom)} />{g.nom}</th></tr>
              {g.rayons.map((r) => <tr key={r.slug}><th scope="row"><a href={lien(r.slug)}>{r.name}</a>
                {r.phare && <span className="cal-bulle" aria-hidden="true"><img src={r.phare.image} alt="" width={48} height={48} loading="lazy" decoding="async" /><span><b>{r.name}</b><small>Bons mois : {r.mois.map((x) => MONTHS[x - 1]).join(", ")}</small><small>Dès {rond(r.phare.prix)} aujourd’hui</small></span></span>}</th>
                {MONTHS.map((m, i) => { const on = r.mois.includes(i + 1); return <td key={m} className={`${on ? `on ${u(g.nom)}` : ""}${i + 1 === now ? " now" : ""}`}>{on ? <span className="sr">{m}</span> : null}</td>; })}</tr>)}
            </tbody>)}</table>
        </div>
      </section>

      <section id="ce-mois" className="cal-vue cal-ce-mois" aria-label="Ce mois-ci">
        <h2>{Maj(ici.nom)}, ce mois-ci</h2>
        <Fiche m={ici} grand />
        {ici.rayons.length > 0 && <div className="chips">{ici.rayons.map((c) => <a key={c.slug} href={lien(c.slug)}>{c.name}</a>)}</div>}
      </section>
    </div>
    <script src="/calendrier.js" defer />
  </>);
}
