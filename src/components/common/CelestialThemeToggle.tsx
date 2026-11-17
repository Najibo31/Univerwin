import React, { useState } from "react";
import { useApp } from "../../context/AppContext";

/**
 * CelestialThemeToggle
 * Sélecteur de mode Nuit / Jour innovant et tactile d'inspiration avant-gardiste.
 * Remplace les classiques icônes soleil/lune par un cadran d'éclipse céleste
 * (basalte et bleu spectral la nuit, chaux et terre rouge le jour).
 */
export const CelestialThemeToggle: React.FC<{ className?: string }> = ({
  className = "",
}) => {
  const { theme, toggleTheme } = useApp();
  const isDark = theme === "dark";
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={toggleTheme}
      dir="ltr"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative flex items-center justify-center p-1 rounded-2xl transition-all duration-300 focus:outline-hidden ${className}`}
      title={isDark ? "Mode Crépuscule actif · Passer au Zénith diurne" : "Mode Zénith actif · Passer au Crépuscule"}
      aria-label="Changer de thème céleste"
    >
      {/* Capsule extérieure avec bordure en dégradé irisé */}
      <div className="no-gradient-border relative w-12 h-7 rounded-full p-0.5 bg-gasra-surface-subtle/80 border border-gasra-surface-border group-hover:border-[#5FA3D1]/60 backdrop-blur-md transition-all duration-300 shadow-inner flex items-center">
        {/* Halo orbital en arrière-plan */}
        <div
          className={`absolute inset-0 rounded-full transition-opacity duration-500 pointer-events-none ${
            isDark
              ? "bg-[#5FA3D1]/10 opacity-90"
              : "bg-[#C4552D]/10 opacity-70"
          }`}
        />

        {/* Micro-étoiles / étincelles en mode nuit */}
        {isDark && (
          <div className="absolute right-2 top-1.5 w-1 h-1 rounded-full bg-[#5FA3D1] opacity-60" />
        )}
        {!isDark && (
          <div className="absolute left-2 top-1.5 w-1 h-1 rounded-full bg-[#C4552D] opacity-50" />
        )}

        {/* Sphère céleste glissante & rotative (L'orbe d'éclipse) */}
        <div
          className={`no-gradient-border relative w-5 h-5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] shadow-md flex items-center justify-center overflow-hidden ${
            isDark
              ? "translate-x-5 bg-[#24201B] border border-[#5FA3D1]/70 shadow-[2px_2px_0_rgba(0,0,0,0.4)]"
              : "translate-x-0 bg-[#C4552D] border border-[#C4552D] shadow-[2px_2px_0_rgba(27,42,65,0.2)]"
          }`}
        >
          {/* Cratère / Éclipse intérieure */}
          {isDark ? (
            <div className="relative w-full h-full flex items-center justify-center">
              {/* Croissant bleu spectral, point de terre */}
              <div className="w-3.5 h-3.5 rounded-full bg-transparent border-t-2 border-r-2 border-[#5FA3D1] rotate-45 transform" />
              <div className="absolute w-1 h-1 rounded-full bg-[#E0784F] top-1 right-1" />
            </div>
          ) : (
            <div className="relative w-full h-full flex items-center justify-center">
              {/* Noyau solaire radiant */}
              <div className="w-2.5 h-2.5 rounded-full bg-[#FBFAF6]" />
            </div>
          )}
        </div>
      </div>

      {/* Micro-indicateur d'état flottant au survol */}
      {isHovered && (
        <span className="no-gradient-border absolute -bottom-7 right-0 whitespace-nowrap text-[10px] font-bold px-2 py-0.5 rounded-md bg-gasra-surface border border-gasra-surface-border text-gasra-text shadow-lg pointer-events-none z-50">
          {isDark ? "Crépuscule" : "Zénith"}
        </span>
      )}
    </button>
  );
};
