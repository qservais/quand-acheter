declare module "*/config/site.mjs" { export const SITE_NAME: string; export const SITE_URL: string; export const CONTACT_EMAIL: string; }
declare module "*/config/categories.mjs" { export const CATEGORIES: { slug: string; name: string; bestMonths: number[]; why: string; minPrice: number }[]; export function categorize(t: string, p?: number): string | null; }
declare module "*/config/merchants.mjs" { export const MERCHANTS: { id: string; name: string; disabled?: boolean; affiliate: (u: string) => string }[]; }
