import React from "react";
import { useApp } from "../../context/AppContext";
import { PaintBackground } from "./PaintBackground";

/**
 * Fond du site — « Route infinie » : uniquement de la couleur, sans aucun trait.
 * Une large bande plus claire part du bas de l'écran et se resserre vers un point
 * lointain (lueur), comme une route qui file à l'infini ; des vagues de couleur
 * très douces avancent sans cesse vers ce point. Les teintes suivent la palette
 * (Lagune / Nuit d'Alger, clair / sombre). Immobile si l'on demande moins d'animations.
 * Mode « flux » (sans blocs) : on garde la peinture animée.
 */
export const GasraBackground: React.FC = () => {
  const { layoutMode } = useApp();
  if (layoutMode === "flux") return <PaintBackground />;
  return (
    <div className="ck-depth" aria-hidden="true">
      <span className="ck-depth-road" />
      <span className="ck-depth-flow" />
      <span className="ck-depth-flow ck-depth-flow-2" />
      <span className="ck-depth-flow ck-depth-flow-3" />
      <span className="ck-depth-glow" />
      <span className="ck-depth-grain" />
    </div>
  );
};

export default GasraBackground;
