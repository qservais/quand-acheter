// Choix de la série du jour, du sujet et des réponses de « Devine le prix ». Pur et déterministe : la date sert de graine.
export const SERIES = ["nachete", "devine", "black-friday", "extension", "cadeaux"];
const JOUR = 864e5;

// Générateur pseudo-aléatoire à graine (mulberry32) : le même jour donne toujours le même tirage.
export function alea(graine) {
  let a = graine >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const graineDuJour = (date) => Number(date.toISOString().slice(0, 10).replaceAll("-", ""));
export function melanger(l, graine) {
  const r = alea(graine), t = [...l];
  for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  return t;
}

// Lundi, mercredi, vendredi : « N'achète pas » ; mardi, jeudi : « Devine le prix » ; rien le week-end. Une série forcée l'emporte.
export function serieDuJour(date, forcee) {
  if (forcee && SERIES.includes(forcee)) return forcee;
  return [null, "nachete", "devine", "nachete", "devine", "nachete", null][date.getUTCDay()];
}

// Même règle que src/lib/verdict-mois.ts : le mois en cours est-il un mois favorable ? Sinon, le prochain qui l'est.
export function verdict(meilleurs, date) {
  const m0 = date.getUTCMonth() + 1;
  if (meilleurs.includes(m0)) return { bon: true, prochain: m0 };
  const prochain = Array.from({ length: 11 }, (_, i) => ((m0 + i) % 12) + 1).find((m) => meilleurs.includes(m)) ?? m0;
  return { bon: false, prochain };
}

// Sujets pas publiés depuis 60 jours, dans un ordre mélangé avec la date pour graine (stable sur la journée).
export function sujetsPossibles(sujets, deja, date, prefixe = "qa", jours = 60) {
  const vu = (s) => { const d = deja?.[`${prefixe}:${s.slug}`]; return d && date - Date.parse(d) < jours * JOUR; };
  return melanger(sujets, graineDuJour(date)).filter((s) => !vu(s));
}
export const choisirSujet = (sujets, deja, date, prefixe, jours) => sujetsPossibles(sujets, deja, date, prefixe, jours)[0] ?? null;

// Trois réponses entières et distinctes, mélangées : la bonne et deux leurres à 12–30 % d'elle, jamais égaux au prix du jour.
export function reponses(bonne, prixJour, graine) {
  const r = alea(graine), ok = (v, l) => v > 0 && v !== prixJour && !l.includes(v) && Math.abs(v - bonne) / bonne >= 0.12 && Math.abs(v - bonne) / bonne <= 0.3;
  const l = [bonne];
  // Un leurre au-dessus, un en dessous le plus souvent : la bonne réponse n'est pas toujours au milieu ni au bord.
  const signes = r() < 0.6 ? [1, -1] : r() < 0.5 ? [1, 1] : [-1, -1];
  for (const s of signes) {
    for (let k = 0; k < 50; k++) {
      const v = Math.round(bonne * (1 + s * (0.13 + r() * 0.16)));
      if (ok(v, l) && (l.length < 2 || Math.abs(v - l[1]) / bonne >= 0.05)) { l.push(v); break; }
    }
  }
  // Repli (petits prix) : on balaie les écarts permis.
  for (let e = 0.12; l.length < 3 && e <= 0.3; e += 0.01) for (const s of [1, -1]) { const v = Math.round(bonne * (1 + s * e)); if (l.length < 3 && ok(v, l)) l.push(v); }
  return melanger(l, graine);
}
