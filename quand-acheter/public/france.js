// Visiteurs en France : le bandeau du haut mène à la page France jumelle (ou à /fr/) et les liens Amazon.com.be
// deviennent des liens Amazon.fr (Partenaires Amazon.fr). Les marchands belges qui ne livrent pas la France sont masqués (config/merchants.mjs, livre).
// Le pays vient de Cloudflare (/cdn-cgi/trace, même site) et reste en mémoire de session. Rien d'autre n'est lu ni envoyé.
// Pas de redirection : la page belge reste lisible, et les robots (qui ne visitent pas depuis la France) voient la même page.
(function () {
  var d = document, TAG = "quandachete0c-21", AMAZON = true, // Amazon.fr actif (compte Partenaires français) ; false le masque. Amazon.com.be reste masqué (config/merchants.mjs, AMAZON_MASQUE)
    FR = /^(FR|MC|RE|GP|MQ|GF|YT)$/;
  var LIVRE = /^(Gomibo|Lotana|Valhalla|Steam|Costway|Brickworld|Amazon\.fr)$/; // magasins suivis qui livrent la France (config/merchants.mjs, livre)
  if (d.documentElement.lang !== "fr-BE" || location.pathname.indexOf("/fr/") === 0) return;
  function appliquer(p) {
    if (!FR.test(p)) return;
    var alt = d.querySelector('link[rel="alternate"][hreflang="fr-FR"], meta[name="page-fr-FR"]'), b = d.querySelector(".bandeau a"), s = b && b.querySelector("span");
    if (b && s) {
      b.parentNode.classList.add("fixe"); // un seul message, pas de rotation
      b.href = alt ? (alt.href || alt.content).replace(/^https?:\/\/[^/]+/, "") : "/fr/";
      b.setAttribute("hreflang", "fr-FR");
      s.textContent = alt ? "Vous êtes en France ? Cette page pour la France" : "Vous êtes en France ? Dates et boutiques françaises";
    }
    // Fiche belge qui propose déjà Amazon.fr (boutiques françaises qui livrent la Belgique) : le lien Amazon.com.be est masqué, pas recopié.
    // La fiche le place dans sa propre liste (ul.po.pp-amz, data-z="amazon"), plus dans « Comparer aussi » (.pp-else) : chercher là seulement laissait dejaFr vide,
    // et la barre d'achat du visiteur français restait sur un magasin belge qui ne le livre pas (audit des clics du 23/12/2026).
    var dejaFr = d.querySelector('a[data-z="amazon"][data-m="Amazon.fr"], .pp-else a[data-m="Amazon.fr"]');
    d.querySelectorAll('a[href*="amazon.com.be/"]').forEach(function (a) {
      if (dejaFr && a.closest(".pp-else")) { a.parentNode.hidden = true; return; }
      try {
        var u = new URL(a.href); u.hostname = "www.amazon.fr"; u.searchParams.set("tag", TAG);
        a.href = u.href; a.dataset.m = "Amazon.fr";
        a.querySelectorAll("b").forEach(function (x) { if (x.textContent === "Amazon.com.be") x.textContent = "Amazon.fr"; });
      } catch (e) {}
    });
    d.querySelectorAll('.pp-else a[data-m="MediaMarkt"], .pp-else a[data-m="Alternate"], .pp-else a[data-m="Bol"]').forEach(function (a) { a.parentNode.hidden = true; });
    d.documentElement.dataset.pays = "fr";
    // Pages « Quand acheter » : un bouton vers un magasin qui ne livre pas la France devient une recherche du modèle sur Amazon.fr ; le prix affiché reste belge, on le dit.
    // Le bouton principal (.qa-dec) compte autant que ceux de la colonne (.qa-3) : il restait sur un magasin belge jusqu'au 1/01/2027.
    function versAmazon(a, nom) {
      a.href = "https://www.amazon.fr/s?k=" + encodeURIComponent(nom) + "&tag=" + TAG;
      a.rel = "sponsored nofollow noopener"; a.dataset.m = "Amazon.fr"; a.setAttribute("aria-label", "Chercher " + nom + " chez Amazon.fr");
    }
    d.querySelectorAll(".qa-3 a.qa-go, .qa-dec a.qa-go").forEach(function (a) {
      var nom = a.parentNode.querySelector("b"), prix = a.parentNode.querySelector("small");
      if (!AMAZON || !nom || LIVRE.test(a.dataset.m)) return;
      versAmazon(a, nom.textContent); a.textContent = a.closest(".qa-dec") ? "Chercher chez Amazon.fr ↗" : "Amazon.fr ↗";
      if (prix) prix.append(" en Belgique");
    });
    // Boutons sous les cartes des baisses, des soldes, des guides et des duels (src/components/VoirMagasin.tsx) : le nom du produit est dans le libellé.
    d.querySelectorAll("a.voir-mag").forEach(function (a) {
      var m = /^Voir chez .+? : (.+) \(nouvel onglet\)$/.exec(a.getAttribute("aria-label") || "") || /^Voir (.+) chez /.exec(a.textContent);
      if (!AMAZON || !m || LIVRE.test(a.dataset.m)) return;
      versAmazon(a, m[1]); a.textContent = "Chercher chez Amazon.fr ↗";
    });
    // Fiches : Amazon.fr juste avant la liste des magasins belges, et dans la barre d'achat (fixe au téléphone, .buybar ; sous le titre à l'ordinateur, .pp-achat).
    // Éléments ajoutés à côté de ceux de React, jamais modifiés dedans.
    var liste = d.querySelector("ul.po");
    if (!dejaFr) return;
    function lien(zone, classe) { var a = d.createElement("a"); a.href = dejaFr.href; a.rel = dejaFr.rel; a.target = "_blank"; a.className = classe; a.dataset.m = "Amazon.fr"; a.dataset.z = zone; a.textContent = "Chercher chez Amazon.fr ↗"; return a; }
    if (liste) {
      var note = d.createElement("p"); note.className = "po-best"; note.textContent = "Vous êtes en France ? Les prix ci-dessous sont belges.";
      var haut = lien("liste", "pp-buy"); haut.style.marginBottom = "8px";
      liste.before(note, haut);
    }
    d.querySelectorAll(".buybar, .pp-achat").forEach(function (barre) {
      var achat = barre.querySelector("a.pp-buy");
      if (!achat || LIVRE.test(achat.dataset.m)) return;
      var texte = d.createElement("div"), b = d.createElement("b"), s2 = d.createElement("small");
      b.textContent = "En France"; s2.textContent = "Prix à vérifier"; texte.append(b, s2);
      barre.firstElementChild.style.display = achat.style.display = "none";
      barre.prepend(texte, lien(barre.className === "buybar" ? "barre" : "barre-haut", "pp-buy"));
    });
  }
  // Après React seulement : une page modifiée avant son hydratation est refaite par React (erreur 418) et l'adaptation disparaît.
  // Le pied de page est hydraté en dernier ; sans React au bout de 10 s, on applique quand même.
  function pret(f) {
    var fin = Date.now() + 10000;
    (function voir() {
      var e = d.querySelector(".site-foot");
      if (Date.now() > fin || (e && Object.keys(e).some(function (k) { return k.indexOf("__reactFiber") === 0; }))) setTimeout(f, 50); else setTimeout(voir, 100);
    })();
  }
  var p = null;
  try { p = sessionStorage.getItem("pays"); } catch (e) {}
  if (p) return pret(function () { appliquer(p); });
  fetch("/cdn-cgi/trace").then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
    var m = /^loc=([A-Z]{2})$/m.exec(t); if (!m) return;
    try { sessionStorage.setItem("pays", m[1]); } catch (e) {}
    pret(function () { appliquer(m[1]); });
  }).catch(function () {});
})();
