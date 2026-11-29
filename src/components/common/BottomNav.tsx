import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Compass, MessageCircle, ShoppingBag, User, BookUser } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useNavBadges } from "../../hooks/useNavBadges";
import { useAutoHideNav } from "../../hooks/useAutoHideNav";

/* Accueil · Explorer · Messages · Market · Profil (29/11 : Messages descend au centre, sur un fond à part ;
   la Recherche monte en haut, à côté des notifications). La recherche regroupe Amis et Communautés. Publier est en haut à gauche.
   L'Annuaire a son bouton flottant juste au-dessus de la barre (à gauche) ;
   Classement et Smart City sont dans le panneau des missions (bouton latéral). */
const NAV_ITEMS = [
  { id: "feed", path: "/", labelFr: "Accueil", labelAr: "الرئيسية", icon: Home },
  { id: "explorer", path: "/explorer", labelFr: "Explorer", labelAr: "استكشاف", icon: Compass },
  { id: "messages", path: "/messages", labelFr: "Messages", labelAr: "الرسائل", icon: MessageCircle },
  { id: "marketplace", path: "/marketplace", labelFr: "Market", labelAr: "السوق", icon: ShoppingBag },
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

  const onAnnuaire = location.pathname.startsWith("/annuaire") || location.pathname.startsWith("/pages");
  return (
    <>
    {/* Annuaire : bouton flottant au-dessus du menu (suit la barre quand elle se cache) */}
    <Link
      to="/annuaire"
      className={`ck-fab ck-emb ${hidden ? "is-hidden" : ""} ${onAnnuaire ? "is-on" : ""}`}
      aria-label={isAr ? "الدليل : الصفحات الرسمية" : "Annuaire des pages officielles"}
      title={isAr ? "الدليل" : "Annuaire"}
    >
      <BookUser size={20} strokeWidth={2.1} />
      <span>{isAr ? "الدليل" : "Annuaire"}</span>
    </Link>
    <nav className={`bn-wrap ${hidden ? "is-hidden" : ""}`} aria-label={isAr ? "التنقل" : "Navigation"}>
      <div className="bn-bar">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const label = isAr ? item.labelAr : item.labelFr;
          const active = isActive(item.path);
          return (
            <Link key={item.id} to={item.path} className={`bn-item ${item.id === "messages" ? "bn-msg" : ""} ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined}>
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
    </>
  );
};
