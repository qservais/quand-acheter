// Icônes PNG de l'application installée (manifest.ts) : 192 et 512 px, et une version « maskable » dont le dessin
// reste dans la zone sûre (80 % du centre) quand Android découpe l'icône en cercle ou en goutte. 180.png sert d’icône iPhone (apple-touch-icon) : fichier avec extension, sans redirection vers « / » final.
import { ImageResponse } from "next/og";
import { Q } from "@/components/Logo";
export const dynamic = "force-static";
export const dynamicParams = false;
const TAILLES: Record<string, [number, number]> = { "180.png": [180, 0.78], "192.png": [192, 0.78], "512.png": [512, 0.78], "masque-512.png": [512, 0.56] };
export const generateStaticParams = () => Object.keys(TAILLES).map((f) => ({ f }));
export async function GET(_: Request, { params }: { params: Promise<{ f: string }> }) {
  const [n, k] = TAILLES[(await params).f] ?? TAILLES["512.png"], t = Math.round(n * k);
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#e8190c" }}>
    <svg width={t} height={t} viewBox="-6 0 96 96"><path d={Q} fill="none" stroke="#fff" strokeWidth="13" /></svg></div>, { width: n, height: n });
}
