import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Bell, LifeBuoy, Inbox, Flag, ChevronDown, Paperclip, Plus, Trash2, CheckCircle2, Circle, FileSignature, Info, LocateFixed } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { MANDATS, mandatsFor, scopeLabel, DOC_TYPES, AUDIENCES, type Mandat } from "../../data/mandats";
import { useEspace, setEspace, uid, type Ticket } from "../../lib/espaceStore";
import { useCkToast } from "../common/CkToast";
import { useT, Panel, Empty, Seg, Chips, Sel, Field, Badge, dateFr, hm } from "./ui";

/* ---------- Présentation de la plateforme ---------- */
export const Presentation: React.FC = () => {
  const { t, isAr } = useT();
  const s = useEspace();
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [aud, setAud] = useState("all");
  const [lang, setLang] = useState<"fr" | "ar">(isAr ? "ar" : "fr");
  const list = s.supports.filter((x) => x.status === "publie" && x.lang === lang && (type === "all" || x.type === type) && (aud === "all" || x.audiences.includes(aud)) && x.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <Panel title={t("Supports officiels", "الوثائق الرسمية")} sub={t("Présentations, vidéos et documents publiés par l'équipe marketing pour votre espace.", "العروض والفيديوهات والوثائق التي نشرها فريق التسويق لفضائك.")}>
      <div className="es-filters">
        <label className="es-search"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Rechercher par titre", "ابحث بالعنوان")} /></label>
        <Sel label={t("Type de document", "نوع الوثيقة")} value={type} onChange={setType} options={[["all", t("Tous", "الكل")], ...DOC_TYPES.map(([f, a]) => [f, isAr ? a : f] as [string, string])]} />
        <Sel label={t("Cible", "الفئة")} value={aud} onChange={setAud} options={[["all", t("Toutes", "الكل")], ...AUDIENCES.map(([f, a]) => [f, isAr ? a : f] as [string, string])]} />
        <Seg small items={[["fr", "Français"], ["ar", "العربية"]]} value={lang} onChange={setLang} />
      </div>
      {list.length === 0 ? <Empty>{t("Aucun support publié pour cet espace dans cette langue.", "لا توجد وثيقة منشورة لهذا الفضاء بهذه اللغة.")}</Empty> : (
        <ul className="es-list">{list.map((x) => <li key={x.id}><div className="min-w-0"><b>{x.title}</b><small>{x.type} · v{x.version} · {dateFr(x.at, isAr)}</small></div><Badge tone="ok">{t("Publié", "منشور")}</Badge></li>)}</ul>
      )}
    </Panel>
  );
};

