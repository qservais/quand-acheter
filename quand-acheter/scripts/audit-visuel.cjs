// Contrôle visuel des pages (en ligne ou en local) : contraste des textes, débordement horizontal, images cassées, petites cibles tactiles.
// Hors des tests automatiques : demande Playwright (présent dans les sessions cloud, pas dans package.json). À lancer après tout changement de CSS ou de gabarit :
//   node scripts/audit-visuel.cjs urls.txt sortie/   (une adresse par ligne ; résultats dans sortie/resultats.json, captures à côté)
// Un texte signalé « incertain » a un fond en dégradé ou en image : à regarder sur la capture.
const { chromium } = require('playwright');
const fs = require('fs');
const [, , liste, sortie = 'out'] = process.argv;
const urls = fs.readFileSync(liste, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
fs.mkdirSync(sortie, { recursive: true });
const VUES = { m: { width: 390, height: 844, isMobile: true, hasTouch: true }, d: { width: 1440, height: 900 } };

const dansPage = () => {
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const rgba = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const sur = (h, b) => { const a = h[3]; return [h[0] * a + b[0] * (1 - a), h[1] * a + b[1] * (1 - a), h[2] * a + b[2] * (1 - a), 1]; };
  // Fond effectif : on remonte les ancêtres ; un dégradé ou une image rend le calcul incertain (signalé à part).
  const fond = (el) => { let pile = [], incertain = false; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') incertain = true; const c = rgba(s.backgroundColor); if (c && c[3] > 0) { pile.push(c); if (c[3] === 1) break; } } let b = [255, 255, 255, 1]; for (const c of pile.reverse()) b = sur(c, b); return { b, incertain }; };
  const chemin = (el) => { const p = []; for (let e = el; e && e !== document.body && p.length < 4; e = e.parentElement) p.unshift(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 3).join('.') : '')); return p.join(' > '); };
  const visible = (el) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const vw = document.documentElement.clientWidth, out = { contraste: [], debord: [], images: [], cibles: [], coupes: [] }, vus = new Set();
  const marche = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = marche.nextNode());) { const t = n.textContent.trim(); if (t.length < 2) continue; const el = n.parentElement; if (!el || !visible(el) || el.closest('.sr,[aria-hidden=true],script,style,noscript,svg')) continue;
    const r = el.getBoundingClientRect(); if (r.right < 0 || r.left > vw + 2000) continue;
    const s = getComputedStyle(el), c = rgba(s.color); if (!c) continue; const { b, incertain } = fond(el), fg = sur(c, b), L1 = lum(fg), L2 = lum(b), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const taille = parseFloat(s.fontSize), gras = +s.fontWeight >= 700, seuil = taille >= 24 || (taille >= 18.66 && gras) ? 3 : 4.5;
    if (ratio < seuil) { const k = chemin(el) + '|' + s.color + '|' + b.join(','); if (vus.has(k)) continue; vus.add(k); out.contraste.push({ sel: chemin(el), texte: t.slice(0, 50), couleur: s.color, fond: `rgb(${b.slice(0, 3).map(Math.round).join(',')})`, ratio: +ratio.toFixed(2), taille, incertain, y: Math.round(r.top + scrollY) }); } }
  if (document.documentElement.scrollWidth > vw + 1) { out.debord.push({ page: document.documentElement.scrollWidth, vue: vw });
    for (const el of document.body.querySelectorAll('*')) { if (!visible(el)) continue; const r = el.getBoundingClientRect(); if (r.right > vw + 1 && r.width <= vw * 3) { let cache = false; for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { const o = getComputedStyle(e).overflowX; if (o !== 'visible') { cache = true; break; } } if (!cache) { out.debord.push({ sel: chemin(el), droite: Math.round(r.right), y: Math.round(r.top + scrollY) }); if (out.debord.length > 12) break; } } } }
  for (const im of document.images) if (im.complete && im.naturalWidth === 0 && visible(im)) out.images.push(im.currentSrc || im.src);
  if (vw < 600) for (const el of document.querySelectorAll('a[href],button,input,select,summary,label[for]')) { if (!visible(el) || el.closest('p,.sr,small')) continue; const r = el.getBoundingClientRect(); if ((r.height < 32 || r.width < 32) && out.cibles.length < 25) { const k = chemin(el); if (!vus.has(k)) { vus.add(k); out.cibles.push({ sel: k, l: Math.round(r.width), h: Math.round(r.height), texte: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30) }); } } }
  for (const el of document.querySelectorAll('h1,h2,h3,a,button,span,b,strong,p,li,td,th')) { if (!visible(el) || el.children.length > 3) continue; const s = getComputedStyle(el); if (s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none') continue; if (el.scrollWidth > el.clientWidth + 2 && s.overflowX === 'hidden' && s.whiteSpace === 'nowrap' && out.coupes.length < 15) out.coupes.push({ sel: chemin(el), texte: el.innerText.trim().slice(0, 40) }); }
  return out;
};

(async () => { const b = await chromium.launch(), res = [];
  for (const u of urls) for (const [nom, vue] of Object.entries(VUES)) { const c = await b.newContext({ viewport: { width: vue.width, height: vue.height }, isMobile: !!vue.isMobile, hasTouch: !!vue.hasTouch, deviceScaleFactor: 1 }), p = await c.newPage(), erreurs = [];
    p.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text().slice(0, 200)); }); p.on('pageerror', (e) => erreurs.push('JS: ' + String(e).slice(0, 200)));
    try { const r = await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(1200);
      // Défilement complet pour déclencher les images et animations d'apparition, puis retour en haut.
      const h = await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); return document.body.scrollHeight; });
      await p.waitForTimeout(400); const a = await p.evaluate(dansPage), slug = u.replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '_').slice(0, 80);
      const tranches = Math.min(Math.ceil(h / vue.height), nom === 'm' ? 6 : 4);
      for (let i = 0; i < tranches; i++) { await p.evaluate((y) => scrollTo(0, y), i * vue.height); await p.waitForTimeout(250); await p.screenshot({ path: `${sortie}/${slug}-${nom}-${i}.png` }); }
      res.push({ url: u, vue: nom, statut: r.status(), hauteur: h, erreurs: erreurs.slice(0, 5), ...a });
    } catch (e) { res.push({ url: u, vue: nom, echec: String(e).slice(0, 200) }); }
    await c.close(); await new Promise((r) => setTimeout(r, 500)); }
  await b.close(); fs.writeFileSync(`${sortie}/resultats.json`, JSON.stringify(res, null, 1));
  for (const r of res) console.log(r.url, r.vue, r.echec ?? `contraste ${r.contraste.length} débord ${r.debord.length} images ${r.images.length} cibles ${r.cibles.length} coupés ${r.coupes.length} erreurs ${r.erreurs.length}`);
})();
