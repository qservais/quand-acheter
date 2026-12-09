// Visiteurs en France : le bandeau du haut mène à la page France jumelle (ou à /fr/) et les liens Amazon.com.be
// deviennent des liens Amazon.fr (Partenaires Amazon.fr). Les marchands belges qui ne livrent pas la France sont masqués (config/merchants.mjs, livre).
// Le pays vient de Cloudflare (/cdn-cgi/trace, même site) et reste en mémoire de session. Rien d'autre n'est lu ni envoyé.
// Pas de redirection : la page belge reste lisible, et les robots (qui ne visitent pas depuis la France) voient la même page.
(function () {
  var d = document, TAG = "quandachete0c-21", FR = /^(FR|MC|RE|GP|MQ|GF|YT)$/;
  if (d.documentElement.lang !== "fr-BE" || location.pathname.indexOf("/fr/") === 0) return;
  function appliquer(p) {
    if (!FR.test(p)) return;
    var alt = d.querySelector('link[rel="alternate"][hreflang="fr-FR"]'), b = d.querySelector(".bandeau a"), s = b && b.querySelector("span");
    if (b && s) {
      b.parentNode.classList.add("fixe"); // un seul message, pas de rotation
      b.href = alt ? alt.href.replace(/^https?:\/\/[^/]+/, "") : "/fr/";
      b.setAttribute("hreflang", "fr-FR");
      s.textContent = alt ? "Vous êtes en France ? Cette page pour la France" : "Vous êtes en France ? Dates et boutiques françaises";
    }
    // Fiche belge qui propose déjà Amazon.fr (boutiques françaises qui livrent la Belgique) : le lien Amazon.com.be est masqué, pas recopié.
    var dejaFr = d.querySelector('.pp-else a[data-m="Amazon.fr"]');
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
  }
  function pret(f) { if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", f); else f(); }
  var p = null;
  try { p = sessionStorage.getItem("pays"); } catch (e) {}
  if (p) return pret(function () { appliquer(p); });
  fetch("/cdn-cgi/trace").then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
    var m = /^loc=([A-Z]{2})$/m.exec(t); if (!m) return;
    try { sessionStorage.setItem("pays", m[1]); } catch (e) {}
    pret(function () { appliquer(m[1]); });
  }).catch(function () {});
})();
