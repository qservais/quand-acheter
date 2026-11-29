import WatchList from "@/components/WatchList";
export const metadata = { title: "Mes prix suivis", robots: { index: false, follow: true } };
export default function Page() { return (<><h1>Mes prix suivis</h1><WatchList /><noscript><p>Le suivi a besoin de JavaScript. <a href="/produits/">Tous les prix</a> restent consultables.</p></noscript></>); }
