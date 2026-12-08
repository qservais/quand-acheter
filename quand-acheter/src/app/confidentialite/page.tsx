import { page as share } from "@/lib/share";
import { CONTACT_EMAIL, SITE_NAME } from "../../../config/site.mjs";
import Doc from "@/components/Doc";
export const metadata = share({ title: "Politique de confidentialité", path: "/confidentialite/", img: "accueil" });
export default function Page() {
  return (<Doc title="Politique de confidentialité" note={<>Mise à jour le <time dateTime="2026-12-09">9 décembre 2026</time></>}>
    <section><h2>Le site</h2>
    <p>{SITE_NAME} ne demande aucun compte, ne dépose pas de cookie et n’affiche pas de publicité.
      Le site est hébergé par Cloudflare, qui traite des données techniques (dont l’adresse IP) pour livrer les pages et les protéger.
      Les images des produits peuvent être chargées depuis les serveurs des marchands, qui reçoivent alors votre adresse IP.</p></section>
    <section><h2>La mesure d’audience</h2>
    <p>Le site compte ses visites avec Cloudflare Web Analytics, sans cookie et sans rien enregistrer sur votre appareil.
      Cloudflare reçoit la page vue, la page d’où vous venez, le pays, le type d’appareil et de navigateur et le temps de chargement ; nous ne voyons que des totaux.
      Quand vous cliquez vers un marchand, nous notons seulement le jour, la page, le marchand et l’endroit du bouton, sans adresse IP ni identifiant, pour savoir quelles pages sont utiles.</p>
    <p>Pour améliorer le site, nous comptons aussi, sans cookie, sans identifiant et sans rien enregistrer sur votre appareil, les zones de la page où l’on clique, jusqu’où l’on fait défiler, le temps passé et le type d’écran : seulement des totaux par jour, gardés 90 jours, et rien du tout si votre navigateur demande à ne pas être suivi (« Do Not Track » ou « Global Privacy Control »).</p>
    <p>Quand vous arrivez sur le site, nous comptons aussi, de la même façon, si vous venez d’un de nos e-mails ou d’une de nos notifications, si le site est ouvert comme une application installée, ou si vous êtes venu sans passer par un autre site : ce sont seulement des totaux par jour, gardés 90 jours, et rien n’est lu ni enregistré sur votre appareil pour cela.</p></section>
    <section><h2>Mes produits</h2>
    <p>Si vous suivez un prix, la liste est gardée sur votre appareil seulement, dans votre navigateur. Elle ne nous est pas envoyée. Retirez les produits pour l’effacer.</p>
    <p>Avec chaque produit suivi, le site garde le prix au moment du suivi et le dernier prix que vous avez vu, sur la fiche ou dans « Mes produits ». Il s’en sert pour signaler une vraie baisse que vous n’avez pas encore vue : le chiffre rouge de l’en-tête, le nombre devant le titre de l’onglet et la section « Depuis votre visite » de l’accueil. Pour connaître les prix du jour, le navigateur télécharge des fichiers publics, les mêmes pour tout le monde : rien ne nous dit quels produits vous suivez.</p>
    <p>Pour vous proposer vos rayons sur l’accueil (section « Pour vous » et bannière), le site retient aussi sur votre appareil les 24 dernières fiches produit consultées, avec leur prix du moment. Rien ne nous est envoyé : le navigateur télécharge seulement la liste publique des prix de ces rayons. Le bouton « Ne plus retenir mes visites » efface cette liste et arrête de la tenir.</p>
    <p>Le site retient aussi sur votre appareil le jour de votre dernière visite, pour écrire « Depuis votre visite du 3 décembre » sur l’accueil, et le nombre de jours où vous avez ouvert une fiche, pour vous proposer de la suivre la deuxième fois. « Ne plus retenir mes visites » efface aussi ces dates.</p>
    <p>Si vous répondez « Plus tard » à la proposition d’installer le site comme une application, la date de ce choix reste sur votre appareil, pour ne plus vous le proposer pendant 60 jours.</p></section>
    <section><h2>Les alertes de baisse par e-mail</h2>
    <p>Si vous demandez une alerte, votre adresse e-mail est confiée à Brevo (Sendinblue SAS, France), dans la liste des alertes, avec les produits choisis, leur prix de référence et le mois de la demande. Rien n’est envoyé avant que vous ayez confirmé votre adresse avec le lien reçu par e-mail (la première fois seulement).</p>
    <p>Chaque jour, notre serveur (OVH, France) compare les prix publiés à vos prix de référence ; Brevo envoie un e-mail seulement quand un produit atteint le prix le plus bas que nous ayons relevé. Chaque e-mail contient deux liens : arrêter toutes les alertes, ou ne plus suivre ce produit. Un clic suffit et ces liens ne contiennent pas votre adresse e-mail.</p>
    <p>Pour limiter les abus, une empreinte de votre adresse IP, recalculée chaque heure, est gardée une heure. Nous comptons aussi, par jour, le nombre d’alertes demandées et arrêtées : des totaux, sans rien qui vous concerne.</p></section>
    <section><h2>Les notifications sur cet appareil</h2>
    <p>Si vous activez « Me prévenir sur cet appareil », votre navigateur nous donne une adresse technique d’abonnement, fournie par Google, Mozilla, Apple ou Microsoft selon le navigateur, et des clés de chiffrement. Nous les gardons chez Cloudflare (base D1, Union européenne) avec la liste de vos produits suivis et leurs prix de référence, sans nom, sans adresse e-mail et sans adresse IP.</p>
    <p>Les notifications partent de notre serveur (OVH, France), seulement quand un produit atteint le prix le plus bas que nous ayons relevé. « Arrêter », ou le retrait de l’autorisation dans les réglages du navigateur, supprime l’abonnement. Sans mise à jour pendant 400 jours, il est effacé automatiquement. Sur votre appareil, le site retient seulement que les notifications sont activées.</p></section>
    <section><h2>La lettre du jeudi</h2>
    <p>Si vous vous inscrivez à la lettre, votre adresse e-mail et les rayons choisis sont confiés à Brevo (Sendinblue SAS, France), qui envoie la lettre pour nous. Rien n’est envoyé avant que vous ayez confirmé votre adresse. Chaque lettre contient un lien de désinscription : votre adresse est alors retirée de la liste.</p></section>
    <section><h2>Les demandes de suivi</h2>
    <p>Si vous envoyez le lien d’un produit, seule l’adresse de la fiche est conservée, 30 jours au plus dans la file, puis avec le résultat de l’analyse.
      Pour limiter les abus, une empreinte de votre adresse IP, salée chaque jour, est gardée 24 heures ; elle n’est reliée ni au produit ni à votre identité.</p></section>
    <section><h2>Les liens affiliés</h2>
    <p>Certains liens vers les marchands, dont Coolblue (réseau Awin), Bol et Amazon, sont affiliés : si vous cliquez, le réseau d’affiliation et le marchand
      peuvent déposer des cookies pour attribuer l’achat. Leurs propres politiques s’appliquent.</p></section>
    <section><h2>L’extension navigateur</h2>
    <p>L’extension lit l’adresse et le code produit (GTIN) des pages Coolblue que vous visitez, uniquement pour afficher le verdict.
      La comparaison se fait sur votre appareil : ces informations ne nous sont pas envoyées. L’extension télécharge la liste publique
      des produits depuis {SITE_NAME} et la garde en cache localement pendant 6 heures. Elle ne collecte, ne vend et ne partage aucune donnée personnelle.</p></section>
    <section><h2>Vos droits</h2>
    <p>Si vous nous écrivez, votre message sert uniquement à vous répondre. Pour accéder à vos données, les corriger ou les faire supprimer,
      écrivez à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Vous pouvez aussi saisir
      l’<a href="https://www.autoriteprotectiondonnees.be">Autorité de protection des données</a>.</p></section>
  </Doc>);
}
