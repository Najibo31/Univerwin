import React from "react";
import { Link } from "react-router-dom";
import { Settings, Sun, Moon, LayoutGrid, Rows3 } from "lucide-react";
import { useApp } from "../../context/AppContext";

/**
 * « Îlot » de réglages d'affichage (template UniverWin, ordinateur) : une capsule de verre
 * flottante en haut à droite, cerclée d'un dégradé qui tourne lentement aux couleurs du mode.
 * Elle regroupe ce qui était dans le menu : style, thème, langue, blocs / sans blocs,
 * paramètres. Chaque segment affiche son nom au survol. Raccourci : touche C (blocs ↔ sans blocs).
 */
export const UWTopControls: React.FC = () => {
  const { theme, toggleTheme, language, setLanguage, layoutMode, setLayoutMode } = useApp();
  const isAr = language === "ar";
  const dark = theme === "dark";
  const flux = layoutMode === "flux";

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.key.toLowerCase() === "c" && !e.ctrlKey && !e.metaKey && !e.altKey) setLayoutMode(flux ? "blocs" : "flux");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flux, setLayoutMode]);

  return (
    <div className="uw-island" role="toolbar" aria-label={isAr ? "إعدادات العرض" : "Réglages d'affichage"}>
      <button
        type="button"
        className="uw-seg uw-ibtn"
        data-label={dark ? (isAr ? "الوضع الفاتح" : "Mode clair") : (isAr ? "الوضع الداكن" : "Mode sombre")}
        onClick={toggleTheme}
        aria-label={dark ? "Passer en mode clair" : "Passer en mode sombre"}
      >
        {dark ? <Moon size={16} /> : <Sun size={16} />}
      </button>
      <div className="uw-seg uw-lang2" data-label={isAr ? "اللغة" : "Langue"} role="group">
        <button type="button" aria-pressed={language === "fr"} onClick={() => setLanguage("fr")}>FR</button>
        <button type="button" aria-pressed={language === "ar"} onClick={() => setLanguage("ar")}>ع</button>
      </div>
      <span className="uw-sep" aria-hidden="true" />
      <div className="uw-seg uw-mode" data-label={isAr ? "قارن · C" : "Comparer · touche C"} role="group">
        <button type="button" aria-pressed={!flux} onClick={() => setLayoutMode("blocs")} title="Blocs">
          <LayoutGrid size={15} /><span>{isAr ? "كتل" : "Blocs"}</span>
        </button>
        <button type="button" aria-pressed={flux} onClick={() => setLayoutMode("flux")} title="Sans blocs">
          <Rows3 size={15} /><span>{isAr ? "بدون" : "Sans blocs"}</span>
        </button>
      </div>
      <span className="uw-sep" aria-hidden="true" />
      <Link to="/parametres" className="uw-seg uw-ibtn" data-label={isAr ? "الإعدادات" : "Paramètres"} aria-label="Paramètres">
        <Settings size={16} />
      </Link>
    </div>
  );
};

export default UWTopControls;
