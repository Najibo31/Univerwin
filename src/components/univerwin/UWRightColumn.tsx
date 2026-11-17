import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { PEOPLE } from "../../data/people";
import { SpecialMissionsList, SpecialMissionsTeaser } from "../common/SpecialMissionsTab";
import { Sparkles } from "lucide-react";
import { ORAN_SCENE } from "../../assets/oranScene";

/**
 * Colonne droite (ordinateur, ≥ 1280 px) : carte « Mes points » (relief 3D au survol)
 * et « Qui suivre ».
 */
export const UWRightColumn: React.FC<{ className?: string }> = ({ className = "" }) => {
  const { user, language } = useApp();
  const isAr = language === "ar";
  const [follow, setFollow] = useState<Record<string, boolean>>({});
  const points = user.points ?? 0;
  const toNext = Math.max(0, 2060 - points);

  return (
    <aside className={`uw-rcol ${className}`} aria-label={isAr ? "اقتراحات" : "Suggestions"}>

      {/* Carte points / wallet (la salutation est passée en haut du fil) */}
      <section className="uw-box uw-walm wallet-hero uw-hello">
        <span className="uw-wbg" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ORAN_SCENE }} />
        <span className="uw-wgrad" aria-hidden="true" />
        <span className="uw-hlabel">{isAr ? "نقاطي" : "Mes points"}</span>
        <div className="uw-hpts">
          <div className="uw-wtop">
            <b className="uw-n">{points.toLocaleString("fr-FR")} <small>points</small></b>
            <span className="uw-badge-ok">+120 {isAr ? "هذا الأسبوع" : "cette semaine"}</span>
          </div>
          <div className="uw-wlvl">
            <span>{isAr ? user.levelTitleAr : user.levelTitleFr}</span>
            <span>{toNext.toLocaleString("fr-FR")} {isAr ? "للمستوى القادم" : "avant le niveau suivant"}</span>
          </div>
          <span className="uw-wbar"><i style={{ width: `${Math.min(100, Math.round((points / 2060) * 100))}%` }} /></span>
        </div>
        <Link to="/portefeuille" className="uw-btn uw-btn-orn">
          {isAr ? "عرض المحفظة" : "Voir le wallet"} <ArrowRight size={16} />
        </Link>
      </section>

      {/* Missions spéciales (ordinateur) — au-dessus de « Qui suivre » */}
      <section className="uw-box gasra-card-glass rounded-3xl uw-smbox">
        <div className="uw-bh">
          <h3><span className="sm-twinkle"><Sparkles size={16} /></span>{isAr ? "مهام خاصة" : "Missions spéciales"}</h3>
          <Link to="/missions">{isAr ? "الكل" : "Voir tout"}</Link>
        </div>
        <SpecialMissionsTeaser />
        <SpecialMissionsList />
      </section>

      <section className="uw-box gasra-card-glass rounded-3xl">
        <div className="uw-bh">
          <h3>{isAr ? "من تتابع" : "Qui suivre"}</h3>
          <Link to="/amis">{isAr ? "الكل" : "Voir tout"}</Link>
        </div>
        {PEOPLE.slice(0, 3).map((p) => (
          <div className="uw-sug" key={p.id}>
            <span className="uw-av" style={{ background: p.hue }}>{p.initials}</span>
            <span className="uw-sm">
              <b>{p.name}</b>
              <small>{p.bio}, {p.wilaya}</small>
            </span>
            <button
              type="button"
              className={`uw-fbtn ${follow[p.id] ? "is-on" : ""}`}
              aria-pressed={!!follow[p.id]}
              onClick={() => setFollow((f) => ({ ...f, [p.id]: !f[p.id] }))}
            >
              {follow[p.id] ? <><Check size={14} /> Suivi</> : "Suivre"}
            </button>
          </div>
        ))}
      </section>

      {/* Événements et tendances : retirés de la colonne droite (allègement) */}
    </aside>
  );
};

export default UWRightColumn;
