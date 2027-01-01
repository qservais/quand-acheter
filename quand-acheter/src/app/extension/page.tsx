import { coherent, page as share } from "@/lib/share";
import { gaps } from "@/lib/collections";
import { meta } from "@/lib/data";
import { date } from "@/lib/market";
import { brief } from "@/lib/title";
import { AGE_MAX_JOURS, ECART_MIN_EUR, ECART_MIN_PART, MAGASINS, euros } from "../../../extension/src/commun.mjs";
import { STORE } from "../../../config/extension.mjs";
// Présentation de l'extension Chrome (extension/). Tant qu'elle n'est pas publiée (STORE vide) : noindex, hors sitemap, liée de nulle part.
export const metadata = coherent({ ...share({ title: "L’extension Chrome : un prix plus bas ailleurs, signalé sur la page du magasin", description: "Gratuite. Sur la page d’un produit chez Coolblue, DreamLand et d’autres magasins belges, elle signale si un autre magasin le vend moins cher. Sans compte, sans cookie, sans suivi.", path: "/extension/", img: "moins-cher" }), robots: { index: !!STORE, follow: true } });
const jours = (a: string, b: string) => (Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 864e5;
export default function Page() {
  const ids = new Set(MAGASINS.map((m) => m.id)), jour = meta().lastRun?.slice(0, 10) ?? new Date().toISOString().slice(0, 10);
  const parAdresse = MAGASINS.filter((m) => m.cle).map((m) => m.nom), parEan = MAGASINS.filter((m) => !m.cle).map((m) => m.nom);
  const et = (l: string[]) => l.length > 1 ? `${l.slice(0, -1).join(", ")} et ${l.at(-1)}` : l.join("");
  // Exemple réel : un écart du jour entre un magasin où l'extension s'active et un autre, assez frais pour qu'elle le montre.
  const l = gaps().filter((x) => ids.has(x.to.id) && x.pct <= 0.25 && jours(x.from.date, jour) <= AGE_MAX_JOURS && jours(x.to.date, jour) <= AGE_MAX_JOURS), ex = l[Math.floor(l.length / 2)];
  const nom = (o: { id: string; name: string }) => o.id === "bol" ? "bol" : o.name, carte = ex ? { chez: nom(ex.from), prix: ex.from.price, ecart: ex.gap } : { chez: "Coolblue", prix: 499, ecart: 30 };
  return (<article className="doc ext">
    <header><h1>L’extension Chrome</h1>
      <p className="muted">Sur la page d’un produit chez un magasin en ligne, elle vous dit si un autre magasin le vend moins cher. Pour Chrome et Microsoft Edge, sur ordinateur.</p>
      <div className="ext-go">{STORE ? <a className="btn" href={STORE} rel="noopener">Ajouter à Chrome</a> : <p>En cours de validation par le Chrome Web Store.</p>}<p className="muted">Gratuite, sans compte.</p></div>
    </header>
    <div className="doc-body">
      <section><h2>Ce qu’elle fait</h2>
        <ul><li>Sur la page d’un produit, elle lit le code EAN du produit et le prix affiché par le magasin.</li>
          <li>Elle compare ce prix aux prix que nous relevons chaque jour dans les autres magasins. La comparaison se fait dans votre navigateur.</li>
          <li>Si un autre magasin vend le même produit au moins {Math.round(ECART_MIN_PART * 100)} % et {ECART_MIN_EUR} € moins cher, en stock, avec un prix relevé il y a {AGE_MAX_JOURS} jours au plus, une petite carte apparaît en bas à droite de la page et l’écart s’affiche sur l’icône. Sinon, rien ne s’affiche.</li>
          <li>«&nbsp;Voir le comparatif&nbsp;» ouvre notre fiche du produit : tous les magasins, l’historique du prix et notre avis. «&nbsp;Ne plus montrer sur ce site&nbsp;» la fait taire sur ce magasin.</li></ul></section>
      <section><h2>À quoi ressemble la carte</h2>
        <figure className="ext-mq">
          <div className="ext-mq-p" aria-hidden="true"><i className="ext-mq-i" /><span className="ext-mq-l"><i /><i /><i /><b /></span>
            <div className="ext-mq-c"><p className="ext-mq-h"><span>Moins cher chez {carte.chez} : <b>{euros(carte.prix)}</b> (−{euros(carte.ecart)})</span><span className="ext-mq-x">×</span></p>
              <p className="ext-mq-a"><span>Voir le comparatif</span><small>Ne plus montrer sur ce site</small></p></div></div>
          <figcaption>{ex ? <>Exemple tiré de nos relevés du {date(jour)} : sur la page «&nbsp;{brief(ex.p.name, 60)}&nbsp;» de {nom(ex.to)}, à {euros(ex.to.price)}, la carte signale {nom(ex.from)} à {euros(ex.from.price)}.</> : "Exemple : la carte telle qu’elle s’affiche en bas à droite de la page du magasin."}</figcaption>
        </figure></section>
      <section><h2>Ce qu’elle ne fait pas</h2>
        <ul><li>Elle ne lit pas votre historique de navigation et ne s’active que sur les sites des magasins listés plus bas.</li>
          <li>Elle n’envoie l’adresse des pages que vous visitez ni à nous, ni à personne.</li>
          <li>Elle ne change aucun lien et aucun code promo des magasins. Ses liens mènent à nos fiches, jamais directement chez un magasin.</li>
          <li>Pas de compte à rebours, pas de «&nbsp;plus que 2 en stock&nbsp;» : seulement un écart de prix, quand il existe.</li></ul>
        <p>Elle est gratuite. Si vous achetez en partant d’une de nos fiches, le magasin peut nous verser une commission, comme partout sur le site. Le prix reste le même pour vous.</p></section>
      <section><h2>Sur votre téléphone</h2>
        <p>Chrome et Safari n’acceptent pas d’extension sur téléphone. À la place :</p>
        <ul><li><b>Android</b> : ouvrez quandacheter.com dans Chrome, menu ⋮ puis «&nbsp;Ajouter à l’écran d’accueil&nbsp;». Ensuite, sur une fiche produit d’un magasin, touchez «&nbsp;Partager&nbsp;» puis «&nbsp;QuandAcheter&nbsp;» : son historique de prix et les autres magasins s’ouvrent.</li>
          <li><b>iPhone</b> : dans l’app Raccourcis, créez un raccourci «&nbsp;QuandAcheter&nbsp;» affiché dans la feuille de partage, qui reçoit une URL et ouvre <code>https://quandacheter.com/partager/?url=</code> suivi de l’URL reçue. Depuis Safari, «&nbsp;Partager&nbsp;» puis «&nbsp;QuandAcheter&nbsp;».</li></ul></section>
      <section><h2>Les magasins reconnus</h2>
        <p>{et(parAdresse)}.</p>
        {parEan.length > 0 && <p>Aussi {et(parEan)}, quand la page donne le code EAN du produit : nous n’y relevons pas les prix, la page donne le sien et nos relevés donnent ceux des autres magasins.</p>}</section>
      <section><h2>Vie privée</h2>
        <p>Pour connaître les prix, l’extension télécharge sur quandacheter.com un fichier partagé, le même pour tout le monde, qui couvre des dizaines de produits : il ne nous dit pas quel produit vous regardez. La comparaison se fait ensuite dans votre navigateur.</p>
        <p>Pas de compte, pas de cookie, aucune mesure dans l’extension. Elle retient seulement, dans votre navigateur, les sites où vous avez choisi «&nbsp;Ne plus montrer sur ce site&nbsp;». La désinstaller efface tout. Le détail est dans notre <a href="/confidentialite/#extension">politique de confidentialité</a>.</p></section>
    </div>
  </article>);
}
