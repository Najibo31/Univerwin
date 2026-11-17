import React, { useEffect, useMemo, useRef, useState } from "react";
import { CkHalo } from "./CkHalo";
import { useNavigate, useLocation } from "react-router-dom";
import { BarChart3, CalendarDays, Globe2, Image as ImageIcon, ImagePlus, MapPin, Minus, Plus, RefreshCw, Sparkles, Tag, Trash2, Type, X, CheckCircle2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { usePresence } from "../../hooks/usePresence";
import { usePublishState, closePublish } from "../../lib/publishStore";
import { compressImage, type ImageError } from "../../lib/image";
import {
  AUDIENCES, LIMITS, PUBLISH_POINTS, draftHasContent, draftToPost, emptyDraft, isoDay, validateDraft, frTime,
  type Audience, type DraftErrors, type DraftField, type DraftKind, type PostDraft,
} from "../../lib/postDraft";

/**
 * Studio de publication (repris du projet UniverWin) : 5 formats (texte, photo, bon plan,
 * sondage, événement), champs validés, aperçu en direct dans le style de « La Ligne »,
 * audience, +10 points, Ctrl/⌘ + Entrée pour publier. Plein écran sur téléphone.
 */
const KINDS: { id: DraftKind; fr: string; ar: string; hint: string; hintAr: string; icon: typeof Type; line: string }[] = [
  { id: "text", fr: "Texte", ar: "نص", hint: "Une info, une question", hintAr: "معلومة أو سؤال", icon: Type, line: "houma" },
  { id: "photo", fr: "Photo", ar: "صورة", hint: "Le quartier en image", hintAr: "الحي بالصور", icon: ImageIcon, line: "houma" },
  { id: "deal", fr: "Bon plan", ar: "عرض", hint: "Une réduction locale", hintAr: "تخفيض محلي", icon: Tag, line: "deal" },
  { id: "poll", fr: "Sondage", ar: "استطلاع", hint: "Demande l'avis", hintAr: "اسأل عن الرأي", icon: BarChart3, line: "houma" },
  { id: "event", fr: "Événement", ar: "فعالية", hint: "Réunis la houma", hintAr: "اجمع الحومة", icon: CalendarDays, line: "mission" },
];
const AUDIENCE_AR: Record<Audience, string> = { "Mon quartier": "حومتي", "Ma wilaya": "ولايتي", "Toute l'Algérie": "كل الجزائر" };
const FIELD_ORDER: DraftField[] = ["image", "business", "offer", "price", "oldPrice", "maxClaims", "dealDays", "question", "options", "eventTitle", "eventDate", "eventTime", "eventPlace", "text"];
const MONTHS = ["JANV", "FÉVR", "MARS", "AVR", "MAI", "JUIN", "JUIL", "AOÛT", "SEPT", "OCT", "NOV", "DÉC"];
const fmt = (n: number) => `${n.toLocaleString("fr-FR")} DA`;

const Field: React.FC<{ id: string; label: string; error?: string; hint?: React.ReactNode; children: React.ReactNode; wide?: boolean }> = ({ id, label, error, hint, children, wide }) => (
  <div className={"ps-field" + (wide ? " is-wide" : "")}>
    <label htmlFor={id}>{label}</label>
    {children}
    {error ? <p id={`${id}-error`} role="alert" className="ps-err">{error}</p> : hint ? <p className="ps-hint">{hint}</p> : null}
  </div>
);

export const PublishStudio: React.FC = () => {
  const { user, language, updateUser, addPost } = useApp();
  const isAr = language === "ar";
  const L = (fr: string, ar: string) => (isAr ? ar : fr);
  const navigate = useNavigate();
  const location = useLocation();
  const ps = usePublishState();
  const pres = usePresence(ps.open, 240);

  const [draft, setDraft] = useState<PostDraft>(() => ({ ...emptyDraft(), place: user.commune }));
  const [showErrors, setShowErrors] = useState(false);
  const [imgBusy, setImgBusy] = useState(false);
  const [imgError, setImgError] = useState<ImageError | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // ouvert depuis un raccourci (Photo, Bon plan…) ou avec un début de texte : le reste du brouillon est gardé
  useEffect(() => {
    if (!ps.open) return;
    setDraft((d) => ({ ...d, ...(ps.kind ? { kind: ps.kind } : {}), ...(ps.text ? { text: ps.text } : {}), place: d.place || user.commune }));
    setShowErrors(false);
  }, [ps.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ps.open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && closePublish();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [ps.open]);

  const set = <K extends keyof PostDraft>(key: K, value: PostDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const today = isoDay(new Date());
  const errors: DraftErrors = useMemo(() => validateDraft(draft), [draft]);
  const shown = showErrors ? errors : {};
  const err = (f: DraftField) => (shown[f] ? L(shown[f]!.fr, shown[f]!.ar) : undefined);
  const aria = (f: DraftField) => ({ "aria-invalid": !!shown[f], "aria-describedby": shown[f] ? `pd-${f}-error` : undefined });
  const kindDef = KINDS.find((k) => k.id === draft.kind)!;
  const remaining = LIMITS.text.max - draft.text.length;
  const hasContent = draftHasContent(draft);
  const price = Number(draft.price);
  const old = Number(draft.oldPrice);
  const discount = Number.isFinite(price) && Number.isFinite(old) && old > price && price > 0 ? Math.round((1 - price / old) * 100) : null;
  const firstName = user.name.split(" ")[0];
  const initials = user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    setImgBusy(true);
    setImgError(null);
    try {
      const data = await compressImage(file);
      setDraft((d) => ({ ...d, image: data, kind: "photo" }));
    } catch (e) {
      setImgError((e as ImageError) ?? "read");
    } finally {
      setImgBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const reset = () => {
    setDraft((d) => ({ ...emptyDraft(d.kind), audience: d.audience, place: user.commune }));
    setShowErrors(false);
    setImgError(null);
  };

  const submit = () => {
    const first = FIELD_ORDER.find((f) => errors[f]);
    if (first) {
      setShowErrors(true);
      requestAnimationFrame(() => document.getElementById(first === "image" ? "pd-image-drop" : first === "options" ? "pd-options-0" : `pd-${first}`)?.focus());
      return;
    }
    const post = draftToPost(draft, user);
    addPost(post);
    updateUser({ points: (user.points ?? 0) + PUBLISH_POINTS });
    setDone(L(`Publié dans le fil · +${PUBLISH_POINTS} points · visible par ${draft.audience.toLowerCase()}`, `نُشر في الأخبار · +${PUBLISH_POINTS} نقاط · مرئي لـ ${AUDIENCE_AR[draft.audience]}`));
    window.setTimeout(() => setDone(null), 4200);
    setDraft({ ...emptyDraft(draft.kind), place: user.commune });
    setShowErrors(false);
    closePublish();
    if (location.pathname !== "/") navigate("/");
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 120);
  };

  const textLabel: Record<DraftKind, [string, string]> = {
    text: ["Ton message", "رسالتك"],
    photo: ["Légende (facultatif)", "تعليق (اختياري)"],
    deal: ["Pourquoi tu le recommandes (facultatif)", "لماذا تنصح به (اختياري)"],
    poll: ["Contexte (facultatif)", "السياق (اختياري)"],
    event: ["Description (facultatif)", "الوصف (اختياري)"],
  };

  /* ---------- Aperçu en direct (style « La Ligne ») ---------- */
  const pv = {
    business: draft.business.trim() || L("Ton commerce", "محلك"),
    offer: draft.offer.trim() || L("Ton offre", "عرضك"),
    price: price > 0 ? price : 800,
    old: old > (price > 0 ? price : 0) ? old : Math.round((price > 0 ? price : 800) * 1.25),
    question: draft.question.trim() || L("Ta question", "سؤالك"),
    eventTitle: draft.eventTitle.trim() || L("Titre de l'événement", "عنوان الفعالية"),
    eventPlace: draft.eventPlace.trim() || L("Lieu", "المكان"),
    date: /^\d{4}-\d{2}-\d{2}$/.test(draft.eventDate) ? draft.eventDate : today,
    time: /^\d{2}:\d{2}$/.test(draft.eventTime) ? draft.eventTime : "19:00",
  };
  const pvText = draft.text.trim() || (draft.kind === "text" ? L("Ton message apparaîtra ici…", "ستظهر رسالتك هنا…") : "");
  const kindLabel = draft.kind === "deal" ? L("Bon plan", "عرض") : draft.kind === "event" ? L("Événement", "فعالية") : draft.kind === "poll" ? L("Sondage", "استطلاع") : L("Houma", "الحومة");
  const preview = (
    <ol className="ln-line ps-pv-line" aria-hidden="true">
      <li className={`ln-stop k-${kindDef.line}`}>
        <span className="ln-node">{initials}</span>
        <article className="ln-card">
          <header className="ln-head">
            <span className="ln-who"><span className="ln-mav">{initials}</span><b>{user.name}</b></span>
            <span className="ln-meta"><span className="ln-tag">{kindLabel}</span>{draft.place || user.commune} · {L("à l'instant", "الآن")}</span>
          </header>
          {draft.kind === "poll" && <p className="ln-text"><b>{pv.question}</b></p>}
          {pvText && <p className="ln-text">{pvText}</p>}
          {draft.kind === "photo" && (
            draft.image ? <div className="ln-media n-1"><img src={draft.image} alt={draft.imageAlt} /></div> : <div className="ps-pv-ph"><ImageIcon size={26} /></div>
          )}
          {draft.kind === "poll" && (
            <div className="ln-poll">
              {draft.options.map((o, i) => <span key={i} className="ln-opt"><span>{o.trim() || L(`Réponse ${i + 1}`, `الإجابة ${i + 1}`)}</span></span>)}
              <small>0 {L("vote", "صوت")} · {draft.pollDays === 1 ? L("fin dans 1 jour", "ينتهي بعد يوم") : L(`fin dans ${draft.pollDays} jours`, `ينتهي بعد ${draft.pollDays} أيام`)}</small>
            </div>
          )}
          {draft.kind === "event" && (() => {
            const [, m, d] = pv.date.split("-").map(Number);
            return (
              <div className="ln-event">
                <span className="ln-edate"><b>{d}</b>{MONTHS[m! - 1]}</span>
                <div className="ln-ebody"><b>{pv.eventTitle}</b><small>{frTime(pv.time)} · {pv.eventPlace}</small><small>0 {L("y vont", "رايحين")}</small></div>
                <span className="ln-go">{L("J'y vais", "راني جاي")}</span>
              </div>
            );
          })()}
          {draft.kind === "deal" && (
            <div className="ln-ticket">
              <div className="ln-stub"><b>-{Math.round((1 - pv.price / pv.old) * 100)}%</b><small>{L("le bon", "بون")}</small></div>
              <div className="ln-tbody">
                <span className="ln-biz">{pv.business}</span>
                <small className="block">{pv.offer}</small>
                <div className="ln-price"><span className="gasra-money">{pv.price} DA</span><s>{pv.old} DA</s></div>
                <small className="ln-gain">{draft.maxClaims || 50} {L("bons", "قسيمة")} · {L(`${draft.dealDays || 7} jours`, `${draft.dealDays || 7} أيام`)}</small>
                <div className="ln-tact"><span className="ln-take">{L("Prendre le bon", "أخذ البون")}</span></div>
              </div>
            </div>
          )}
        </article>
      </li>
    </ol>
  );

  return (
    <>
      {pres.mounted && (
        <div data-anim={pres.state} className="ps-ov ck-hov" onClick={() => closePublish()} role="dialog" aria-modal="true" aria-labelledby="ps-title">
          <CkHalo state={pres.state} />
          <div
            data-float
            className="ps-dialog"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); submit(); } }}
          >
            <button type="button" className="ps-x" onClick={() => closePublish()} aria-label={L("Fermer", "إغلاق")}><X size={18} /></button>
            {/* En-tête : titre + format */}
            <div className="ps-head">
              <div className="flex items-start gap-3 pe-10">
                <span className="ps-logo"><Sparkles size={19} /></span>
                <div className="min-w-0">
                  <h2 id="ps-title">{L("Studio de publication", "استوديو النشر")}</h2>
                  <p className="ps-sub">{L("Texte, photo, bon plan, sondage ou événement : l'aperçu se met à jour pendant que tu écris.", "نص أو صورة أو عرض أو استطلاع أو فعالية: المعاينة تتحدث أثناء الكتابة.")}</p>
                </div>
              </div>
              <div role="radiogroup" aria-label={L("Format de publication", "نوع المنشور")} className="ps-kinds">
                {KINDS.map((k) => {
                  const Icon = k.icon;
                  const on = draft.kind === k.id;
                  return (
                    <button key={k.id} type="button" role="radio" aria-checked={on} onClick={() => { set("kind", k.id); setShowErrors(false); }} className={`ps-kind k-${k.line}`}>
                      <Icon size={19} />
                      <span><b>{L(k.fr, k.ar)}</b><small>{L(k.hint, k.hintAr)}</small></span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Corps : éditeur + aperçu */}
            <div className="ps-body">
              <div className="ps-edit">
                <div className="flex items-center gap-3">
                  <span className="ps-av">{initials}</span>
                  <div className="leading-tight">
                    <b className="block text-sm text-gasra-text">{user.name}</b>
                    <small className="text-xs text-gasra-text-muted">{L(kindDef.fr, kindDef.ar)} · {L(draft.audience, AUDIENCE_AR[draft.audience])}</small>
                  </div>
                </div>

                {draft.kind === "photo" && (
                  <div className="flex flex-col gap-2">
                    <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => pickFile(e.target.files?.[0])} />
                    {draft.image ? (
                      <div className="ps-img">
                        <img src={draft.image} alt={draft.imageAlt || L("Photo choisie", "الصورة المختارة")} />
                        <div className="ps-img-acts">
                          <button type="button" onClick={() => fileRef.current?.click()}><RefreshCw size={14} /> {L("Changer", "تغيير")}</button>
                          <button type="button" onClick={() => set("image", null)} aria-label={L("Retirer la photo", "إزالة الصورة")}><Trash2 size={14} /></button>
                        </div>
                      </div>
                    ) : (
                      <button
                        id="pd-image-drop" type="button"
                        onClick={() => fileRef.current?.click()}
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={(e) => { e.preventDefault(); setDragOver(false); void pickFile(e.dataTransfer.files?.[0]); }}
                        aria-invalid={!!shown.image}
                        className={"ps-drop" + (dragOver ? " is-over" : "") + (shown.image ? " is-bad" : "")}
                      >
                        <ImagePlus size={30} className={imgBusy ? "animate-pulse" : ""} />
                        <b>{imgBusy ? L("Préparation de la photo…", "جارٍ تجهيز الصورة…") : L("Ajouter une photo", "أضف صورة")}</b>
                        <small>{L("Glisse-la ici ou touche pour choisir · JPG, PNG, HEIC · 15 Mo max", "اسحبها هنا أو انقر للاختيار · JPG وPNG وHEIC · حتى 15 ميغابايت")}</small>
                      </button>
                    )}
                    {(imgError || shown.image) && (
                      <p role="alert" className="ps-err">
                        {imgError === "type" ? L("Ce fichier n'est pas une image.", "هذا الملف ليس صورة.")
                          : imgError === "size" ? L("Photo trop lourde (15 Mo maximum).", "الصورة كبيرة جداً (15 ميغابايت كحد أقصى).")
                          : imgError === "read" ? L("Impossible de lire cette photo, essaie-en une autre.", "تعذّرت قراءة هذه الصورة، جرّب أخرى.")
                          : err("image")}
                      </p>
                    )}
                  </div>
                )}

                {draft.kind === "deal" && (
                  <div className="ps-grid">
                    <Field id="pd-business" label={L("Commerce", "المحل")} error={err("business")}>
                      <input id="pd-business" value={draft.business} maxLength={LIMITS.business.max} onChange={(e) => set("business", e.target.value)} placeholder={L("Ex. : Boulangerie Amrani", "مثال: مخبزة عمراني")} className="ps-in" {...aria("business")} />
                    </Field>
                    <Field id="pd-offer" label={L("L'offre", "العرض")} error={err("offer")}>
                      <input id="pd-offer" value={draft.offer} maxLength={LIMITS.offer.max} onChange={(e) => set("offer", e.target.value)} placeholder={L("Ex. : 6 croissants au beurre", "مثال: 6 كرواسون بالزبدة")} className="ps-in" {...aria("offer")} />
                    </Field>
                    <Field id="pd-price" label={L("Prix avec le bon (DA)", "السعر بالقسيمة (دج)")} error={err("price")}>
                      <input id="pd-price" inputMode="numeric" value={draft.price} onChange={(e) => set("price", e.target.value.replace(/[^\d]/g, ""))} placeholder="600" className="ps-in is-num" {...aria("price")} />
                    </Field>
                    <Field id="pd-oldPrice" label={L("Prix habituel (DA)", "السعر المعتاد (دج)")} error={err("oldPrice")} hint={discount !== null ? <b className="ps-save">{L(`Soit -${discount} % · économie de ${fmt(old - price)}`, `أي ‎-${discount}٪ · توفير ${fmt(old - price)}`)}</b> : null}>
                      <input id="pd-oldPrice" inputMode="numeric" value={draft.oldPrice} onChange={(e) => set("oldPrice", e.target.value.replace(/[^\d]/g, ""))} placeholder="800" className="ps-in is-num" {...aria("oldPrice")} />
                    </Field>
                    <Field id="pd-maxClaims" label={L("Nombre de bons", "عدد القسائم")} error={err("maxClaims")}>
                      <input id="pd-maxClaims" inputMode="numeric" value={draft.maxClaims} onChange={(e) => set("maxClaims", e.target.value.replace(/[^\d]/g, ""))} className="ps-in is-num" {...aria("maxClaims")} />
                    </Field>
                    <Field id="pd-dealDays" label={L("Valable (jours)", "صالح (أيام)")} error={err("dealDays")}>
                      <input id="pd-dealDays" inputMode="numeric" value={draft.dealDays} onChange={(e) => set("dealDays", e.target.value.replace(/[^\d]/g, ""))} className="ps-in is-num" {...aria("dealDays")} />
                    </Field>
                    <p className="ps-hint is-wide">{L("Chaque client reçoit un code à présenter au comptoir. Les bons publiés par les membres ne donnent pas de commission (réservée aux créateurs partenaires).", "يحصل كل زبون على رمز يقدّمه عند الشباك. القسائم التي ينشرها الأعضاء لا تمنح عمولة (مخصّصة للمبدعين الشركاء).")}</p>
                  </div>
                )}

                {draft.kind === "poll" && (
                  <div className="flex flex-col gap-3">
                    <Field id="pd-question" label={L("Question", "السؤال")} error={err("question")}>
                      <input id="pd-question" value={draft.question} maxLength={LIMITS.question.max} onChange={(e) => set("question", e.target.value)} placeholder={L("Ex. : Quel jour pour le marché solidaire ?", "مثال: أي يوم للسوق التضامني؟")} className="ps-in" {...aria("question")} />
                    </Field>
                    <fieldset className="flex flex-col gap-2" aria-describedby={shown.options ? "pd-options-error" : undefined}>
                      <legend className="ps-lbl">{L("Réponses possibles", "الإجابات الممكنة")}</legend>
                      {draft.options.map((o, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <span className="ps-num">{i + 1}</span>
                          <input id={`pd-options-${i}`} aria-label={L(`Réponse ${i + 1}`, `الإجابة ${i + 1}`)} value={o} maxLength={LIMITS.option.max}
                            onChange={(e) => set("options", draft.options.map((x, j) => (j === i ? e.target.value : x)))}
                            placeholder={i === 0 ? L("Ex. : Vendredi matin", "مثال: الجمعة صباحاً") : i === 1 ? L("Ex. : Samedi après-midi", "مثال: السبت مساءً") : ""}
                            className="ps-in" aria-invalid={!!shown.options} />
                          {draft.options.length > LIMITS.options.min && (
                            <button type="button" className="ps-ib" aria-label={L(`Retirer la réponse ${i + 1}`, `إزالة الإجابة ${i + 1}`)} onClick={() => set("options", draft.options.filter((_, j) => j !== i))}><Minus size={16} /></button>
                          )}
                        </div>
                      ))}
                      {draft.options.length < LIMITS.options.max && (
                        <button type="button" className="ck-btn is-ghost w-fit !min-h-[36px] !text-[13px]" onClick={() => set("options", [...draft.options, ""])}><Plus size={15} /> {L("Ajouter une réponse", "أضف إجابة")}</button>
                      )}
                      {shown.options && <p id="pd-options-error" role="alert" className="ps-err">{err("options")}</p>}
                    </fieldset>
                    <div className="flex flex-col gap-1.5">
                      <span className="ps-lbl" id="pd-poll-days">{L("Durée du vote", "مدة التصويت")}</span>
                      <div role="radiogroup" aria-labelledby="pd-poll-days" className="ck-chips">
                        {LIMITS.pollDays.map((n) => (
                          <button key={n} type="button" role="radio" aria-checked={draft.pollDays === n} aria-pressed={draft.pollDays === n} onClick={() => set("pollDays", n)} className="ck-chip">
                            {n === 1 ? L("1 jour", "يوم واحد") : L(`${n} jours`, n === 3 ? "3 أيام" : "7 أيام")}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {draft.kind === "event" && (
                  <div className="ps-grid">
                    <Field id="pd-eventTitle" label={L("Nom de l'événement", "اسم الفعالية")} error={err("eventTitle")} wide>
                      <input id="pd-eventTitle" value={draft.eventTitle} maxLength={LIMITS.eventTitle.max} onChange={(e) => set("eventTitle", e.target.value)} placeholder={L("Ex. : Nettoyage du jardin de la cité", "مثال: تنظيف حديقة الحي")} className="ps-in" {...aria("eventTitle")} />
                    </Field>
                    <Field id="pd-eventDate" label={L("Date", "التاريخ")} error={err("eventDate")}>
                      <input id="pd-eventDate" type="date" min={today} value={draft.eventDate} onChange={(e) => set("eventDate", e.target.value)} className="ps-in is-num" {...aria("eventDate")} />
                    </Field>
                    <Field id="pd-eventTime" label={L("Heure", "الساعة")} error={err("eventTime")}>
                      <input id="pd-eventTime" type="time" value={draft.eventTime} onChange={(e) => set("eventTime", e.target.value)} className="ps-in is-num" {...aria("eventTime")} />
                    </Field>
                    <Field id="pd-eventPlace" label={L("Lieu du rendez-vous", "مكان اللقاء")} error={err("eventPlace")} wide>
                      <input id="pd-eventPlace" value={draft.eventPlace} maxLength={LIMITS.eventPlace.max} onChange={(e) => set("eventPlace", e.target.value)} placeholder={L("Ex. : Jardin de la cité 5 Juillet", "مثال: حديقة حي 5 جويلية")} className="ps-in" {...aria("eventPlace")} />
                    </Field>
                  </div>
                )}

                <Field id="pd-text" label={L(textLabel[draft.kind][0], textLabel[draft.kind][1])} error={err("text")}>
                  <textarea id="pd-text" autoFocus={draft.kind === "text"} value={draft.text} onChange={(e) => set("text", e.target.value)}
                    placeholder={draft.kind === "text" ? L(`Quoi de neuf dans ta houma, ${firstName} ?`, `واش كاين جديد في حومتك يا ${firstName}؟`) : ""}
                    rows={draft.kind === "text" ? 6 : 3} className="ps-in ps-ta" {...aria("text")} />
                  <span className={"ps-count" + (remaining < 0 ? " is-bad" : remaining < 60 ? " is-warn" : "")}>{remaining} {L("caractères", "حرف")}</span>
                </Field>

                {draft.kind === "photo" && draft.image && (
                  <Field id="pd-alt" label={L("Description de la photo (pour les personnes malvoyantes)", "وصف الصورة (لضعاف البصر)")}>
                    <input id="pd-alt" value={draft.imageAlt} maxLength={LIMITS.alt} onChange={(e) => set("imageAlt", e.target.value)} placeholder={L("Ex. : le marché de Bab Ezzouar au lever du jour", "مثال: سوق باب الزوار عند الفجر")} className="ps-in" />
                  </Field>
                )}
                <Field id="pd-place" label={L("Lieu affiché", "المكان المعروض")}>
                  <div className="relative">
                    <MapPin size={16} className="ps-pin" />
                    <input id="pd-place" value={draft.place} maxLength={60} onChange={(e) => set("place", e.target.value)} className="ps-in ps-in-pin" />
                  </div>
                </Field>
              </div>

              <aside className="ps-pv" aria-label={L("Aperçu", "المعاينة")}>
                <p className="ps-live"><i />{L("Aperçu en direct", "معاينة مباشرة")}</p>
                <div inert className="ps-pv-card">{preview}</div>
              </aside>
            </div>

            {/* Pied : audience + publier */}
            <div className="ps-foot">
              <div role="radiogroup" aria-label={L("Qui peut voir", "من يمكنه الرؤية")} className="ps-aud">
                {AUDIENCES.map((a) => {
                  const Icon = a === "Toute l'Algérie" ? Globe2 : MapPin;
                  return (
                    <button key={a} type="button" role="radio" aria-checked={draft.audience === a} onClick={() => set("audience", a)}>
                      <Icon size={14} /> {L(a, AUDIENCE_AR[a])}
                    </button>
                  );
                })}
              </div>
              <div className="ps-go">
                {showErrors && Object.keys(errors).length > 0 && <p role="alert" className="ps-err">{L("Il manque quelques informations", "تنقص بعض المعلومات")}</p>}
                {hasContent && <button type="button" className="ps-clear" onClick={reset}>{L("Vider", "مسح")}</button>}
                <span className="ps-pts"><b>+{PUBLISH_POINTS}</b> {L("points", "نقاط")}</span>
                <button type="button" className="ck-btn ps-pub" onClick={submit} disabled={imgBusy}>{L("Publier", "نشر")}</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {done && <div className="ck-toast" role="status"><CheckCircle2 size={17} /> {done}</div>}
    </>
  );
};

export default PublishStudio;
