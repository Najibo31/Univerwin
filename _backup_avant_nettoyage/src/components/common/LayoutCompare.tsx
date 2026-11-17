import React, { useEffect } from "react";
import { useApp } from "../../context/AppContext";

/**
 * Bouton « Comparer » (bas à gauche) : bascule entre la mise en page actuelle en
 * blocs de verre et l'exploration « sans blocs » (voir styles/flux.css).
 * Raccourci clavier : touche C (hors champs de saisie).
 */
export const LayoutCompare: React.FC<{ inline?: boolean; shortcut?: boolean }> = ({ inline = false, shortcut }) => {
  const { layoutMode, setLayoutMode, language } = useApp();
  const isAr = language === "ar";

  useEffect(() => {
    // le raccourci n'est géré qu'une fois : par la version flottante, ou par celle du menu gauche (template UniverWin)
    if (inline && !shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.key.toLowerCase() === "c" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setLayoutMode(layoutMode === "flux" ? "blocs" : "flux");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [layoutMode, setLayoutMode, inline, shortcut]);

  return (
    <div className={`layout-compare ${inline ? "is-inline" : ""}`} role="group" aria-label={isAr ? "مقارنة التصميم" : "Comparer les mises en page"}>
      <span>{isAr ? "قارن" : "Comparer"}</span>
      <button type="button" aria-pressed={layoutMode === "blocs"} onClick={() => setLayoutMode("blocs")}>
        {isAr ? "كتل" : "Blocs"}
      </button>
      <button type="button" aria-pressed={layoutMode === "flux"} onClick={() => setLayoutMode("flux")}>
        {isAr ? "بدون كتل" : "Sans blocs"}
      </button>
      {!inline && <kbd title={isAr ? "اختصار" : "Raccourci clavier"}>C</kbd>}
    </div>
  );
};

export default LayoutCompare;