/* ---------- Aide & notifications ---------- */
export const Aide: React.FC<{ base: string }> = ({ base }) => {
  const { t } = useT();
  const s = useEspace();
  const toast = useCkToast();
  const [open, setOpen] = useState<string | null>(null);
  const Tg: React.FC<{ k: string; children: React.ReactNode }> = ({ k, children }) => (
    <button type="button" className="es-tg" role="switch" aria-checked={!!s.notif[k]} onClick={() => setEspace((x) => ({ notif: { ...x.notif, [k]: !x.notif[k] } }))}><span>{children}</span><em /></button>
  );
  const FAQ: [string, string, string, string][] = [
    ["Comment est calculé le score de santé ?", "كيف تُحسب نقطة الصحة؟", "Chaque quartier reçoit une note de 0 à 100 chaque nuit. Elle combine l'activité des usagers, les commerces partenaires, la présence d'un ambassadeur et d'un point relais, et la fraîcheur des visites terrain sur les 8 dernières semaines.", "يحصل كل حي على نقطة من 0 إلى 100 كل ليلة. تجمع نشاط المستخدمين والمحلات الشريكة ووجود سفير ونقطة ارتكاز وحداثة الزيارات الميدانية خلال آخر 8 أسابيع."],
    ["Quand ma commission devient-elle disponible ?", "متى تصبح عمولتي متاحة؟", "Après la période de retenue suivant le premier achat de votre filleul. Elle passe alors de « En attente » à « Disponible ».", "بعد فترة الاحتجاز التي تلي أول شراء لمُحالك، فتنتقل من « قيد الانتظار » إلى « متاح »."],
    ["Qui peut voir ma position ?", "من يستطيع رؤية موقعي؟", "Uniquement pendant une tournée que vous démarrez, et seulement vous et votre responsable.", "فقط أثناء جولة تبدأها بنفسك، ولا يراها إلا أنت ومسؤولك."],
  ];
  return (
    <div className="es-grid-2">
      <Panel title={t("Mes notifications", "إشعاراتي")} sub={t("Messages de votre responsable, validations et rappels.", "رسائل مسؤولك والمصادقات والتذكيرات.")}>
        <Link to="/notifications" className="es-btn is-ghost"><Bell size={15} /> {t("Voir mes notifications", "عرض إشعاراتي")}</Link>
      </Panel>
      <Panel title={t("Relances", "التذكيرات")}>
        <Tg k="matin">{t("Rappel du matin de l'ambassadeur", "تذكير الصباح للسفير")}</Tg>
        <Tg k="invite">{t("Messages de la personne qui vous a invité", "رسائل الشخص الذي دعاك")}</Tg>
      </Panel>
      <Panel title={t("Aide", "المساعدة")} className="es-span-2">
        <div className="es-row">
          <button type="button" className="es-btn is-ghost" onClick={() => toast.show(t("Aucun incident en cours sur la plateforme.", "لا يوجد عطل حالياً على المنصة."))}><Info size={15} /> {t("Incidents", "الأعطال")}</button>
          <Link to={`${base}/tickets`} className="es-btn is-ghost"><Inbox size={15} /> {t("Mes demandes au support", "طلباتي للدعم")}</Link>
          <Link to={`${base}/signaler`} className="es-btn is-ghost"><Flag size={15} /> {t("Signaler un problème", "الإبلاغ عن مشكلة")}</Link>
        </div>
        <div className="es-faq">
          {FAQ.map(([qf, qa, af, aa]) => (
            <div key={qf} className={open === qf ? "is-open" : ""}>
              <button type="button" onClick={() => setOpen(open === qf ? null : qf)}><span>{t(qf, qa)}</span><ChevronDown size={16} /></button>
              {open === qf && <p>{t(af, aa)} {qf.startsWith("Comment") && <Link to={`${base}/score`}>{t("Voir le détail", "عرض التفاصيل")}</Link>}</p>}
            </div>
          ))}
        </div>
      </Panel>
      {toast.node}
    </div>
  );
};

