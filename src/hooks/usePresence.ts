import { useEffect, useState } from "react";

/**
 * Garde un élément affiché le temps de son animation de fermeture.
 * state : "open" pendant l'ouverture/affichage, "closing" pendant la fermeture.
 */
export function usePresence(isOpen: boolean, ms = 200) {
  const [mounted, setMounted] = useState(isOpen);
  const [state, setState] = useState<"open" | "closing">(isOpen ? "open" : "closing");
  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setState("open");
      return;
    }
    if (!mounted) return;
    setState("closing");
    const t = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(t);
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  return { mounted, state };
}
