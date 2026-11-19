import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Trophy, Zap, TriangleAlert, ArrowBigUp, CheckCircle2, Sparkles, Crown, Medal, Award, Building2, Info, Globe2, MapPin } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { CITIZENS, CIVIC_BADGES, WILAYAS_CIVIC, RULES, citizenPoints, levelOf, type WilayaCode } from "../../data/civic";
import { useCivic } from "../../lib/civicStore";
import { BadgeTile } from "../civic/CivicBits";

/**
 * Classement (gamification) : uniquement les citoyens qui ont fait des signalements
 * dans Smart City, et uniquement les points de ces signalements (publication,
 * confirmations reçues des autres citoyens, résolution). Rien d'autre ne compte ici.
 */
export const ScreenLeaderboard: React.FC = () => {
  const { language, user } = useApp();
  const isAr = language === "ar";
  const L = (fr: string, ar: string) => (isAr ? ar : fr);
  const civic = useCivic();
  const [wil, setWil] = useState<"all" | WilayaCode>("all");
  const [tab, setTab] = useState<"top" | "badges" | "hist">("top");

  const me = {
    id: "me", name: user.name, initials: user.avatarInitials || user.name.split(" ").map((n) => n[0]).join("").slice(0, 2),
    hue: "var(--p-btn)", wilaya: "16" as WilayaCode, quartier: "Bab Ezzouar", pts: civic.points, reports: civic.stats.reports, isMe: true,
  };
  const ranked = useMemo(() => {
    const list = [
      ...CITIZENS.map((c) => ({ id: c.id, name: c.name, initials: c.initials, hue: c.hue, wilaya: c.wilaya, quartier: c.quartier, pts: citizenPoints(c), reports: c.reports, isMe: false })),
      me,
    ].filter((c) => c.reports > 0); // seuls ceux qui ont fait au moins un signalement
    return list.filter((c) => wil === "all" || c.wilaya === wil).sort((a, b) => b.pts - a.pts);
  }, [wil, civic.points]); // eslint-disable-line react-hooks/exhaustive-deps

  const myRank = ranked.findIndex((c) => c.isMe) + 1;
  const { cur, next } = levelOf(civic.points);
  const pct = next ? Math.round(((civic.points - cur.min) / (next.min - cur.min)) * 100) : 100;
  const badgeValue = (m: (typeof CIVIC_BADGES)[number]["metric"]) =>
    m === "reports" ? civic.stats.reports : m === "actions" ? civic.stats.actions : m === "shares" ? civic.stats.shares : m === "confirmsGiven" ? civic.stats.confirmsGiven : civic.stats.days;
  const top3 = ranked.slice(0, 3);
  const podium = [top3[1], top3[0], top3[2]].filter(Boolean);
  const wName = (code: string) => WILAYAS_CIVIC.find((w) => w.code === code)?.[isAr ? "ar" : "fr"] || "";

  return (
    <div className="cv-page w-full p-3 sm:p-5 space-y-4">
      <div>
        <h1 className="cv-title"><Trophy size={24} className="ck-trophy" /> {L("Classement", "الترتيب")}</h1>
        <p className="cv-subtitle">{L("Les signalements faits dans Smart City : publiés, confirmés par les autres citoyens et résolus.", "البلاغات في المدينة الذكية : المنشورة، المؤكدة من المواطنين والمحلولة.")}</p>
      </div>

      {/* Ma carte */}
      <section className="cv-card cv-me">
        <div className="cv-me-top">
          <span className="cv-lvl"><Award size={20} /><small>{L("Niv.", "مستوى")} {cur.n}</small></span>
          <div className="cv-me-id">
            <b>{user.name}</b>
            <span className="cv-chip">{isAr ? cur.ar : cur.fr}</span>
            <div className="cv-me-sub">
              <span><Zap size={13} /> {civic.points} pts</span>
              <span>{L("Rang", "الرتبة")} #{myRank || "—"}</span>
              <span><MapPin size={13} /> Alger</span>
            </div>
          </div>
        </div>
        <div className="cv-next">
          <span>{next ? L(`Prochain niveau : ${next.fr}`, `المستوى القادم : ${next.ar}`) : L("Niveau maximum", "أعلى مستوى")}</span>
          <span>{civic.points} / {next ? next.min : cur.min}</span>
        </div>
        <span className="cv-bar is-lg"><i style={{ width: `${pct}%`, ["--pct" as string]: pct } as React.CSSProperties} className={pct >= 85 ? "is-near" : ""} /></span>
        <div className="cv-mstats">
          <div><TriangleAlert size={15} /><b>{civic.stats.reports}</b><small>{L("Signalements", "بلاغات")}</small></div>
          <div><ArrowBigUp size={15} /><b>{civic.stats.confirmsReceived}</b><small>{L("Confirmations", "تأكيدات")}</small></div>
          <div><CheckCircle2 size={15} /><b>{civic.stats.resolved}</b><small>{L("Résolus", "محلولة")}</small></div>
          <div><Sparkles size={15} /><b>{civic.points}</b><small>{L("Score", "النقاط")}</small></div>
        </div>
      </section>

      {/* Wilayas */}
      <div className="cv-wchips scrollbar-none">
        <button type="button" aria-pressed={wil === "all"} onClick={() => setWil("all")}><Globe2 size={14} /> {L("Tout", "الكل")}</button>
        {WILAYAS_CIVIC.map((w) => (
          <button key={w.code} type="button" aria-pressed={wil === w.code} onClick={() => setWil(w.code)}><MapPin size={13} /> {isAr ? w.ar : w.fr}</button>
        ))}
      </div>

      {/* Onglets */}
      <div className="cv-tabs" role="tablist">
        {([["top", L("Top citoyens", "الأوائل")], ["badges", L("Badges", "الشارات")], ["hist", L("Historique", "السجل")]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "is-on ck-emb" : ""} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === "top" && (
        <>
          {ranked.length === 0 ? (
            <p className="cv-empty">{L("Personne n'a encore participé dans cette wilaya. Sois le premier !", "لا أحد شارك بعد في هذه الولاية. كن الأول !")}</p>
          ) : (
            <div className="cv-podium">
              {podium.map((c) => {
                const r = ranked.indexOf(c) + 1;
                return (
                  <div key={c.id} className={`cv-pod r-${r} ${c.isMe ? "is-me" : ""}`}>
                    <span className="cv-pav" style={{ background: c.hue }}>
                      {c.initials}
                      <i>{r === 1 ? <Crown size={13} /> : <Medal size={12} />}</i>
                    </span>
                    <b>{c.isMe ? L("Toi", "أنت") : c.name.split(" ")[0]}</b>
                    <small>{c.pts.toLocaleString("fr-FR")} pts</small>
                    <span className="cv-step">{r}</span>
                  </div>
                );
              })}
            </div>
          )}
          <ol className="cv-rank">
            {ranked.slice(3).map((c, i) => (
              <li key={c.id} className={`cv-card cv-row ${c.isMe ? "is-me" : ""}`}>
                <span className="cv-pos">{i + 4}</span>
                <span className="cv-av" style={{ background: c.hue }}>{c.initials}</span>
                <span className="cv-who">
                  <b>{c.isMe ? `${c.name} (${L("toi", "أنت")})` : c.name}</b>
                  <small>{c.reports} {c.reports > 1 ? L("signalements", "بلاغات") : L("signalement", "بلاغ")} · {c.quartier}, {wName(c.wilaya)}</small>
                </span>
                <span className="cv-score"><b>{c.pts.toLocaleString("fr-FR")}</b><small>pts</small></span>
              </li>
            ))}
          </ol>
          <div className="cv-card cv-rules">
            <h3><Info size={15} /> {L("Comment gagner des points", "كيف تربح النقاط")}</h3>
            <p className="cv-hint">{L("Seuls tes signalements Smart City comptent. Plus les autres citoyens les confirment (flèche ↑), plus tu montes.", "بلاغاتك في المدينة الذكية فقط تحسب. كلما أكدها المواطنون (السهم ↑)، كلما تقدمت.")}</p>
            <ul>
              <li><span>{L("Publier un signalement", "نشر بلاغ")}</span><b>+{RULES.report}</b></li>
              <li><span>{L(`Chaque confirmation reçue (jusqu'à +${RULES.confirmCap} par signalement)`, `كل تأكيد تتلقاه (حتى +${RULES.confirmCap} لكل بلاغ)`)}</span><b>+{RULES.perConfirm}</b></li>
              <li><span>{L("Signalement résolu", "بلاغ تم حله")}</span><b>+{RULES.resolved}</b></li>

            </ul>
            <Link to="/smart-city" className="cv-cta ck-emb"><Building2 size={17} /> {L("Faire un signalement", "قدّم بلاغا")}</Link>
          </div>
        </>
      )}

      {tab === "badges" && (
        <div className="cv-bgrid">
          {CIVIC_BADGES.map((b) => <BadgeTile key={b.id} b={b} value={badgeValue(b.metric)} />)}
        </div>
      )}

      {tab === "hist" && (
        <ol className="cv-hist">
          {civic.state.history.map((h) => (
            <li key={h.id} className="cv-card">
              <span className="cv-hpts">+{h.pts}</span>
              <span className="cv-who">
                <b>{isAr ? h.ar : h.fr}</b>
                <small>{new Date(h.t).toLocaleDateString(isAr ? "ar-DZ" : "fr-FR", { weekday: "long", day: "numeric", month: "long" })}</small>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

export default ScreenLeaderboard;
