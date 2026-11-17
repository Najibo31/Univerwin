import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, X, Clock, Users, ChevronRight } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { usePresence } from "../../hooks/usePresence";

/**
 * Onglet latéral « Missions spéciales » (bord droit de l'écran) :
 * une languette verticale qui ouvre un panneau glissant, et qui se réduit
 * de nouveau en languette (bouton ×, clic sur la languette ou touche Échap).
 */
const SPECIAL = [
  { id: "s1", fr: "Photos du marché de Bab Ezzouar", ar: "صور سوق باب الزوار", reward: "+600 DA", hours: 6, spots: 4, pct: 70 },
  { id: "s2", fr: "Relevé des prix du pain (5 boulangeries)", ar: "أسعار الخبز في 5 مخابز", reward: "+450 DA", hours: 20, spots: 9, pct: 35 },
  { id: "s3", fr: "Signaler les arrêts de bus abîmés", ar: "الإبلاغ عن محطات الحافلات المتضررة", reward: "+300 pts", hours: 46, spots: 15, pct: 15 },
];

export const SpecialMissionsTab: React.FC = () => {
  const { language } = useApp();
  const isAr = language === "ar";
  const [open, setOpen] = useState(false);
  const pres = usePresence(open, 260);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={`sm-dock ${open ? "is-open" : ""}`} dir="ltr">
      <button
        type="button"
        className={`sm-tab ${isAr ? "is-ar" : ""}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="sm-panel"
        title={open ? (isAr ? "تصغير" : "Réduire") : (isAr ? "مهام خاصة" : "Missions spéciales")}
      >
        <Sparkles size={16} />
        <span className="sm-tab-l">{isAr ? "مهام خاصة" : "Missions spéciales"}</span>
        <span className="sm-tab-n">{SPECIAL.length}</span>
      </button>

      {pres.mounted && (
        <aside id="sm-panel" dir={isAr ? "rtl" : "ltr"} className="sm-panel" data-anim={pres.state} aria-label={isAr ? "مهام خاصة" : "Missions spéciales"}>
          <header className="sm-head">
            <span className="sm-ic"><Sparkles size={16} /></span>
            <div>
              <b>{isAr ? "مهام خاصة" : "Missions spéciales"}</b>
              <small>{isAr ? "مكافآت مضاعفة، لمدة محدودة" : "Récompenses doublées, durée limitée"}</small>
            </div>
            <button type="button" className="sm-x" onClick={() => setOpen(false)} aria-label={isAr ? "تصغير" : "Réduire"}>
              <X size={16} />
            </button>
          </header>
          <ul className="sm-list">
            {SPECIAL.map((m, i) => (
              <li key={m.id} style={{ animationDelay: `${80 + i * 60}ms` }}>
                <div className="sm-row">
                  <b>{isAr ? m.ar : m.fr}</b>
                  <span className="sm-rw">{m.reward}</span>
                </div>
                <div className="sm-meta">
                  <span><Clock size={12} />{isAr ? `${m.hours} سا متبقية` : `encore ${m.hours} h`}</span>
                  <span><Users size={12} />{isAr ? `${m.spots} أماكن` : `${m.spots} places`}</span>
                </div>
                <span className="sm-bar"><i style={{ width: `${m.pct}%` }} /></span>
                <Link to="/missions" className="sm-go" onClick={() => setOpen(false)}>
                  {isAr ? "شارك" : "Participer"} <ChevronRight size={14} />
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/missions" className="sm-all" onClick={() => setOpen(false)}>
            {isAr ? "كل المهام" : "Toutes les missions"}
          </Link>
        </aside>
      )}
    </div>
  );
};

export default SpecialMissionsTab;
