export const PAQUETS: number;
export function paquet(slug: string): number;
export type Entree = [prix: number, stock: 0 | 1, baisse: number, rayon: string];
export function aSignaler(ref: number, e: Entree | undefined | null): boolean;
