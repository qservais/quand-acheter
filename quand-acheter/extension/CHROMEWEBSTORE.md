# Fiche Chrome Web Store — QuandAcheter : moins cher ailleurs ?

> Mise à jour : 2026-12-12 · version 1.1.0 · zip : `node extension/construire.mjs` → `extension/quandacheter-1.1.0.zip`
> Ce fichier n'entre pas dans le zip. Textes prêts à coller dans la console développeur.

## Après publication
1. Recopier l'adresse de la fiche dans `config/extension.mjs` (STORE) et l'identifiant attribué (ID) : l'encart des fiches et la page /extension/ s'affichent alors, la page entre dans le sitemap.
2. Mettre à jour ce fichier (historique des versions).

## Fiche (Store listing)

**Nom** (manifeste, `_locales`) : FR « QuandAcheter : moins cher ailleurs ? » · NL « WanneerKopen: ergens anders goedkoper? »

**Description courte** (manifeste, `_locales`)
- FR : Sur la page d’un produit chez Coolblue, DreamLand et d’autres magasins belges, signale s’il est moins cher ailleurs.
- NL : Op de productpagina bij Coolblue, DreamLand en andere Belgische winkels zie je of het ergens anders goedkoper is.

**Catégorie** : Shopping · **Langue principale** : français (traduction néerlandaise fournie)

**Description détaillée — FR**

QuandAcheter compare, pendant que vous faites vos achats, le prix de la page que vous regardez avec les prix relevés chaque jour dans d’autres magasins belges.

Comment ça marche
- Ouvrez la page d’un produit dans l’un des grands magasins en ligne belges que nous comparons (liste complète sur quandacheter.com/extension).
- Si un autre magasin le vend moins cher d’au moins 1 % et 1 €, en stock, une petite carte apparaît en bas à droite, avec le prix et l’économie. Un badge s’affiche aussi sur l’icône.
- Sinon, rien ne s’affiche. Un clic sur l’icône indique alors que vous êtes au meilleur prix relevé.
- « Voir le comparatif » ouvre la fiche du produit sur quandacheter.com : tous les prix relevés et leur historique.

Ce qu’elle ne fait pas
- Elle ne lit pas votre historique et n’envoie pas l’adresse des pages que vous visitez : elle télécharge un fichier de prix partagé et compare dans votre navigateur.
- Elle ne modifie ni les liens ni les codes promo des magasins, ne contient aucun lien d’affiliation et n’affiche aucune fausse urgence.
- Pas de compte, pas de cookie, aucune mesure d’audience.

La carte se ferme d’un clic. « Ne plus montrer sur ce site » la masque sur un magasin ; vous pouvez la remettre depuis l’icône.

Bon à savoir : quandacheter.com est gratuit. Le site peut toucher une commission quand vous achetez en suivant un lien de ses fiches ; les prix affichés et la comparaison n’en dépendent pas. Les prix sont relevés une fois par jour : le prix final est celui du magasin.

Vie privée : https://quandacheter.com/confidentialite/#extension

**Description détaillée — NL**

WanneerKopen vergelijkt tijdens het winkelen de prijs op de pagina die je bekijkt met de prijzen die we elke dag bij andere Belgische winkels meten.

Hoe het werkt
- Open de pagina van een product in een van de grote Belgische webwinkels die we vergelijken (volledige lijst op wanneerkopen.com/extensie).
- Verkoopt een andere winkel het minstens 1 % en 1 € goedkoper, op voorraad, dan verschijnt rechtsonder een klein kaartje met de prijs en de besparing. Ook het icoon krijgt een badge.
- Anders verschijnt er niets. Een klik op het icoon toont dan dat je aan de laagste gemeten prijs zit.
- “Bekijk de vergelijking” opent de productpagina op wanneerkopen.com: alle gemeten prijzen en hun verloop.

