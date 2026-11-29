import React, { useEffect, useState } from "react";
import { Bell, PenLine, Search } from "lucide-react";
import { openSearch } from "./SearchOverlay";
import { Wordmark } from "./Wordmark";
import { useApp } from "../../context/AppContext";
import { NotificationDropdown } from "./NotificationDropdown";
import { openPublish } from "../../lib/publishStore";

/**
 * En-tête du téléphone (19/11) : plus de menu ☰ ni de barre chargée.
 *   [ Publier ]        chakayen?        [ Recherche ][ Notifications ]
 * (29/11) Messages est descendu au centre de la barre du bas ; la Recherche est montée ici.
 * Il se cache quand on descend et revient quand on remonte (géré par MobileTop).
 * Tout en haut de la page il est transparent ; dès que le contenu passe dessous,
 * un voile flouté à 50 % crée une légère barrière.
 * La langue et le thème sont dans Paramètres ; Amis / Pages / Communautés dans la recherche (barre du bas).
 */
export const TopNavbar: React.FC = () => {
  const { language, unreadNotificationsCount } = useApp();
  const isAr = language === "ar";
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled((window.scrollY || document.documentElement.scrollTop) > 6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`ck-head ${scrolled ? "is-scrolled" : ""}`}>
      <button
        type="button"
        className="ck-head-btn ck-head-pub ck-emb"
        onClick={() => openPublish()}
        aria-label={isAr ? "نشر" : "Publier"}
        title={isAr ? "نشر" : "Publier"}
        aria-haspopup="dialog"
      >
        <PenLine size={19} strokeWidth={2.2} />
      </button>

      <Wordmark size="sm" className="ck-head-word" />

      <div className="ck-head-r">
      {/* Recherche : amis, communautés, pages, commerces */}
      <button type="button" onClick={() => openSearch()} className="ck-head-btn ck-head-search" aria-label={isAr ? "بحث" : "Recherche"} title={isAr ? "بحث" : "Recherche"} aria-haspopup="dialog">
        <Search size={19} strokeWidth={2.2} />
      </button>
      <button
        type="button"
        onClick={() => setNotificationsOpen(!notificationsOpen)}
        data-notif-trigger
        className={`ck-head-btn ck-head-bell ${notificationsOpen ? "is-on" : ""}`}
        aria-label={isAr ? "الإشعارات" : "Notifications"}
        aria-expanded={notificationsOpen}
      >
        <Bell size={19} strokeWidth={2.2} />
        {unreadNotificationsCount > 0 && <span className="ck-head-dot">{unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}</span>}
      </button>
      </div>

      <NotificationDropdown isOpen={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
    </header>
  );
};
