import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Compass, Plus, ShoppingBag, User } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { openPublish } from "../../lib/publishStore";
import { useAutoHideNav } from "../../hooks/useAutoHideNav";

/** Rubriques de la barre du bas — elles sont retirées du menu hamburger pour ne pas les doubler. */
export const BOTTOM_NAV_IDS = ["feed", "explorer", "creer", "marketplace", "profil"];

const NAV_ITEMS = [
  { id: "feed", path: "/", labelFr: "Accueil", labelAr: "الرئيسية", icon: Home },
  { id: "explorer", path: "/explorer", labelFr: "Explorer", labelAr: "استكشاف", icon: Compass },
  { id: "creer", path: "/creer", labelFr: "Poster", labelAr: "نشر", icon: Plus },
  { id: "marketplace", path: "/marketplace", labelFr: "Market", labelAr: "السوق", icon: ShoppingBag },
  { id: "profil", path: "/profil", labelFr: "Profil", labelAr: "حسابي", icon: User },
];

/**
 * Barre du bas (téléphone) : pilule flottante fine, bouton « + » central pour publier.
 * Elle se cache quand on descend et revient dès qu'on remonte.
 */
export const BottomNav: React.FC = () => {
  const { language } = useApp();
  const location = useLocation();
  const isAr = language === "ar";
  const hidden = useAutoHideNav();

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" || location.pathname === "/feed" : location.pathname.startsWith(path);

  return (
    <nav className={`bn-wrap ${hidden ? "is-hidden" : ""}`} aria-label={isAr ? "التنقل" : "Navigation"}>
      <div className="bn-bar">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const label = isAr ? item.labelAr : item.labelFr;
          if (item.id === "creer") {
            return (
              <button type="button" key={item.id} onClick={() => openPublish()} className="bn-plus ck-emb ck-emb-all" aria-label={isAr ? "نشر" : "Publier"} aria-haspopup="dialog">
                <Plus size={24} strokeWidth={2.4} />
              </button>
            );
          }
          const active = isActive(item.path);
          return (
            <Link key={item.id} to={item.path} className={`bn-item ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined}>
              <Icon size={21} strokeWidth={active ? 2.4 : 2} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
