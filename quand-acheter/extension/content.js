// Lit l'URL / le GTIN de la page et affiche un petit badge verdict.
(function () {
  let gtin = null;
  for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
    try { const d = [].concat(JSON.parse(s.textContent)); for (const x of d) if (x["@type"] === "Product") gtin = x.gtin13 || x.gtin || null; } catch {}
  }
  chrome.runtime.sendMessage({ url: location.href, gtin }, (p) => {
    if (!p) return;
    const color = { good: "#0b7a53", ok: "#8a6d00", wait: "#b4471f", none: "#5d6470" }[p.tone];
    const a = document.createElement("a");
    a.href = `https://quandacheter.com/produit/${p.slug}`; a.target = "_blank";
    a.style.cssText = `position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#fff;color:#16181d;border:2px solid ${color};border-radius:12px;padding:10px 14px;font:14px system-ui;box-shadow:0 4px 16px rgba(0,0,0,.15);text-decoration:none`;
    const b = document.createElement("b");
    b.style.color = color;
    b.textContent = `⏱ ${p.label}`;
    a.rel = "noopener";
    a.append(b, document.createElement("br"), `Plus bas relevé : ${p.min} € · ${p.days} j de suivi`);
    document.body.appendChild(a);
  });
})();
