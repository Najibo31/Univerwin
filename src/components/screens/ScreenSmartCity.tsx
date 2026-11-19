import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2, Radio, TriangleAlert, CalendarDays, Users, Megaphone, Trophy, Plus, ArrowBigUp, MapPin, Clock, Pin, Share2,
  Check, ChevronDown, Info, Camera,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import {
  WILAYAS_CIVIC, REPORT_CATS, PRIORITY, STATUS, ACTIONS, ANNOUNCES, CIVIC_BADGES, RULES, reportPoints,
  type WilayaCode, type ReportCat, type Priority, type CivicReport,
} from "../../data/civic";
import { useCivic } from "../../lib/civicStore";
import { ReportCover, ActionCover, BadgeTile, catStyle } from "../civic/CivicBits";
import { CkSheet } from "../common/CkSheet";
import { useCkToast } from "../common/CkToast";

/**
 * Smart City : la vie citoyenne de la wilaya.
 * · Signalements : tout citoyen peut signaler, quel que soit son statut ; chaque signalement
 *   rapporte des points, d'autant plus qu'il reçoit de confirmations (flèche ↑ cliquable).
 * · Actions citoyennes sur le terrain · Annonces officielles (pages de l'Annuaire).
 * Le Classement ne compte que les points des signalements (publiés, confirmés, résolus).
 */
