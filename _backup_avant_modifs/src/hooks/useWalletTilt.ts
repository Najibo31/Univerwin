import { useEffect } from "react";

/**
 * Portefeuille en relief 3D (guide UniverWin) : la carte s'incline en suivant la souris
 * (±14° horizontal, ±12° vertical), un spot lumineux suit le curseur.
 * Variables --rx --ry --mx --my sur l'élément, classe .is-tilting pendant le survol.
 * Cibles : .wallet-hero (page Portefeuille) et .uw-walm (carte wallet de la colonne droite).
 */
export function useWalletTilt(enabled: boolean) {
  useEffect(() => {
    if (!enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let current: HTMLElement | null = null;
    const reset = (el: HTMLElement | null) => {
      if (!el) return;
      el.classList.remove("is-tilting");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(".wallet-hero, .uw-walm") as HTMLElement | null;
      if (el !== current) { reset(current); current = el; }
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.classList.add("is-tilting");
      el.style.setProperty("--ry", `${((px - 0.5) * 28).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${((0.5 - py) * 24).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    };
    const onLeave = () => { reset(current); current = null; };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      reset(current);
    };
  }, [enabled]);
}
