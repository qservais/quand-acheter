"use client";
import { useEffect } from "react";
import { noter } from "@/lib/vus";
// Retient la fiche consultée, sur cet appareil seulement (voir lib/vus).
export default function NoterVue({ s, c, p }: { s: string; c: string; p: number }) {
  useEffect(() => { noter({ s, c, p }); }, [s, c, p]);
  return null;
}
