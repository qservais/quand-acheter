import { coffrets } from "@/lib/coffrets";
import Coffrets, { metaCoffrets } from "./vue";
export const generateMetadata = () => metaCoffrets(coffrets());
export default function Page() { return <Coffrets x={coffrets()} />; }
