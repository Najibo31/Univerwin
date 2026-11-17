import React from "react";

/**
 * Système de signes Gasra — alphabet graphique propriétaire.
 *
 * Tous les signes sortent d'une même construction : une grille de 24 × 24,
 * un trait unique de 2 unités, des angles droits et des quarts de cercle.
 * Ce ne sont ni des caractères tifinagh réinterprétés, ni des lettres arabes
 * déformées : ce sont des signes de la marque, inspirés des strates, des
 * ombres et des ouvertures — ils suggèrent, ils n'expliquent pas.
 */
export const GASRA_SIGNS = {
  /** Trois couches décalées */
  strate: "M3 7H21M3 12H15M9 17H21",
  /** Un volume et son ombre portée */
  ombre: "M4 4H14V14H4Z M14 9H19V19H9V14",
  /** Un mur, une ouverture */
  ouverture: "M5 20V4H19V20 M10 20V13H14V20",
  /** Terrasses en gradins */
  terrasse: "M3 20H8V15H13V10H18V5H21",
  /** Le puits : un axe, une courbe */
  puits: "M12 3V12 M5 12A7 7 0 0 0 19 12",
  /** Le seuil : un passage interrompu */
  seuil: "M3 12H9 M15 12H21 M12 3V8 M12 16V21",
  /** Le relief, ouvert */
  relief: "M3 19L10 7L14 13L16 10L21 19",
  /** La source : un cercle, deux directions */
  source: "M12 8A4 4 0 1 1 12 16A4 4 0 1 1 12 8 M12 2V5 M12 19V22",
} as const;

export type GasraSignName = keyof typeof GASRA_SIGNS;
export const GASRA_SIGN_NAMES = Object.keys(GASRA_SIGNS) as GasraSignName[];

export const GasraSign: React.FC<{
  name: GasraSignName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  title?: string;
}> = ({ name, size = 24, className = "", strokeWidth = 2, title }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="square"
    strokeLinejoin="miter"
    className={`gasra-sign ${className}`}
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : true}
  >
    {title && <title>{title}</title>}
    <path d={GASRA_SIGNS[name]} />
  </svg>
);

export default GasraSign;