export const ScreenSmartCity: React.FC = () => {
  const { language, currentWilaya } = useApp();
  const isAr = language === "ar";
  const L = (fr: string, ar: string) => (isAr ? ar : fr);
  const civic = useCivic();
  const toast = useCkToast();

  const startCode = (WILAYAS_CIVIC.find((w) => currentWilaya.startsWith(w.code))?.code || "16") as WilayaCode;
  const [wil, setWil] = useState<WilayaCode>(startCode);
  const [pick, setPick] = useState(false);
  const [tab, setTab] = useState<"reports" | "actions" | "news">("reports");
  const [form, setForm] = useState(false);
  const W = WILAYAS_CIVIC.find((w) => w.code === wil)!;

  const reports = useMemo(() => civic.allReports.filter((r) => r.wilaya === wil), [civic.allReports, wil]);
  const actions = ACTIONS.filter((a) => a.wilaya === wil);
  const news = ANNOUNCES.filter((a) => a.wilaya === wil).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  const participants = actions.reduce((n, a) => n + a.going + (civic.isJoined(a.id) ? 1 : 0), 0);

  const badgeValue = (m: (typeof CIVIC_BADGES)[number]["metric"]) =>
    m === "reports" ? civic.stats.reports : m === "actions" ? civic.stats.actions : m === "shares" ? civic.stats.shares : m === "confirmsGiven" ? civic.stats.confirmsGiven : civic.stats.days;
  const unlocked = CIVIC_BADGES.filter((b) => badgeValue(b.metric) >= b.goal).length;

  return (
    <div className="cv-page w-full p-3 sm:p-5 space-y-4">
      {/* En-tête : wilaya, direct, choix */}
      <header className="cv-head">
        <span className="cv-head-ic"><Building2 size={22} /></span>
        <div className="cv-head-t">
          <h1>{isAr ? W.ar : W.fr} <span className="cv-code">{W.code}</span></h1>
          <span className="cv-live"><Radio size={13} /> {L("En direct", "مباشر")}</span>
        </div>
        <div className="cv-wsel">
          <button type="button" onClick={() => setPick((v) => !v)} aria-expanded={pick}>
            {L("Wilaya", "الولاية")} <ChevronDown size={15} />
          </button>
          {pick && (
            <div className="cv-wmenu" role="listbox">
              {WILAYAS_CIVIC.map((w) => (
                <button key={w.code} type="button" role="option" aria-selected={w.code === wil} onClick={() => { setWil(w.code); setPick(false); }}>
                  <span className="cv-code">{w.code}</span> {isAr ? w.ar : w.fr}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Chiffres */}
      <div className="cv-stats">
        <div className="cv-stat"><span><TriangleAlert size={14} /> {L("Signalements ouverts", "بلاغات مفتوحة")}</span><b>{reports.filter((r) => r.status !== "resolu").length}</b></div>
        <div className="cv-stat"><span><CalendarDays size={14} /> {L("Actions à venir", "مبادرات قادمة")}</span><b>{actions.length}</b></div>
        <div className="cv-stat"><span><Users size={14} /> {L("Participants (30 j)", "مشاركون (30 يوم)")}</span><b>{participants}</b></div>
        <div className="cv-stat"><span><Megaphone size={14} /> {L("Annonces actives", "إعلانات نشطة")}</span><b>{news.length}</b></div>
      </div>

      {/* Mes badges citoyens */}
      <section className="cv-sec">
        <div className="cv-sec-h">
          <h2><Trophy size={16} /> {L("Mes badges citoyens", "شاراتي المدنية")}</h2>
          <Link to="/classement" className="cv-more">{unlocked} / {CIVIC_BADGES.length} {L("débloqués", "مفتوحة")} · <Trophy size={12} className="ck-trophy" /> {civic.points} pts</Link>
        </div>
        <div className="cv-brow">
          {CIVIC_BADGES.map((b) => <BadgeTile key={b.id} b={b} value={badgeValue(b.metric)} compact />)}
        </div>
      </section>

      {/* Onglets */}
      <div className="cv-tabs" role="tablist">
        {([["reports", L("Signalements", "البلاغات")], ["actions", L("Actions", "المبادرات")], ["news", L("Annonces", "الإعلانات")]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "is-on ck-emb" : ""} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === "reports" && (
        <>
          <button type="button" className="cv-cta ck-emb" onClick={() => setForm(true)}><Plus size={18} /> {L("Signaler", "بلّغ")}</button>
          <p className="cv-hint"><Info size={13} /> {L(`Tout citoyen peut signaler. Au classement : +${RULES.report} pts par signalement, +${RULES.perConfirm} pts par confirmation reçue, +${RULES.resolved} pts s'il est résolu.`, `كل مواطن يقدر يبلّغ. في الترتيب : +${RULES.report} نقطة لكل بلاغ، +${RULES.perConfirm} لكل تأكيد، +${RULES.resolved} إذا تم حله.`)}</p>
          <div className="cv-list">
            {reports.length === 0 && <p className="cv-empty">{L("Aucun signalement pour l'instant dans cette wilaya.", "لا بلاغات حاليا في هذه الولاية.")}</p>}
            {reports.map((r) => <React.Fragment key={r.id}>{ReportCard({ r, isAr })}</React.Fragment>)}
          </div>
        </>
      )}

      {tab === "actions" && (
        <>
          <button type="button" className="cv-cta ck-emb" onClick={() => toast.show(L("Bientôt : proposer une action à ta commune", "قريبا : اقترح مبادرة لبلديتك"))}><Plus size={18} /> {L("Créer une action", "أنشئ مبادرة")}</button>
          <div className="cv-list">
            {actions.length === 0 && <p className="cv-empty">{L("Aucune action prévue pour l'instant.", "لا مبادرات حاليا.")}</p>}
            {actions.map((a) => {
              const joined = civic.isJoined(a.id);
              const going = a.going + (joined ? 1 : 0);
              return (
                <article key={a.id} className="cv-card">
                  <ActionCover icon={a.icon} />
                  <div className="cv-body">
                    <div className="cv-tags"><span className="cv-tag is-cat">{isAr ? a.catAr : a.catFr}</span><span className="cv-tag">{L("Programmé", "مبرمج")}</span></div>
                    <h3>{isAr ? a.titleAr : a.titleFr}</h3>
                    <p>{a.descFr}</p>
                    <div className="cv-meta"><span><CalendarDays size={13} /> {a.when}</span><span><MapPin size={13} /> {a.place}</span></div>
                    <div className="cv-going">
                      <span className="cv-bar"><i style={{ width: `${Math.round((going / a.max) * 100)}%`, ["--pct" as string]: Math.round((going / a.max) * 100) } as React.CSSProperties} /></span>
                      <small><Users size={13} /> {going} / {a.max}</small>
                    </div>
                  </div>
                  <button type="button" className={`cv-join ck-emb ${joined ? "is-on" : ""}`} onClick={() => { civic.toggleJoin(a.id, a.titleFr, a.titleAr); if (!joined) toast.show(L("Inscrit ! À bientôt sur le terrain", "تم التسجيل ! نلتقي في الميدان")); }}>
                    {joined ? <><Check size={15} /> {L("Inscrit", "مسجّل")}</> : L("Participer", "شارك")}
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}

      {tab === "news" && (
        <div className="cv-list">
          {news.length === 0 && <p className="cv-empty">{L("Aucune annonce officielle pour l'instant.", "لا إعلانات رسمية حاليا.")}</p>}
          {news.map((n) => {
            const shared = civic.isShared(n.id);
            return (
              <article key={n.id} className={`cv-card cv-news ${n.pinned ? "is-pinned" : ""}`}>
                <div className="cv-body">
                  <div className="cv-tags">
                    <span className="cv-tag is-cat"><Megaphone size={12} /> {isAr ? n.kindAr : n.kindFr}</span>
                    {n.pinned && <span className="cv-tag is-pin"><Pin size={12} /> {L("Épinglée", "مثبت")}</span>}
                  </div>
                  <h3>{isAr ? n.titleAr : n.titleFr}</h3>
                  <p>{n.descFr}</p>
                  <div className="cv-meta">
                    <Link to={n.sourceId ? `/pages/${n.sourceId}` : "/annuaire"} className="cv-src"><Building2 size={13} /> {n.source}</Link>
                    <span><Clock size={13} /> {n.ago}</span>
                  </div>
                </div>
                <button type="button" className={`cv-share ${shared ? "is-on" : ""}`} onClick={() => { if (!shared) { civic.share(n.id, n.titleFr, n.titleAr); toast.show(L("Annonce relayée à tes voisins", "تمت مشاركة الإعلان مع جيرانك")); } }} aria-label={L("Relayer", "شارك")}>
                  {shared ? <Check size={15} /> : <Share2 size={15} />} <span>{shared ? L("Relayée", "تمت") : L("Relayer", "شارك")}</span>
                </button>
              </article>
            );
          })}
        </div>
      )}

      <ReportForm open={form} onClose={() => setForm(false)} wilaya={wil} onDone={(r) => { civic.addReport(r); setTab("reports"); toast.show(L(`Signalement publié · +${RULES.report} pts`, `تم نشر البلاغ · +${RULES.report} نقطة`)); }} />
      {toast.node}
    </div>
  );

  /* ---------- carte de signalement ---------- */
  function ReportCard({ r, isAr }: { r: CivicReport; isAr: boolean }) {
    const c = civic.confirmsOf(r);
    const on = civic.isConfirmed(r.id);
    const pts = reportPoints({ confirmations: c, status: r.status });
    return (
      <article className={`cv-card cv-report p-${r.priority} s-${r.status}`} style={catStyle(r.cat)}>
        <ReportCover cat={r.cat} />
        <div className="cv-body">
          <div className="cv-tags">
            <span className="cv-tag is-cat">{isAr ? REPORT_CATS[r.cat].ar : REPORT_CATS[r.cat].fr}</span>
            <span className={`cv-tag is-prio`}>{isAr ? PRIORITY[r.priority].ar : PRIORITY[r.priority].fr}</span>
            <span className={`cv-tag is-status`}>{isAr ? STATUS[r.status].ar : STATUS[r.status].fr}</span>
          </div>
          <h3>{isAr ? r.titleAr : r.titleFr}</h3>
          <p>{r.descFr}</p>
          <div className="cv-meta">
            <span><MapPin size={13} /> {r.place}</span>
            <span><Clock size={13} /> {r.ago}</span>
            <span className="cv-by">{r.mine ? (isAr ? "أنت" : "Toi") : r.author}</span>
            <span className="cv-pts" title={isAr ? "نقاط صاحب البلاغ" : "Points rapportés à l'auteur"}>+{pts} pts</span>
          </div>
        </div>
        <button
          type="button"
          className={`cv-up ${on ? "is-on" : ""}`}
          aria-pressed={on}
          disabled={!!r.mine}
          title={r.mine ? (isAr ? "بلاغك" : "Ton signalement") : isAr ? "أكّد هذا البلاغ" : "Confirmer ce signalement"}
          onClick={() => { civic.toggleConfirm(r); if (!on) toast.show(isAr ? "تم التأكيد · شكرا !" : "Confirmé · merci !"); }}
        >
          <ArrowBigUp size={18} /> <b>{c}</b>
        </button>
      </article>
    );
  }
};

/* ---------- formulaire de signalement (ouvert à tous les citoyens) ---------- */
const ReportForm: React.FC<{ open: boolean; onClose: () => void; wilaya: WilayaCode; onDone: (r: CivicReport) => void }> = ({ open, onClose, wilaya, onDone }) => {
  const { language, currentQuartier } = useApp();
  const isAr = language === "ar";
  const L = (fr: string, ar: string) => (isAr ? ar : fr);
  const [cat, setCat] = useState<ReportCat>("voirie");
  const [prio, setPrio] = useState<Priority>("moyenne");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [place, setPlace] = useState(currentQuartier);
  const [err, setErr] = useState(false);

  const submit = () => {
    if (!title.trim()) { setErr(true); return; }
    onDone({
      id: `me-${Date.now()}`, wilaya, cat, priority: prio, status: "ouvert",
      titleFr: title.trim(), titleAr: title.trim(), descFr: desc.trim() || L("Signalé par un habitant du quartier.", "بلّغ عنه أحد سكان الحي."),
      place: place.trim() || currentQuartier, ago: L("à l'instant", "الآن"), confirmations: 0, author: "Toi", mine: true,
    });
    setTitle(""); setDesc(""); setErr(false); onClose();
  };

  return (
    <CkSheet
      open={open}
      onClose={onClose}
      title={L("Nouveau signalement", "بلاغ جديد")}
      sub={L("Ouvert à tous les citoyens, quel que soit ton statut.", "مفتوح لكل المواطنين مهما كان وضعك.")}
      footer={<button type="button" className="cv-cta ck-emb" onClick={submit}><Check size={17} /> {L(`Publier · +${RULES.report} pts`, `انشر · +${RULES.report} نقطة`)}</button>}
    >
      <div className="cv-form">
        <label>{L("Catégorie", "الفئة")}</label>
        <div className="cv-chips">
          {(Object.keys(REPORT_CATS) as ReportCat[]).map((k) => (
            <button key={k} type="button" aria-pressed={cat === k} style={catStyle(k)} onClick={() => setCat(k)}>{isAr ? REPORT_CATS[k].ar : REPORT_CATS[k].fr}</button>
          ))}
        </div>
        <label>{L("Urgence", "الأولوية")}</label>
        <div className="cv-chips">
          {(Object.keys(PRIORITY) as Priority[]).map((k) => (
            <button key={k} type="button" aria-pressed={prio === k} className={`p-${k}`} onClick={() => setPrio(k)}>{isAr ? PRIORITY[k].ar : PRIORITY[k].fr}</button>
          ))}
        </div>
        <label htmlFor="cv-t">{L("Que se passe-t-il ?", "واش صاري ؟")}</label>
        <input id="cv-t" value={title} onChange={(e) => { setTitle(e.target.value); setErr(false); }} placeholder={L("Ex. : lampadaire en panne devant l'école", "مثلا : عمود إنارة معطل قدام المدرسة")} />
        {err && <small className="cv-err">{L("Donne un titre à ton signalement.", "أعط عنوانا لبلاغك.")}</small>}
        <label htmlFor="cv-d">{L("Détails (facultatif)", "تفاصيل (اختياري)")}</label>
        <textarea id="cv-d" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} />
        <label htmlFor="cv-p">{L("Lieu", "المكان")}</label>
        <input id="cv-p" value={place} onChange={(e) => setPlace(e.target.value)} />
        <button type="button" className="cv-photo"><Camera size={16} /> {L("Ajouter une photo", "أضف صورة")}</button>
      </div>
    </CkSheet>
  );
};

export default ScreenSmartCity;
