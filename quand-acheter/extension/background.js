// Télécharge l'index des produits (1 fois / 6 h) et répond aux pages.
const API = "https://quandacheter.com/api/products.json";
async function index() {
  const { cache } = await chrome.storage.local.get("cache");
  if (cache && Date.now() - cache.t < 6 * 3600e3) return cache.items;
  const items = (await (await fetch(API)).json()).items;
  await chrome.storage.local.set({ cache: { t: Date.now(), items } });
  return items;
}
chrome.runtime.onMessage.addListener((msg, _s, reply) => {
  index().then((items) => {
    const clean = (u) => u.split(/[?#]/)[0].replace(/\/$/, "");
    reply(items.find((i) => clean(i.url) === clean(msg.url)) || (msg.gtin && items.find((i) => i.gtin === msg.gtin)) || null);
  }).catch(() => reply(null));
  return true;
});
