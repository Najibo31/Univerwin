import React from "react";
import {
  Droplets, Construction, Lightbulb, Trash2, TreePine, ShieldAlert, Bus, Megaphone,
  Sprout, Brush, HeartHandshake, Paintbrush, Lock,
} from "lucide-react";
import { REPORT_CATS, type CivicBadge, type ReportCat, type CivicAction } from "../../data/civic";

export const CAT_ICON: Record<ReportCat, React.ComponentType<{ size?: number }>> = {
  eau: Droplets, voirie: Construction, eclairage: Lightbulb, proprete: Trash2, vert: TreePine, securite: ShieldAlert, transport: Bus,
};
/** Illustration de chaque badge (public/badges) : maquette « Badges illustrés d'après leur titre ». */
const badgeImg = (icon: CivicBadge["icon"]) => `/badges/${icon}.svg`;
const ACTION_ICON: Record<CivicAction["icon"], React.ComponentType<{ size?: number }>> = {
  tree: Sprout, broom: Brush, heart: HeartHandshake, megaphone: Megaphone, paint: Paintbrush,
};

/** Couleur d'une catégorie (claire / sombre) en variables CSS --cc / --ccd. */
export const catStyle = (cat: ReportCat) =>
  ({ ["--cc" as string]: REPORT_CATS[cat].color, ["--ccd" as string]: REPORT_CATS[cat].colorDark } as React.CSSProperties);

/** Bandeau illustré d'un signalement (pas de photo : la catégorie dessine la couverture). */
export const ReportCover: React.FC<{ cat: ReportCat; small?: boolean }> = ({ cat, small }) => {
  const I = CAT_ICON[cat];
  return (
    <div className={`cv-cover ${small ? "is-sm" : ""}`} style={catStyle(cat)} aria-hidden="true">
      <span className="cv-cover-ic"><I size={small ? 26 : 34} /></span>
    </div>
  );
};

export const ActionCover: React.FC<{ icon: CivicAction["icon"] }> = ({ icon }) => {
  const I = ACTION_ICON[icon];
  return (
    <div className="cv-cover is-action" aria-hidden="true">
      <span className="cv-cover-ic"><I size={32} /></span>
    </div>
  );
};

/** Pastille de badge citoyen (verrouillée tant que l'objectif n'est pas atteint). */
export const BadgeTile: React.FC<{ b: CivicBadge; value: number; compact?: boolean }> = ({ b, value, compact }) => {
  const done = value >= b.goal;
  const pct = Math.min(100, Math.round((value / b.goal) * 100));
  return (
    <div className={`cv-badge ${done ? "is-done" : "is-locked"} ${compact ? "is-compact" : ""} t-${b.tier}`}>
      <span className="cv-badge-ic"><img src={badgeImg(b.icon)} alt="" draggable={false} /></span>
      <b>{b.name}</b>
      <span className="cv-badge-ar" lang="ar" dir="rtl">{b.ar}</span>
      <span className="cv-badge-sub">{b.subFr}</span>
      {!compact && <small>{b.descFr}</small>}
      <span className="cv-tier">{b.tier === "pro" ? "Pro" : "Débutant"} · {b.reqFr}</span>
      <span className="cv-bar"><i className={pct >= 85 ? "is-near" : ""} style={{ width: `${pct}%`, ["--pct" as string]: pct } as React.CSSProperties} /></span>
      <div className="cv-badge-foot">
        <span>{Math.min(value, b.goal)}/{b.goal}</span>
        <span className="cv-xp">+{b.xp} XP</span>
        {!done && <Lock size={12} className="cv-lock" />}
      </div>
    </div>
  );
};
