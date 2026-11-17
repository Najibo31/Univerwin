import React from "react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";

/**
 * Marque écrite « chakayen? » (remplace le logo pour le moment).
 * Latin : Syne ExtraBold, lettres serrées, point d'interrogation incliné en couleur d'accent.
 * Arabe : « شاكاين؟ » en Lalezar.
 */
export const Wordmark: React.FC<{ size?: "sm" | "md" | "lg"; asLink?: boolean; className?: string }> = ({
  size = "md",
  asLink = true,
  className = "",
}) => {
  const { language } = useApp();
  const isAr = language === "ar";
  const content = (
    <span className={`ck-word ck-${size} ${isAr ? "is-ar" : ""} ${className}`} aria-label="chakayen?">
      {isAr ? (
        <>شاكاين<span className="ck-q">؟</span></>
      ) : (
        <>chakayen<span className="ck-q">?</span></>
      )}
    </span>
  );
  return asLink ? (
    <Link to="/" className="ck-link" title="Accueil">{content}</Link>
  ) : (
    content
  );
};

export default Wordmark;
