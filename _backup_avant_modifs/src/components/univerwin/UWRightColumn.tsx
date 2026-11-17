import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ArrowRight, CalendarDays, MapPin, Check, TrendingUp } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { PEOPLE } from "../../data/people";
import { ORAN_SCENE } from "../../assets/oranScene";

/**
 * Colonne droite de la structure UniverWin (style Patrimoine, ordinateur) :
 * recherche, carte wallet (velours + scène de ville, relief 3D), « Qui suivre »,
 * « Événements près de toi » et « On en parle » (tendances).
 */
const EVENTS = [
  { id: "e1", title: "Don de sang", d: "22", m: "nov.", when: "Samedi", where: "Maison de jeunes, Bab Ezzouar" },
  { id: "e2", title: "Nettoyage du front de mer", d: "24", m: "nov.", when: "Dimanche", where: "Plage des Sablettes" },
];
const TRENDS = [
  { cat: "Ma ville", tag: "#TravauxCité8Mai", n: "2 140 publications", up: true },
  { cat: "Environnement", tag: "#Alger200Arbres", n: "960 publications", up: true },
  { cat: "Culture", tag: "#NuitDuPatrimoine", n: "780 publications", up: false },
  { cat: "Transport", tag: "Nouvelle ligne de tramway", n: "580 publications", up: false },
  { cat: "Sport", tag: "USMA, match de dimanche", n: "4 200 publications", up: false },
];

export const UWRightColumn: React.FC<{ className?: string }> = ({ className = "" }) => {
  const { user, language } = useApp();
  const isAr = language === "ar";
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [follow, setFollow] = useState<Record<string, boolean>>({});
  const points = user.points ?? 0;
  const toNext = Math.max(0, 2060 - points);

  return (
    <aside className={`uw-rcol ${className}`} aria-label={isAr ? "اقتراحات" : "Suggestions"}>
      <form
        className="uw-srch"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) navigate(`/explorer?q=${encodeURIComponent(q.trim())}`);
        }}
      >
        <Search size={18} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={isAr ? "ابحث في قصرة" : "Rechercher dans Gasra"} aria-label="Rechercher" />
      </form>

      <section className="uw-box uw-walm wallet-hero">
        <span className="uw-wbg" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ORAN_SCENE }} />
        <span className="uw-wgrad" aria-hidden="true" />
        <div className="uw-wtop">
          <small>{isAr ? "محفظتي" : "Mon wallet"}</small>
          <span className="uw-badge-ok">+120 cette semaine</span>
        </div>
        <b className="uw-n">
          {points.toLocaleString("fr-FR")} <small>points</small>
        </b>
        <div className="uw-wlvl">
          <span>{isAr ? user.levelTitleAr : user.levelTitleFr}</span>
          <span>{toNext.toLocaleString("fr-FR")} avant le niveau suivant</span>
        </div>
        <span className="uw-wbar"><i style={{ width: `${Math.min(100, Math.round((points / 2060) * 100))}%` }} /></span>
        <Link to="/portefeuille" className="uw-btn uw-btn-orn">
          {isAr ? "عرض المحفظة" : "Voir le wallet"} <ArrowRight size={16} />
        </Link>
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

      <section className="uw-box gasra-card-glass rounded-3xl">
        <div className="uw-bh">
          <h3>{isAr ? "فعاليات قريبة" : "Événements près de toi"}</h3>
          <Link to="/explorer">{isAr ? "الكل" : "Voir tout"}</Link>
        </div>
        {EVENTS.map((e) => (
          <Link to="/explorer" className="uw-evm" key={e.id}>
            <span className="uw-edt"><b>{e.d}</b>{e.m}</span>
            <span className="uw-etx">
              <b>{e.title}</b>
              <small><CalendarDays size={12} /> {e.d} {e.m}, {e.when}</small>
              <small><MapPin size={12} /> {e.where}</small>
            </span>
          </Link>
        ))}
      </section>

      <section className="uw-box gasra-card-glass rounded-3xl">
        <div className="uw-bh">
          <h3>{isAr ? "حديث المدينة" : `On en parle à ${user.originWilayaName || "Alger"}`}</h3>
        </div>
        <ol className="uw-trl">
          {TRENDS.map((t, i) => (
            <li key={t.tag}>
              <Link to="/explorer">
                <span className="uw-rk">{i + 1}</span>
                <span className="uw-tt"><small>{t.cat}</small><b>{t.tag}</b><small>{t.n}</small></span>
                {t.up && <TrendingUp size={16} className="uw-up" />}
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </aside>
  );
};

export default UWRightColumn;
