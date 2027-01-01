import Icon from "@/components/Icon";
import { coherent, page as share } from "@/lib/share";
import Mine from "@/components/Mine";
export const metadata = coherent({ ...share({ title: "Mes produits", description: "Les produits dont vous suivez le prix, gardés sur cet appareil : prix du jour, baisses depuis votre suivi et alertes.", path: "/mes-produits/", img: "accueil" }), robots: { index: false, follow: true } });
export default function Page() { return (<><h1 className="h-ic"><Icon id="suivis" className="ic-xl" /><span>Mes produits</span></h1><Mine /></>); }
