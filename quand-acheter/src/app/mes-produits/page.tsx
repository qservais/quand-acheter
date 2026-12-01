import Icon from "@/components/Icon";
import { page as share } from "@/lib/share";
import Mine from "@/components/Mine";
export const metadata = { ...share({ title: "Mes produits", path: "/mes-produits/", img: "accueil" }), robots: { index: false, follow: true } };
export default function Page() { return (<><h1 className="h-ic"><Icon id="suivis" className="ic-xl" /><span>Mes produits</span></h1><Mine /></>); }
