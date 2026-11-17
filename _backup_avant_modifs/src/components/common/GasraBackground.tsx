import React from "react";
import { useApp } from "../../context/AppContext";
import { PaintBackground } from "./PaintBackground";

/**
 * Fond du site — style « patrimoine » (maquette UniverWin) :
 *  - mode blocs : fond uni (sombre : halo + ciel de petites étoiles)
 *  - mode sans blocs (flux) : peinture/dégradé mesh animé aux couleurs de la palette choisie
 */
export const GasraBackground: React.FC = () => {
  const { layoutMode } = useApp();
  return layoutMode === "flux" ? <PaintBackground /> : (
    <div className="uw-bg" aria-hidden="true"><span className="uw-stars" /><span className="uw-stars2" /></div>
  );
};

export default GasraBackground;
