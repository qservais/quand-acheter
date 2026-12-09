import { notFound } from "next/navigation";
import { pageCoffrets, pagesCoffrets } from "@/lib/coffrets";
import Coffrets, { metaCoffrets } from "../vue";
export const dynamicParams = false;
// Les budgets (…/moins-de-20-euros/) et les types assez fournis (…/cartes-a-collectionner/).
export const generateStaticParams = () => pagesCoffrets().map((x) => ({ slug: x.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const x = pageCoffrets((await params).slug); return x ? metaCoffrets(x) : {}; }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { const x = pageCoffrets((await params).slug); if (!x) notFound(); return <Coffrets x={x} />; }
