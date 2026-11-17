import React, { useState } from "react";
import { Lightbulb, Trash2, Bus, Construction, Megaphone, Check, Vote, MapPin } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { CkModal } from "../common/CkModal";
import { useCkToast } from "../common/CkToast";
import { useDemo, setDemo } from "../../lib/demoStore";

/**
 * Ma ville — participation citoyenne (repris du projet UniverWin) :
 * signalement (catégorie, description, adresse) avec suivi « Mes signalements »,
 * et budget participatif avec vote (+20 points par vote).
 */
const CATS = [
  { id: "Éclairage", ar: "الإنارة", icon: Lightbulb },
  { id: "Propreté", ar: "النظافة", icon: Trash2 },
  { id: "Transport", ar: "النقل", icon: Bus },
  { id: "Voirie", ar: "الطرقات", icon: Construction },
];
const STEPS = [
  { fr: "Reçu", ar: "مستلم" },
  { fr: "Transmis à l'APC", ar: "أُرسل للبلدية" },
  { fr: "En cours", ar: "قيد المعالجة" },
  { fr: "Résolu", ar: "تم الحل" },
];
const PROJECTS = [
  { id: "b1", fr: "Aire de jeux à la Cité 5 Juillet", ar: "مساحة لعب في حي 5 جويلية", cost: "4,2 M DA", votes: 812 },
  { id: "b2", fr: "Éclairage LED du boulevard de l'Université", ar: "إنارة LED لنهج الجامعة", cost: "6,8 M DA", votes: 640 },
  { id: "b3", fr: "Jardin partagé derrière le marché", ar: "حديقة مشتركة خلف السوق", cost: "2,1 M DA", votes: 455 },
];

