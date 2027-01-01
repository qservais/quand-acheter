// Grands hébergeurs / nuages (numéro de système autonome, request.cf.asn) : les visiteurs réels n'en viennent pas, les robots qui exécutent
// le JavaScript si. Ni Cloudflare (WARP) ni Akamai 20940 (iCloud Private Relay) : ce sont de vrais visiteurs. Rien n'est stocké.
export const NUAGES = new Set([
  15169, 396982, // Google (dont Google Cloud)
  16509, 14618, // Amazon (AWS)
  8075, // Microsoft (Azure)
  14061, // DigitalOcean
  16276, // OVH
  24940, // Hetzner
  45102, // Alibaba
  132203, // Tencent
  31898, // Oracle
  63949, // Linode (Akamai)
]);
export const nuage = (cf) => NUAGES.has(Number(cf?.asn));
