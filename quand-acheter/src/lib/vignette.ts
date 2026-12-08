// Vignette du catalogue bol (250 × 200, sans plus grande taille à la même adresse) : affichée à sa taille, jamais agrandie.
export const petite = (u?: string) => { const m = u?.match(/^https:\/\/media\.s-bol\.com\/.+\/(\d+)x(\d+)\.\w+$/); return !!m && Math.max(+m[1], +m[2]) <= 300; };