export const CityCivic: React.FC = () => {
  const { language, user, updateUser } = useApp();
  const isAr = language === "ar";
  const L = (fr: string, ar: string) => (isAr ? ar : fr);
  const reports = useDemo((s) => s.reports);
  const votes = useDemo((s) => s.budgetVotes);
  const toast = useCkToast();
  const [open, setOpen] = useState(false);
  const [cat, setCat] = useState(CATS[0].id);
  const [text, setText] = useState("");
  const [place, setPlace] = useState("");
  const [err, setErr] = useState("");
  const total = PROJECTS.reduce((n, p) => n + p.votes + (votes[p.id] ? 1 : 0), 0);

  const send = () => {
    if (text.trim().length < 10) return setErr(L("Décris le problème (10 caractères minimum).", "صف المشكلة (10 أحرف على الأقل)."));
    if (place.trim().length < 3) return setErr(L("Indique une adresse ou un repère.", "أضف عنوانا أو معلما."));
    setDemo((s) => ({ reports: [{ id: `R-${1043 + s.reports.length}`, at: Date.now(), cat, text: text.trim(), place: place.trim(), step: 0 }, ...s.reports] }));
    updateUser({ points: (user.points ?? 0) + 50 });
    toast.show(L("Signalement transmis à la commune · +50 points", "تم إرسال البلاغ للبلدية · +50 نقطة"));
    setOpen(false); setText(""); setPlace(""); setErr("");
    // démo : le signalement avance d'une étape toutes les 20 s
    [1, 2].forEach((st, i) => window.setTimeout(() => setDemo((s) => ({ reports: s.reports.map((r, k) => (k === 0 && r.step < st ? { ...r, step: st } : r)) })), (i + 1) * 20000));
  };
  const vote = (id: string) => {
    if (votes[id]) return;
    setDemo((s) => ({ budgetVotes: { ...s.budgetVotes, [id]: true } }));
    updateUser({ points: (user.points ?? 0) + 20 });
    toast.show(L("Vote enregistré · +20 points", "تم تسجيل صوتك · +20 نقطة"));
  };

  return (
    <>
      {/* Signaler */}
      <section className="ck-panel cv-report">
        <span className="cv-ico"><Megaphone size={22} /></span>
        <div className="min-w-0 flex-1">
          <b className="block text-gasra-text">{L("Un problème dans le quartier ?", "شفت مشكل في الحومة؟")}</b>
          <small className="block text-gasra-text-muted">{L("Trou dans la chaussée, lampadaire éteint, dépôt sauvage… +50 points.", "حفرة، إنارة معطلة، رمي عشوائي… +50 نقطة.")}</small>
        </div>
        <button className="ck-btn" onClick={() => setOpen(true)}>{L("Signaler", "أبلغ")}</button>
      </section>

      {/* Mes signalements */}
      <section className="ck-panel">
        <div className="ck-panel-h"><h2>{L("Mes signalements", "بلاغاتي")}</h2><small className="text-gasra-text-muted">{reports.length}</small></div>
        {reports.length === 0 ? (
          <div className="ck-empty"><span className="ck-emo-big"><Megaphone size={22} /></span><b>{L("Aucun signalement", "لا توجد بلاغات")}</b>{L("Tes signalements et leur suivi apparaîtront ici.", "ستظهر بلاغاتك هنا.")}</div>
        ) : (
          <ul className="space-y-3">
            {reports.map((r) => {
              const C = CATS.find((c) => c.id === r.cat) || CATS[0];
              const Icon = C.icon;
              return (
                <li key={r.id} className="ck-soft">
                  <div className="flex items-start gap-3">
                    <span className="cv-ico is-sm"><Icon size={17} /></span>
                    <div className="min-w-0 flex-1">
                      <b className="block text-sm text-gasra-text">{r.text}</b>
                      <small className="flex items-center gap-1 text-[11.5px] text-gasra-text-muted"><MapPin size={11} /> {r.place} · {L(r.cat, C.ar)} · {r.id}</small>
                    </div>
                  </div>
                  <ol className="od-steps !mt-3">
                    {STEPS.map((s, i) => (
                      <li key={s.fr} className={i <= r.step ? "is-done" : ""}>
                        <span className="od-dot">{i <= r.step ? <Check size={12} /> : i + 1}</span>
                        <small>{L(s.fr, s.ar)}</small>
                      </li>
                    ))}
                  </ol>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Budget participatif */}
      <section className="ck-panel">
        <div className="ck-panel-h">
          <h2 className="flex items-center gap-2"><Vote size={18} /> {L("Budget participatif 2026", "الميزانية التشاركية 2026")}</h2>
        </div>
        <p className="text-sm text-gasra-text-muted -mt-2 mb-3">{L("3 projets de quartier soumis au vote · +20 points par vote", "3 مشاريع للتصويت · +20 نقطة لكل تصويت")}</p>
        <ul className="space-y-2.5">
          {PROJECTS.map((p) => {
            const v = p.votes + (votes[p.id] ? 1 : 0);
            const pct = Math.round((v / total) * 100);
            return (
              <li key={p.id} className="cv-proj">
                <i style={{ width: `${pct}%` }} aria-hidden="true" />
                <div className="relative min-w-0 flex-1">
                  <b className="block text-sm text-gasra-text">{L(p.fr, p.ar)}</b>
                  <small className="text-[11.5px] text-gasra-text-muted">{p.cost} · {v.toLocaleString("fr-FR")} {L("votes", "صوت")} · {pct} %</small>
                </div>
                <button className={`relative ck-btn !min-h-[36px] !text-[13px] ${votes[p.id] ? "is-ghost" : ""}`} onClick={() => vote(p.id)} disabled={!!votes[p.id]}>
                  {votes[p.id] ? <><Check size={15} /> {L("Voté", "صوّتت")}</> : L("Voter", "صوّت")}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <CkModal open={open} onClose={() => { setOpen(false); setErr(""); }} title={L("Signaler un problème", "الإبلاغ عن مشكلة")} sub={L("Transmis à la commune · tu seras notifié à chaque étape.", "يُرسل للبلدية · ستتلقى إشعارا في كل مرحلة.")}>
        <span className="ck-label">{L("Catégorie", "الفئة")}</span>
        <div className="grid grid-cols-2 gap-2">
          {CATS.map((c) => { const Icon = c.icon; return (
            <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className="ck-chip !rounded-xl flex items-center justify-center gap-1.5"><Icon size={14} /> {L(c.id, c.ar)}</button>
          ); })}
        </div>
        <label className="ck-label" htmlFor="cv-text">{L("Description", "الوصف")}</label>
        <div className="ck-field"><textarea id="cv-text" value={text} onChange={(e) => { setText(e.target.value); setErr(""); }} placeholder={L("Ex. : trottoir effondré devant le n° 12", "مثال: رصيف منهار أمام الرقم 12")} /></div>
        <label className="ck-label" htmlFor="cv-place">{L("Adresse ou repère", "العنوان أو معلم")}</label>
        <div className="ck-field"><MapPin size={16} className="text-gasra-text-muted" /><input id="cv-place" value={place} onChange={(e) => { setPlace(e.target.value); setErr(""); }} placeholder={L("Ex. : rue Didouche Mourad, près de la poste", "مثال: شارع ديدوش مراد قرب البريد")} /></div>
        {err && <p className="ck-alert">{err}</p>}
        <button className="ck-btn is-block mt-4" onClick={send}>{L("Envoyer le signalement", "إرسال البلاغ")}</button>
      </CkModal>
      {toast.node}
    </>
  );
};
export default CityCivic;
