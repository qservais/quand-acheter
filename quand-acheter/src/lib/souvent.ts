// « Souvent cherchés » (recherche de l’en-tête, panneau de recherche, page des produits) : raccourcis vers des pages « quand acheter »,
// seulement celles qui reçoivent des liens (lib/indexee, indexees : seuils de tous les silos, et ceux de la variante France).
// Calculé côté serveur et passé aux composants client (Search, Dock, Filter), qui ne lisent pas les données.
import { indexees } from "./indexee";
export type Souvent = [string, string][];
const SOUVENT: Souvent = [["ps5", "PS5"], ["iphone", "iPhone"], ["switch-2", "Switch 2"], ["macbook", "MacBook"], ["airpods", "AirPods"], ["tv-oled", "TV Oled"], ["apple-watch", "Apple Watch"], ["dyson", "Dyson"]];
export const souvent = (): Souvent => SOUVENT.filter(([s]) => indexees().some((f) => f.slug === s));
