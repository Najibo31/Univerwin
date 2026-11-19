import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Compass, Search, ShoppingBag, MessageCircle, User } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { openSearch } from "./SearchOverlay";
import { useNavBadges } from "../../hooks/useNavBadges";
import { useAutoHideNav } from "../../hooks/useAutoHideNav";

/** Rubriques de la barre du bas — elles sont retirées du menu hamburger pour ne pas les doubler. */
export const BOTTOM_NAV_IDS = ["feed", "explorer", "recherche", "marketplace", "messages", "profil"];

/* (19/11) Accueil · Explorer · [Recherche] · Market · Messages · Profil
   La recherche (au centre) regroupe aussi Amis, Communautés et Pages. Publier est en haut à gauche. */
const NAV_ITEMS = [
  { id: "feed", path: "/", labelFr: "Accueil", labelAr: "الرئيسية", icon: Home },
  { id: "explorer", path: "/explorer", labelFr: "Explorer", labelAr: "استكشاف", icon: Compass },
  { id: "recherche", path: "", labelFr: "Recherche", labelAr: "بحث", icon: Search },
  { id: "marketplace", path: "/marketplace", labelFr: "Market", labelAr: "السوق", icon: ShoppingBag },
  { id: "messages", path: "/messages", labelFr: "Messages", labelAr: "الرسائل", icon: MessageCircle },
  { id: "profil", path: "/profil", labelFr: "Profil", labelAr: "حسابي", icon: User },
];

/**
 * Barre du bas (téléphone) : pilule flottante fine, bouton de recherche au centre.
 * Elle se cache quand on descend et revient dès qu'on remonte.
 */
export const BottomNav: React.FC = () => {
  const { language } = useApp();
  const location = useLocation();
  const isAr = language === "ar";
  const hidden = useAutoHideNav();
  const badges = useNavBadges();

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" || location.pathname === "/feed" : location.pathname.startsWith(path);

  return (
    <nav className={`bn-wrap ${hidden ? "is-hidden" : ""}`} aria-label={isAr ? "التنقل" : "Navigation"}>
      <div className="bn-bar">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const label = isAr ? item.labelAr : item.labelFr;
          if (item.id === "recherche") {
            return (
              <button type="button" key={item.id} onClick={() => openSearch()} className="bn-item bn-search-it" aria-label={label} aria-haspopup="dialog">
                <span className="bn-ic"><Search size={21} strokeWidth={2} /></span>
                <span>{label}</span>
              </button>
            );
          }
          const active = isActive(item.path);
          return (
            <Link key={item.id} to={item.path} className={`bn-item ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined}>
              <span className="bn-ic">
                <Icon size={21} strokeWidth={active ? 2.3 : 2} />
                {item.id === "messages" && badges.messages ? <i className="bn-badge">{badges.messages}</i> : null}
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
