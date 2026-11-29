import { ImageResponse } from "next/og";
import { Q } from "@/components/Logo";
export const dynamic = "force-static";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export default function Icon() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#e8190c" }}>
    <svg width="140" height="140" viewBox="-6 0 96 96"><path d={Q} fill="none" stroke="#fff" strokeWidth="13" /></svg></div>, size);
}
