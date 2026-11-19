import React, { useEffect, useState } from "react";
import { CkHalo } from "./CkHalo";
import { Link } from "react-router-dom";
import { Sparkles, X, Clock, Users, ChevronRight, Wallet, Target, Trophy, Building2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { usePresence } from "../../hooks/usePresence";
import { Emo } from "./Emo";

/**
 * Onglet latéral « Missions spéciales » (bord droit de l'écran) :
 * une languette verticale qui ouvre un panneau glissant, et qui se réduit
 * de nouveau en languette (bouton ×, clic sur la languette ou touche Échap).
 */
export const SPECIAL = [
  { id: "s1", emoji: "📷", fr: "Photos du marché de Bab Ezzouar", ar: "صور سوق باب الزوار", reward: "+600 DA", hours: 6, spots: 4, pct: 70, joined: 11, faces: ["IB", "SH", "LK"] },
  { id: "s2", emoji: "🥐", fr: "Relevé des prix du pain (5 boulangeries)", ar: "أسعار الخبز في 5 مخابز", reward: "+450 DA", hours: 20, spots: 9, pct: 35, joined: 6, faces: ["KB", "NA"] },
  { id: "s3", emoji: "🚧", fr: "Signaler les arrêts de bus abîmés", ar: "الإبلاغ عن محطات الحافلات المتضررة", reward: "+300 pts", hours: 46, spots: 15, pct: 15, joined: 3, faces: ["YB"] },
];

/** En-tête commun : total gagnable cette semaine. */
export const SpecialMissionsTeaser: React.FC = () => {
  const { language } = useApp();
  const isAr = language === "ar";
  return (
    <p className="sm-teaser">
      <Sparkles size={14} />
      {isAr ? "حتى " : "Jusqu'à "}<b>1 050 DA</b>{isAr ? " هذه السمانة" : " à gagner cette semaine"}
    </p>
  );
};

/** Liste des missions spéciales (panneau téléphone + colonne droite ordinateur). */
export const SpecialMissionsList: React.FC<{ onGo?: () => void }> = ({ onGo }) => {
  const { language } = useApp();
  const isAr = language === "ar";
  return (
    <ul className="sm-list">
      {SPECIAL.map((m, i) => (
        <li key={m.id} className={m.hours <= 12 ? "is-hot" : ""} style={{ animationDelay: `${80 + i * 60}ms` }}>
          <div className="sm-row">
            <span className="sm-mic"><Emo e={m.emoji} /></span>
            <b>{isAr ? m.ar : m.fr}</b>
            <span className="sm-rw">{m.reward}</span>
          </div>
          <div className="sm-meta">
            <span className={m.hours <= 12 ? "sm-urgent" : ""}>
              {m.hours <= 12 && <i aria-hidden="true" />}
              <Clock size={12} />{isAr ? `${m.hours} سا متبقية` : m.hours <= 12 ? `plus que ${m.hours} h` : `encore ${m.hours} h`}
            </span>
            <span><Users size={12} />{isAr ? `${m.spots} أماكن` : `${m.spots} places`}</span>
          </div>
          <span className="sm-bar"><i className={m.pct >= 85 ? "is-near" : ""} style={{ width: `${m.pct}%`, ["--pct" as string]: m.pct } as React.CSSProperties} /></span>
          <div className="sm-foot">
            <span className="sm-faces" aria-label={`${m.joined} participants`}>
              {m.faces.map((f) => <span key={f}>{f}</span>)}
              <small>{isAr ? `+${m.joined} جيران` : `${m.joined} voisins y sont`}</small>
            </span>
            <Link to="/missions" className="sm-go" onClick={onGo}>
              {isAr ? "شارك" : "Participer"} <ChevronRight size={14} />
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
};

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

      {pres.mounted && <CkHalo state={pres.state} />}
      {pres.mounted && (
        <aside id="sm-panel" data-float dir={isAr ? "rtl" : "ltr"} className="sm-panel" data-anim={pres.state} aria-label={isAr ? "مهام خاصة" : "Missions spéciales"}>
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
          <SpecialMissionsTeaser />
          <SpecialMissionsList onGo={() => setOpen(false)} />
          {/* Raccourcis : missions, classement citoyen (trophée), Smart City, portefeuille */}
          <div className="sm-foot">
            <Link to="/missions" className="sm-all" onClick={() => setOpen(false)}>
              <Target size={15} /> {isAr ? "كل المهام" : "Toutes les missions"}
            </Link>
            <Link to="/classement" className="sm-all sm-trophy" onClick={() => setOpen(false)}>
              <Trophy size={15} className="ck-trophy" /> {isAr ? "الترتيب" : "Classement"}
            </Link>
            <Link to="/smart-city" className="sm-all sm-city" onClick={() => setOpen(false)}>
              <Building2 size={15} /> Smart City
            </Link>
            <Link to="/portefeuille" className="sm-all sm-wallet" onClick={() => setOpen(false)}>
              <Wallet size={15} /> {isAr ? "المحفظة" : "Portefeuille"}
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
};

export default SpecialMissionsTab;
