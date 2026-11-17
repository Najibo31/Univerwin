import { useEffect, useState } from "react";

/**
 * Palette de couleurs du site (indépendante du mode clair / sombre) :
 *  - « lagune »  : Chaux & lagune (clair) · Lagune de nuit (sombre) — par défaut
 *  - « alger »   : Nuit d'Alger (sombre, bleu #A8C8F0) · Alger la Blanche (clair)
 * Stockée sur l'appareil ; appliquée via <html data-ck-pal="…"> (voir index.html).
 */
export type CkPalette = "lagune" | "alger";
const KEY = "ck.palette";
const EVT = "ck-palette";

export function getCkPalette(): CkPalette {
  try {
    return localStorage.getItem(KEY) === "alger" ? "alger" : "lagune";
  } catch {
    return "lagune";
  }
}

export function setCkPalette(p: CkPalette) {
  try {
    localStorage.setItem(KEY, p);
  } catch {}
  if (p === "alger") document.documentElement.setAttribute("data-ck-pal", "alger");
  else document.documentElement.removeAttribute("data-ck-pal");
  window.dispatchEvent(new Event(EVT));
}

export function useCkPalette(): [CkPalette, (p: CkPalette) => void] {
  const [pal, setPal] = useState<CkPalette>(getCkPalette);
  useEffect(() => {
    const on = () => setPal(getCkPalette());
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  return [pal, setCkPalette];
}

export const CK_PALETTES: { id: CkPalette; fr: string; ar: string; sub: string; sw: string[] }[] = [
  { id: "lagune", fr: "Lagune", ar: "البحيرة", sub: "Chaux & lagune · Lagune de nuit", sw: ["#F4F1EA", "#0E6B6B", "#DA4620", "#0A1214"] },
  { id: "alger", fr: "Nuit d'Alger", ar: "ليل الجزائر", sub: "Alger la Blanche · Nuit d'Alger", sw: ["#F1F4F6", "#1559A0", "#A8C8F0", "#01081B"] },
];
