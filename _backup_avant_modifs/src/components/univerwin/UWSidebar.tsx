import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { SIDEBAR_ITEMS } from "../common/Sidebar";
import { useNavBadges } from "../../hooks/useNavBadges";
import { GasraLogo } from "../common/GasraLogo";

/**
 * Menu gauche du template UniverWin (ordinateur) : marque, les 4 rubriques principales
 * (Accueil, Explorer, Marketplace, Missions) et la carte profil. Toutes les autres
 * rubriques sont dans la barre du bas (DesktopDock), comme configuré ; les réglages
 * d'affichage sont dans l'îlot en haut à droite (UWTopControls). Repliable en rail.
 */
const ORDER = ["feed", "explorer", "marketplace", "missions"];
const LABELS_FR: Record<string, string> = { feed: "Accueil" };

export const UWSidebar: React.FC<{ className?: string }> = ({ className = "" }) => {
  const location = useLocation();
  const { language, user, sidebarCollapsed, toggleSidebarCollapsed } = useApp();
  const isAr = language === "ar";
  const badges = useNavBadges();
  const collapsed = sidebarCollapsed;

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" || location.pathname === "/feed" : location.pathname.startsWith(path);

  const items = ORDER.map((id) => SIDEBAR_ITEMS.find((it) => it.id === id)).filter(Boolean) as typeof SIDEBAR_ITEMS;

  return (
    <aside className={`uw-lnav ${collapsed ? "is-collapsed" : ""} ${className}`} aria-label={isAr ? "التنقل" : "Navigation"}>
      <div className="uw-brand">
        <span className="uw-mark"><GasraLogo size="sm" asLink={false} /></span>
        {!collapsed && (
          <span className="uw-brand-text">
            <b>Gas<em>ra</em></b>
            <small>{user.originWilayaName || "Alger"}</small>
          </span>
        )}
        <button
          type="button"
          className="uw-navt"
          onClick={toggleSidebarCollapsed}
          aria-label={collapsed ? "Agrandir le menu" : "Réduire le menu"}
          title={collapsed ? "Agrandir le menu" : "Réduire le menu"}
          aria-expanded={!collapsed}
        >
          {collapsed ? <ChevronsRight size={17} /> : <ChevronsLeft size={17} />}
        </button>
      </div>

      <nav className="uw-nvl">
        {items.map((it) => {
          const Icon = it.icon;
          const active = isActive(it.path);
          const label = isAr ? it.labelAr : LABELS_FR[it.id] || it.labelFr;
          const badge = it.id in badges ? badges[it.id] : it.badge;
          return (
            <Link
              key={it.id}
              to={it.path}
              className={`uw-nb ${active ? "is-active" : ""}`}
              aria-current={active ? "page" : undefined}
              title={collapsed ? label : undefined}
            >
              <span className="uw-i"><Icon size={19} /></span>
              {!collapsed && <span className="uw-l">{label}</span>}
              {badge ? <span className="uw-cnt">{badge}</span> : null}
            </Link>
          );
        })}
      </nav>

      <Link to="/profil" className="uw-mecard" title={collapsed ? user.name : undefined}>
        <span className="uw-av">{user.avatarInitials || user.name.split(" ").map((n) => n[0]).join("")}</span>
        {!collapsed && (
          <span className="uw-mep">
            <b>{user.name}</b>
            <small>@{user.handle || user.name.toLowerCase().replace(/\s+/g, ".")}</small>
          </span>
        )}
      </Link>
    </aside>
  );
};

export default UWSidebar;