/* ---------- Comprendre le score de santé ---------- */
export const ScorePage: React.FC<{ base: string }> = ({ base }) => {
  const { t } = useT();
  const READS: [string, string, string, string][] = [
    ["Jours de connexion sur 30 jours", "أيام الاتصال خلال 30 يوماً", "Activité · 20 ou plus : 100 · Par acteur, moyenne de la zone", "النشاط · 20 فأكثر: 100 · لكل فاعل، متوسط المنطقة"],
    ["Parrainages convertis sur 30 jours", "الإحالات المحوّلة خلال 30 يوماً", "Activité · 8 ou plus : 100 · Par acteur, moyenne de la zone", "النشاط · 8 فأكثر: 100 · لكل فاعل، متوسط المنطقة"],
    ["Relances envoyées sur 30 jours", "التذكيرات المرسلة خلال 30 يوماً", "Activité · 30 ou plus : 100 · Par acteur, moyenne de la zone", "النشاط · 30 فأكثر: 100 · لكل فاعل، متوسط المنطقة"],
    ["Tickets traités par le point relais sur 30 jours", "التذاكر التي عالجتها نقطة الارتكاز خلال 30 يوماً", "Activité · 60 ou plus : 100 · Par acteur, moyenne de la zone", "النشاط · 60 فأكثر: 100 · لكل فاعل، متوسط المنطقة"],
    ["Lieux devenus membres sur 30 jours", "الأماكن التي أصبحت أعضاء خلال 30 يوماً", "Activité · 5 ou plus : 100 · Par zone", "النشاط · 5 فأكثر: 100 · لكل منطقة"],
    ["Visites de vente faites sur 30 jours", "زيارات البيع المنجزة خلال 30 يوماً", "Activité · 10 ou plus : 100 · Par zone", "النشاط · 10 فأكثر: 100 · لكل منطقة"],
    ["Part des lieux décidés qui ont rejoint", "نسبة الأماكن المحسومة التي انضمت", "Qualité · 0.5 ou plus : 100 · Par zone", "الجودة · 0.5 فأكثر: 100 · لكل منطقة"],
    ["Part des tickets qui sont des litiges", "نسبة التذاكر التي هي نزاعات", "Qualité · 0.1 ou plus : 0 · Par acteur, moyenne de la zone", "الجودة · 0.1 فأكثر: 0 · لكل فاعل، متوسط المنطقة"],
    ["Écart de clôture du point relais", "فارق إغلاق نقطة الارتكاز", "Qualité · 0.05 ou plus : 0 · Par acteur, moyenne de la zone", "الجودة · 0.05 فأكثر: 0 · لكل فاعل، متوسط المنطقة"],
    ["Délai de réponse du support, en heures", "مدة رد الدعم، بالساعات", "Qualité · 48 ou plus : 0 · Par zone", "الجودة · 48 فأكثر: 0 · لكل منطقة"],
  ];
  return (
    <div className="es-doc">
      <Link to={base} className="es-link">{t("Retour à la carte", "العودة إلى الخريطة")}</Link>
      <p>{t("Chaque zone reçoit chaque nuit un score de 0 à 100. C'est un calcul fixe, sans modèle : il ne lit que l'activité réelle du terrain, jamais l'argent, et n'a aucun effet sur les commissions.", "تحصل كل منطقة كل ليلة على نقطة من 0 إلى 100. إنه حساب ثابت دون نموذج: لا يقرأ إلا النشاط الفعلي في الميدان، ولا يقرأ المال أبداً، ولا أثر له على العمولات.")}</p>
      <h3>{t("La formule", "المعادلة")}</h3>
      <small>{t("Pondérations en vigueur (version 1)", "الأوزان السارية (النسخة 1)")}</small>
      {[["Zones", "المناطق"], ["Ambassadeurs", "السفراء"], ["Points relais", "نقاط الارتكاز"]].map(([f, a]) => (
        <p key={f} className="es-formula"><b>{t(f, a)}</b> {t("Score = Activité × 40 % + Qualité × 30 % + Tendance × 30 %", "النقطة = النشاط × 40 % + الجودة × 30 % + الاتجاه × 30 %")}</p>
      ))}
      <h3>{t("Les trois facteurs", "العوامل الثلاثة")}</h3>
      <ul className="es-bul">
        <li>{t("Activité : ce que le terrain a fait ces 30 derniers jours, de 0 à 100.", "النشاط: ما أنجزه الميدان خلال آخر 30 يوماً، من 0 إلى 100.")}</li>
        <li>{t("Qualité : la façon dont ce travail se passe (réussite, litiges, réponses du support).", "الجودة: طريقة سير هذا العمل (النجاح، النزاعات، ردود الدعم).")}</li>
        <li>{t("Tendance : l'activité de la dernière semaine comparée à celle du mois ; 50 quand elle est stable. Elle apparaît après 7 jours d'historique.", "الاتجاه: نشاط الأسبوع الأخير مقارنة بنشاط الشهر؛ 50 عندما يكون مستقراً. يظهر بعد 7 أيام من السجل.")}</li>
      </ul>
      <h3>{t("Ce que le score lit", "ما تقرؤه النقطة")}</h3>
      <ul className="es-reads">{READS.map(([f, a, d, da]) => <li key={f}><b>{t(f, a)}</b><small>{t(d, da)}</small></li>)}</ul>
      <h3>{t("Les couleurs", "الألوان")}</h3>
      <p>{t("Vert à partir de 70, orange à partir de 40, rouge en dessous.", "أخضر ابتداءً من 70، برتقالي ابتداءً من 40، أحمر تحت ذلك.")}</p>
      <p>{t("Une zone qui repose sur moins de 10 acteurs et lieux n'affiche pas de score : elle reste grise.", "المنطقة التي تقوم على أقل من 10 فاعلين وأماكن لا تعرض نقطة: تبقى رمادية.")}</p>
      <p>{t("Vous voyez le score de vos zones, jamais celui d'une personne.", "ترى نقطة مناطقك، ولا ترى أبداً نقطة شخص.")}</p>
      <p>{t("Les scores sont recalculés chaque nuit et gardés 90 jours.", "تُعاد حساب النقاط كل ليلة وتُحفظ 90 يوماً.")}</p>
    </div>
  );
};
/* ---------- Signaler un problème (nouveau ticket) ---------- */
export const NewTicket: React.FC<{ mandat: Mandat; base: string }> = ({ mandat, base }) => {
  const { t, isAr } = useT();
  const { user } = useApp();
  const toast = useCkToast();
  const mine = mandatsFor(user.name);
  const [m, setM] = useState(mandat.id as string);
  const [cat, setCat] = useState("tech");
  const [subject, setSubject] = useState("");
  const [msg, setMsg] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const CATS: [string, string][] = [["tech", t("Problème technique", "مشكلة تقنية")], ["paiement", t("Commission ou paiement", "عمولة أو دفع")], ["terrain", t("Terrain et territoire", "الميدان والإقليم")], ["contrat", t("Contrat et mandat", "العقد والتفويض")], ["autre", t("Autre", "أخرى")]];
  const send = () => {
    if (subject.trim().length < 3) return setErr(t("L'objet doit faire au moins 3 caractères.", "يجب أن يتكون الموضوع من 3 أحرف على الأقل."));
    if (!msg.trim()) return setErr(t("Écrivez votre message.", "اكتب رسالتك."));
    const tk: Ticket = { id: uid("T-"), mandat: m, cat, subject: subject.trim(), msg: msg.trim(), at: Date.now(), files: files.length };
    setEspace((x) => ({ tickets: [tk, ...x.tickets] }));
    setSent(true); setSubject(""); setMsg(""); setFiles([]); setErr("");
    toast.show(t("Ticket envoyé", "أُرسلت التذكرة"));
  };
  return (
    <div className="es-narrow">
      <Panel title={t("Nouveau ticket", "تذكرة جديدة")} sub={t("Décrivez le problème : l'équipe vous répond dans « Mes tickets ».", "صف المشكلة: يرد عليك الفريق في « تذاكري ».")}>
        {sent && <p className="es-ok"><CheckCircle2 size={16} /> {t("Votre ticket a bien été envoyé.", "تم إرسال تذكرتك.")} <Link to={`${base}/tickets`}>{t("Voir mes tickets", "عرض تذاكري")}</Link></p>}
        <div className="es-stack">
          <Field label={t("Mandat concerné", "التفويض المعني")}>
            <select className="es-input" value={m} onChange={(e) => setM(e.target.value)}>{mine.map((x) => <option key={x.id} value={x.id}>{isAr ? x.shortAr : x.shortFr} · {scopeLabel(x.scope, isAr)}</option>)}</select>
          </Field>
          <Field label={t("Catégorie", "الفئة")}><select className="es-input" value={cat} onChange={(e) => setCat(e.target.value)}>{CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
          <Field label={t("Objet", "الموضوع")} hint={t("3 caractères minimum", "3 أحرف على الأقل")}><input className="es-input" value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
          <Field label={t("Message", "الرسالة")}><textarea className="es-input" rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>
          <Field label={t("Pièces jointes", "المرفقات")} hint={t("Images ou PDF · 10 Mo max · 5 fichiers max", "صور أو PDF · 10 ميغا كحد أقصى · 5 ملفات")}>
            <span className="es-file"><Paperclip size={15} /> {files.length ? `${files.length} ${t("fichier(s)", "ملف")}` : t("Ajouter des fichiers", "إضافة ملفات")}
              <input type="file" multiple accept="image/*,application/pdf" onChange={(e) => setFiles(Array.from(e.target.files || []).filter((f) => f.size <= 10 * 1024 * 1024).slice(0, 5))} />
            </span>
          </Field>
          {err && <p className="es-field-e">{err}</p>}
          <button type="button" className="es-btn is-mint is-block" onClick={send}>{t("Envoyer", "إرسال")}</button>
        </div>
      </Panel>
      {toast.node}
    </div>
  );
};

/* ---------- Mes tickets (Aide et support) ---------- */
export const Tickets: React.FC<{ base: string }> = ({ base }) => {
  const { t, isAr } = useT();
  const s = useEspace();
  const [tab, setTab] = useState<"open" | "closed">("open");
  const [m, setM] = useState("all");
  const list = s.tickets.filter((x) => (tab === "open" ? !x.closed : x.closed) && (m === "all" || x.mandat === m));
  return (
    <Panel title={t("Aide et support", "المساعدة والدعم")} action={<Link to={`${base}/signaler`} className="es-btn is-mint is-sm"><Plus size={14} /> {t("Nouveau ticket", "تذكرة جديدة")}</Link>}>
      <Seg items={[["open", t("En cours", "جارية")], ["closed", t("Clos", "مغلقة")]]} value={tab} onChange={setTab} />
      <Chips items={[["all", t("Tous les mandats", "كل التفويضات")], ...MANDATS.map((x) => [x.id, isAr ? x.shortAr : x.shortFr] as [string, string])]} value={m} onChange={setM} />
      {list.length === 0 ? <Empty>{tab === "open" ? t("Aucune demande en cours.", "لا طلب جارٍ.") : t("Aucune demande close.", "لا طلب مغلق.")}</Empty> : (
        <ul className="es-list">{list.map((x) => (
          <li key={x.id}><div className="min-w-0"><b>{x.subject}</b><small>{x.id} · {dateFr(x.at, isAr)} · {MANDATS.find((y) => y.id === x.mandat)?.[isAr ? "shortAr" : "shortFr"]}{x.files ? ` · ${x.files} PJ` : ""}</small></div>
            <span className="es-list-a"><Badge tone={x.closed ? "muted" : "warn"}>{x.closed ? t("Clos", "مغلقة") : t("En attente de réponse", "في انتظار الرد")}</Badge>
              {!x.closed && <button type="button" className="es-btn is-ghost is-sm" onClick={() => setEspace((y) => ({ tickets: y.tickets.map((z) => (z.id === x.id ? { ...z, closed: true } : z)) }))}>{t("Clore", "إغلاق")}</button>}</span>
          </li>))}
        </ul>
      )}
    </Panel>
  );
};

/* ---------- Ma journée ---------- */
export const Journee: React.FC = () => {
  const { t, isAr } = useT();
  const { user } = useApp();
  const s = useEspace();
  const toast = useCkToast();
  const [day, setDay] = useState(new Date().toISOString().slice(0, 10));
  const [who, setWho] = useState(user.name);
  const [label, setLabel] = useState(""); const [place, setPlace] = useState(""); const [note, setNote] = useState("");
  const list = s.stops.filter((x) => x.date === day && x.who === who);
  const add = () => {
    if (!label.trim()) return;
    const stop = { id: uid("st"), date: day, who, label: label.trim(), place: place.trim(), note: note.trim() };
    const save = (lat?: number, lng?: number) => { setEspace((x) => ({ stops: [...x.stops, { ...stop, lat, lng }] })); toast.show(lat ? t("Arrêt ajouté à votre position", "أضيفت المحطة في موقعك") : t("Arrêt ajouté (position indisponible)", "أضيفت المحطة (الموقع غير متاح)")); };
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition((p) => save(p.coords.latitude, p.coords.longitude), () => save(), { timeout: 6000 });
    else save();
    setLabel(""); setPlace(""); setNote("");
  };
  return (
    <div className="es-grid-2">
      <Panel title={t("Mes arrêts", "محطاتي")} sub={new Date(day).toLocaleDateString(isAr ? "ar-DZ" : "fr-FR", { weekday: "long", day: "numeric", month: "long" })}>
        <div className="es-filters">
          <Field label={t("Jour", "اليوم")}><input className="es-input" type="date" value={day} onChange={(e) => setDay(e.target.value)} /></Field>
          <Field label={t("Pour", "لـ")}><select className="es-input" value={who} onChange={(e) => setWho(e.target.value)}><option>{user.name}</option></select></Field>
        </div>
        {list.length === 0 ? <Empty>{t("Aucun arrêt prévu ce jour-là.", "لا محطة مبرمجة في هذا اليوم.")}</Empty> : (
          <ul className="es-list">{list.map((x, i) => (
            <li key={x.id} className={x.done ? "is-done" : ""}>
              <button type="button" className="es-check" onClick={() => setEspace((y) => ({ stops: y.stops.map((z) => (z.id === x.id ? { ...z, done: !z.done } : z)) }))} aria-label={t("Marquer visité", "تأشير كزيارة")}>{x.done ? <CheckCircle2 size={18} /> : <Circle size={18} />}</button>
              <div className="min-w-0 flex-1"><b>{i + 1}. {x.label}</b><small>{x.place || "—"}{x.lat ? ` · ${t("position enregistrée", "الموقع محفوظ")}` : ""}{x.done ? ` · ${t("Visité", "تمت الزيارة")}` : ""}</small>{x.note && <small className="es-stop-note">{x.note}</small>}</div>
              <button type="button" className="es-icon-btn" onClick={() => setEspace((y) => ({ stops: y.stops.filter((z) => z.id !== x.id) }))} aria-label={t("Supprimer", "حذف")}><Trash2 size={15} /></button>
            </li>))}
          </ul>
        )}
      </Panel>
      <Panel title={t("Ajouter un arrêt", "إضافة محطة")}>
        <div className="es-stack">
          <Field label={t("Lieu ou personne", "مكان أو شخص")}><input className="es-input" value={label} onChange={(e) => setLabel(e.target.value)} /></Field>
          <Field label={t("Quartier", "الحي")}><input className="es-input" value={place} onChange={(e) => setPlace(e.target.value)} /></Field>
          <Field label={t("Note", "ملاحظة")}><textarea className="es-input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          <button type="button" className="es-btn is-mint is-block" onClick={add} disabled={!label.trim()}><LocateFixed size={15} /> {t("Ajouter à ma position", "إضافة في موقعي")}</button>
        </div>
      </Panel>
      {toast.node}
    </div>
  );
};
/* ---------- Contrats ---------- */
export const Contrats: React.FC = () => {
  const { t, isAr } = useT();
  const { user } = useApp();
  const mine = mandatsFor(user.name);
  const [tab, setTab] = useState<"recus" | "rediges" | "terr">("recus");
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Panel title={t("Mes contrats", "عقودي")} sub={t("Contrats de mandat signés électroniquement.", "عقود التفويض الموقّعة إلكترونياً.")}>
      <Seg items={[["recus", t("Reçus", "المستلمة")], ["rediges", t("Rédigés", "المحرَّرة")], ["terr", t("Mon territoire", "إقليمي")]]} value={tab} onChange={setTab} />
      {tab !== "recus" ? <Empty>{tab === "rediges" ? t("Vous n'avez rédigé aucun contrat.", "لم تحرر أي عقد.") : t("Aucun contrat en attente sur votre territoire.", "لا عقد في الانتظار على إقليمك.")}</Empty> : (
        <ul className="es-list">
          {mine.map((m) => (
            <li key={m.id} className="is-col">
              <button type="button" className="es-list-row" onClick={() => setOpen(open === m.id ? null : m.id)}>
                <span className="es-ico" style={{ color: m.accent }}><FileSignature size={17} /></span>
                <div className="min-w-0 flex-1"><b>{isAr ? m.contractAr : m.contractFr}</b><small>{m.contract} · {user.name} · {scopeLabel(m.scope, isAr)}</small></div>
                <Badge tone="ok">{t("Signé", "موقّع")}</Badge>
              </button>
              {open === m.id && (
                <div className="es-contract">
                  <p>{t("Signé électroniquement le", "وُقّع إلكترونياً يوم")} {dateFr(Date.UTC(2026, 10, 23), isAr)} {t("à 12:00 par", "على 12:00 من طرف")} <b>{user.name}</b>.</p>
                  <p>{t("Contresigné par", "صادق عليه")} <b>{t("L'équipe chakayen?", "فريق شاكاين؟")}</b> · {t("Empreinte de signature vérifiée.", "بصمة التوقيع متحقق منها.")}</p>
                  <div className="es-sign">{user.name}</div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
};

export { hm };
