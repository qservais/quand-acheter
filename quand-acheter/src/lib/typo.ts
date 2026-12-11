// Typographie française au rendu : espace fine insécable (U+202F) devant ? ! ; et espace insécable (U+00A0) devant :
// et à l'intérieur des guillemets, pour qu'un signe ne parte jamais seul en début de ligne (« Quand acheter une TV / ? »).
// Les textes restent écrits avec des espaces ordinaires : les clés de traduction néerlandaises (nl/textes*.json) ne
// changent pas, et le néerlandais, sans espace devant ces signes, passe tel quel.
export const fine = (t: string) => t
  .replace(/(\S) ([?!;])/g, "$1 $2")
  .replace(/(\S) :/g, "$1 :")
  .replace(/« /g, "« ")
  .replace(/(\S) »/g, "$1 »");
