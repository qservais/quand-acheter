import Assistant from "@/components/Assistant";
import { page as share } from "@/lib/share";
export const metadata = share({ title: "Assistant d’achat : est-ce le bon moment ?", description: "Dites ce que vous cherchez et votre budget : on vous dit si c’est le bon moment d’acheter et on vous propose trois modèles, d’après nos relevés de prix.", path: "/assistant/" });
export default function Page() {
  return (<><h1>Assistant d’achat</h1>
    <p className="lead">Dites ce que vous cherchez : on vous répond avec nos relevés de prix, le meilleur moment du rayon et trois modèles en stock.</p>
    <Assistant /></>);
}
