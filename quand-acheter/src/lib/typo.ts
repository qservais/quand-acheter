// Typographie française au rendu : espace fine insécable (U+202F) devant ? ! ; et espace insécable (U+00A0) devant :
// et à l'intérieur des guillemets, pour qu'un signe ne parte jamais seul en début de ligne (« Quand acheter une TV / ? »).
// Les textes restent écrits avec des espaces ordinaires : les clés de traduction néerlandaises (nl/textes*.json) ne
// changent pas, et le néerlandais, sans espace devant ces signes, passe tel quel.
// Montants en euros : séparateur des milliers (espace fine insécable, comme Intl fr-BE) et espace insécable avant « € » (« Moins de 1 000 € »).
export const fine = (t: string) => t
  .replace(/(?<![\d.,\u202f\u00a0])(\d{1,3})((?:\d{3})+)(?=(?:,\d+)?[ \u00a0\u202f]?€)/g, (_, a: string, b: string) => a + b.replace(/\d{3}/g, "\u202f$&"))
  .replace(/(\d) €/g, "$1\u00a0€")
  .replace(/(\S) ([?!;])/g, "$1 $2")
  .replace(/(\S) :/g, "$1 :")
  .replace(/« /g, "« ")
  .replace(/(\S) »/g, "$1 »");