Wat ze niet doet
- Ze leest je geschiedenis niet en verstuurt het adres van de pagina’s die je bezoekt niet: ze downloadt een gedeeld prijsbestand en vergelijkt in je browser.
- Ze verandert geen links of kortingscodes van winkels, bevat geen affiliatelinks en toont geen valse urgentie.
- Geen account, geen cookies, geen bezoekersmeting.

Het kaartje sluit je met één klik. “Niet meer tonen op deze site” verbergt het bij een winkel; via het icoon zet je het terug.

Goed om te weten: wanneerkopen.com is gratis. De site kan een commissie krijgen als je koopt via een link op de productpagina’s; de getoonde prijzen en de vergelijking hangen daar niet van af. De prijzen worden één keer per dag gemeten: de eindprijs is die van de winkel.

Privacy: https://wanneerkopen.com/privacy/#extension

**Visuels** (dans `extension/store/`) : icône 128 px (générée dans le zip), capture 1280×800 `1-electrodepot.png` (la seconde capture, sur un magasin retiré, a été supprimée le 15 décembre 2026 : à refaire sur un magasin partenaire), petite tuile 440×280 `tuile-440x280.png`, tuile marquee 1400×560 `tuile-1400x560.png`.

**Site officiel** : https://quandacheter.com/extension/ · **Assistance** : https://quandacheter.com/contact/

## Confidentialité (Privacy practices)

**Objectif unique** : Signaler, sur la page d’un produit d’un magasin belge, qu’un autre magasin vend le même produit moins cher, d’après les prix relevés chaque jour par QuandAcheter.

**Justification des autorisations**
- `storage` : garder dans le navigateur la liste des sites où l’utilisateur a choisi « Ne plus montrer sur ce site », et, pour la session seulement, le résultat de l’onglet ouvert affiché dans la fenêtre de l’icône.
- Autorisation d’hôte `https://quandacheter.com/api/ext/*` : télécharger les fichiers de prix partagés (statiques, identiques pour tous les utilisateurs) avec lesquels la comparaison est faite dans le navigateur. Aucune donnée n’est envoyée à ce serveur.
- Scripts de contenu sur coolblue.be, dreamland.be, gomibo.be, alternate.be, electrodepot.be, maxizoo.be, mr-bricolage.be, zooplus.be, mediamarkt.be, krefel.be, fnac.be : lire, sur la page produit ouverte, le code EAN et le prix publiés dans les données structurées de la page, et afficher la petite carte. Limité aux magasins comparés, aucun autre site.
- `externally_connectable` (quandacheter.com, wanneerkopen.com) : le site demande seulement si l’extension est installée, pour ne plus proposer son encart. Rien d’autre n’est échangé.

**Code distant** : non. Tout le code est dans le paquet ; seuls des fichiers de données JSON sont téléchargés.

**Données collectées** : aucune. (Ne cocher aucune case : l’extension lit le code EAN et le prix de la page, mais ils restent dans le navigateur et ne sont transmis à personne.)
Certifier : pas de vente à des tiers ; pas d’usage sans rapport avec l’objectif unique ; pas d’usage pour la solvabilité ou le prêt.

**Règles d’affiliation** : l’extension n’injecte, ne remplace ni ne modifie aucun lien, code ou paramètre d’affiliation, et ne contient aucun lien affilié. Ses liens mènent à nos propres fiches (quandacheter.com/produit/…, wanneerkopen.com/product/…).

**Politique de confidentialité** : https://quandacheter.com/confidentialite/#extension (NL : https://wanneerkopen.com/privacy/#extension)

## Distribution
Visibilité : publique · Pays : tous (pensée pour la Belgique) · Gratuite.

## Règle de la fiche
Ne jamais énumérer les magasins dans la description (refus « Yellow Argon », spam de mots-clés, 2026-12-09) : renvoyer vers la page /extension/.

## Historique des versions
- 1.0.0 (2026-12-09) : première version. Carte « Moins cher chez … », badge, fenêtre de l’icône, masquage par site, FR/NL.
- 1.1.0 : bol retiré des magasins et du résumé (manifeste). Au 2026-12-12 la fiche publique affiche encore la 1.0.0.
