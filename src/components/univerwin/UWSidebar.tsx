import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronsLeft, ChevronsRight, PenLine, Sun, Moon, LayoutGrid, Rows3, Settings, Palette } from "lucide-react";
import { useCkPalette } from "../../lib/ckPalette";
import { useApp } from "../../context/AppContext";
import { SIDEBAR_ITEMS } from "../common/Sidebar";
import { useNavBadges } from "../../hooks/useNavBadges";
import { openPublish } from "../../lib/publishStore";
import { Wordmark } from "../common/Wordmark";

/**
 * Menu gauche (ordinateur) — seul élément de navigation sur ordinateur :
 * plus de dock en bas ni d'îlot en haut. Il tient toujours dans la hauteur de l'écran
 * (les rubriques défilent dans leur zone si l'écran est très bas).
 * Groupes : principal · social · personnel, bouton Poster, réglages compacts, carte profil.
 */
const GROUPS: string[][] = [
  ["feed", "explorer", "marketplace", "missions"],
  ["communauté", "amis", "pages"],
  ["messages", "notifications", "paiements"],
];
const LABELS_FR: Record<string, string> = { feed: "Accueil", "communauté": "Communautés" };

export const UWSidebar: React.FC<{ className?: string }> = ({ className = "" }) => {
  const location = useLocation();
  const {
    language, setLanguage, user, sidebarCollapsed, toggleSidebarCollapsed,
    theme, toggleTheme, layoutMode, setLayoutMode,
  } = useApp();
  const isAr = language === "ar";
  const badges = useNavBadges();
  const collapsed = sidebarCollapsed;
  const dark = theme === "dark";
  const flux = layoutMode === "flux";
  const [pal, setPal] = useCkPalette();

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.key.toLowerCase() === "c" && !e.ctrlKey && !e.metaKey && !e.altKey) setLayoutMode(flux ? "blocs" : "flux");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flux, setLayoutMode]);

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" || location.pathname === "/feed" : location.pathname.startsWith(path);

  const find = (id: string) => SIDEBAR_ITEMS.find((it) => it.id === id)!;

  return (
    <aside className={`uw-lnav ck-lnav ${collapsed ? "is-collapsed" : ""} ${className}`} aria-label={isAr ? "التنقل" : "Navigation"}>
      <div className="uw-brand ck-brand">
        {collapsed ? (
          <Link to="/" className="ck-mini" title="chakayen?">{isAr ? "ش" : "c"}<span>{isAr ? "؟" : "?"}</span></Link>
        ) : (
          <Wordmark size="md" />
        )}
        <button
          type="button"
          className="uw-navt"
          onClick={toggleSidebarCollapsed}
          aria-label={collapsed ? "Agrandir le menu" : "Réduire le menu"}
          title={collapsed ? "Agrandir le menu" : "Réduire le menu"}
          aria-expanded={!collapsed}
        >
          {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
        </button>
      </div>

      <nav className="ck-scroll">
        {GROUPS.map((group, gi) => (
          <div className="uw-nvl" key={gi}>
            {gi > 0 && <span className="uw-nsep" aria-hidden="true" />}
            {group.map((id) => {
              const it = find(id);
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
                  <span className="uw-i"><Icon size={18} /></span>
                  {!collapsed && <span className="uw-l">{label}</span>}
                  {badge ? <span className="uw-cnt">{badge}</span> : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <button type="button" onClick={() => openPublish()} className="uw-pubbtn ck-pub ck-emb" title={collapsed ? (isAr ? "نشر" : "Publier") : undefined} aria-haspopup="dialog">
        <PenLine size={16} />
        {!collapsed && <span>{isAr ? "نشر" : "Publier"}</span>}
      </button>

      {/* Réglages d'affichage compacts (remplacent l'îlot du haut) */}
      <div className="ck-ctrl" role="toolbar" aria-label={isAr ? "إعدادات العرض" : "Réglages d'affichage"}>
        <button type="button" onClick={toggleTheme} title={dark ? "Mode clair" : "Mode sombre"} aria-label={dark ? "Passer en mode clair" : "Passer en mode sombre"}>
          {dark ? <Moon size={15} /> : <Sun size={15} />}
        </button>
        <button type="button" className="ck-lang" onClick={() => setLanguage(isAr ? "fr" : "ar")} title={isAr ? "Français" : "العربية"} aria-label="Changer de langue">
          {isAr ? "FR" : "ع"}
        </button>
        <button type="button" onClick={() => setLayoutMode(flux ? "blocs" : "flux")} title={flux ? "Blocs (touche C)" : "Sans blocs (touche C)"} aria-label="Blocs ou sans blocs">
          {flux ? <Rows3 size={15} /> : <LayoutGrid size={15} />}
        </button>
        <button
          type="button"
          onClick={() => setPal(pal === "alger" ? "lagune" : "alger")}
          title={pal === "alger" ? "Palette : Nuit d'Alger (changer pour Lagune)" : "Palette : Lagune (changer pour Nuit d'Alger)"}
          aria-label="Changer de palette"
          className={pal === "alger" ? "is-on" : ""}
        >
          <Palette size={15} />
        </button>
        <Link to="/parametres" title="Paramètres" aria-label="Paramètres"><Settings size={15} /></Link>
      </div>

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
