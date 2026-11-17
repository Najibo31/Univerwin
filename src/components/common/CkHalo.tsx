import React, { useLayoutEffect, useRef } from "react";

/**
 * Halo flouté derrière une fenêtre flottante (notifications, missions, publication, recherche…).
 * Le flou est plein (100 %) autour de la fenêtre puis s'estompe progressivement
 * jusqu'à 50 % sur le reste de l'écran. Se place JUSTE AVANT la fenêtre (même parent) :
 * il mesure son voisin suivant, ou la cible passée en `target`.
 */
export const CkHalo: React.FC<{ state?: string; target?: React.RefObject<HTMLElement | null>; className?: string }> = ({ state, target, className = "" }) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const tgt = (target && target.current) || (el.nextElementSibling as HTMLElement | null);
    if (!tgt) return;
    let raf = 0;
    const upd = () => {
      const r = tgt.getBoundingClientRect();
      const o = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const cx = r.left - o.left + r.width / 2;
      const cy = r.top - o.top + r.height / 2;
      // ellipse qui englobe la fenêtre (zone pleine), agrandie jusqu'au coin d'écran le plus éloigné (50 %)
      const a = (r.width / 2) * 1.42 + 24;
      const b = (r.height / 2) * 1.42 + 24;
      const dx = Math.max(cx, o.width - cx);
      const dy = Math.max(cy, o.height - cy);
      const f = Math.max(1.05, Math.hypot(dx / a, dy / b));
      el.style.setProperty("--hx", `${cx}px`);
      el.style.setProperty("--hy", `${cy}px`);
      el.style.setProperty("--rx", `${a * f}px`);
      el.style.setProperty("--ry", `${b * f}px`);
      el.style.setProperty("--hs", `${(100 / f).toFixed(2)}%`);
    };
    upd();
    // suit la fenêtre pendant son animation d'ouverture
    const t0 = performance.now();
    const loop = () => {
      upd();
      if (performance.now() - t0 < 700) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(upd) : null;
    ro?.observe(tgt);
    window.addEventListener("resize", upd);
    window.addEventListener("scroll", upd, true);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", upd);
      window.removeEventListener("scroll", upd, true);
    };
  }, [target]);

  return <div ref={ref} className={`ck-halo ${className}`} data-anim={state} aria-hidden="true" />;
};

export default CkHalo;
