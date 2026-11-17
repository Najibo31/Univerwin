import { useEffect, useRef, useState } from "react";
import { useLocation } from "@/lib/router-compat";

/**
 * Masque les barres de navigation (téléphone) quand on fait défiler vers le bas, sur toutes les pages.
 * - réapparaît dès qu'on remonte (ou qu'on revient tout en haut)
 * - réapparaît aussi après `idleMs` sans défilement (6 s par défaut)
 * Les défilements horizontaux (histoires, puces, carrousels) sont ignorés.
 */
export function useAutoHideNav(idleMs = 6000): boolean {
  const location = useLocation();
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(new WeakMap<object, number>());
  const idleTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setHidden(false);
    lastY.current = new WeakMap();

    const onScroll = (e: Event) => {
      const isDoc = e.target === document || e.target === document.documentElement || e.target === document.body;
      const key: object = isDoc ? document : (e.target as object);
      const y = isDoc ? window.scrollY || document.documentElement.scrollTop : (e.target as HTMLElement).scrollTop ?? 0;
      const prev = lastY.current.get(key);
      lastY.current.set(key, y);
      if (prev === undefined) return;
      const delta = y - prev;
      if (delta === 0) return; // défilement horizontal : on ne touche à rien

      if ((isDoc && y < 40) || delta < -2) {
        setHidden(false); // on remonte → retour immédiat
      } else if (delta > 4) {
        setHidden(true); // on descend
      }

      window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => setHidden(false), idleMs);
    };

    lastY.current.set(document, window.scrollY);
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.clearTimeout(idleTimer.current);
    };
  }, [location.pathname, idleMs]);

  return hidden;
}
