import { ImageResponse } from "next/og";
export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "QuandAcheter : j’achète ou j’attends ?";
export default function Image() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0d0d0d", color: "#ff2a1c", padding: 80 }}>
    <div style={{ fontSize: 46, color: "#fff" }}>quandacheter.com</div><div style={{ display: "flex", flexDirection: "column", fontSize: 130, lineHeight: 1, letterSpacing: -5 }}><span>J’achète</span><span>ou j’attends ?</span></div></div>, size);
}
