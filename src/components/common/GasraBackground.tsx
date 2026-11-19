import React from "react";

/**
 * Fond du site : une grande courbe de couleur monte du bas de l'écran, file vers le
 * lointain et s'estompe peu à peu (dessinée en CSS : .ck-depth::before / ::after).
 * Couche fixe, sans animation ni flou : rien ne bouge au défilement.
 */
export const GasraBackground: React.FC = () => <div className="ck-depth" aria-hidden="true" />;

export default GasraBackground;
