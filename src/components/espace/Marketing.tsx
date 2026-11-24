import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowLeft, Stamp, Send, Archive, Eye, Download, ChevronRight, Pencil, FileUp, CheckCircle2, CopyPlus } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { AUDIENCES, FAMILIES, DOC_TYPES, type Mandat } from "../../data/mandats";
import { useEspace, setEspace, uid, type Support, type SupportStatus } from "../../lib/espaceStore";
import { CkModal } from "../common/CkModal";
import { useCkToast } from "../common/CkToast";
import { useT, Panel, Kpi, Kpis, Empty, Seg, Chips, Sel, Field, Badge, dateFr, hm } from "./ui";

const ST: Record<SupportStatus, [string, string, "muted" | "warn" | "info" | "ok" | "bad"]> = {
  brouillon: ["Brouillon", "مسودة", "muted"], revue: ["En revue", "قيد المراجعة", "warn"], vise: ["Visé", "مؤشَّر", "info"],
  publie: ["Publié", "منشور", "ok"], remplace: ["Remplacé", "مستبدَل", "muted"], retire: ["Retiré", "مسحوب", "bad"],
};
const famAr = (f: string) => FAMILIES.find(([x]) => x === f)?.[1] ?? f;
const audAr = (f: string) => AUDIENCES.find(([x]) => x === f)?.[1] ?? f;
const typeAr = (f: string) => DOC_TYPES.find(([x]) => x === f)?.[1] ?? f;
/** Toutes les versions d'un même support (même code, même langue), la plus récente d'abord. */
const versionsOf = (list: Support[], s: Support) => list.filter((x) => x.code === s.code && x.lang === s.lang).sort((a, b) => Number(b.version) - Number(a.version));

export const MarketingSpace: React.FC<{ mandat: Mandat; sec: string; sub?: string; base: string; action: boolean; setAction: (v: boolean) => void }> = ({ mandat, sec, sub, base, action, setAction }) => {
  const { t, isAr } = useT();
  const { user } = useApp();
  const s = useEspace();
  const toast = useCkToast();
  const nav = useNavigate();
  const canVisa = mandat.id === "mkt-valideur";
  const [edit, setEdit] = useState<Support | null>(null);

  const move = (id: string, status: SupportStatus, fr: string, ar: string) => {
    setEspace((x) => ({ supports: x.supports.map((y) => (y.id === id ? { ...y, status, history: [{ at: Date.now(), fr, ar }, ...y.history] } : y)) }));
    toast.show(t(fr, ar));
  };
  const advance = (x: Support) => {
    if (x.status === "brouillon") return move(x.id, "revue", "Envoyé en revue", "أُرسل للمراجعة");
    if (x.status === "revue" && canVisa) return move(x.id, "vise", "Support visé", "تم التأشير على الوثيقة");
    if (x.status === "revue") return toast.show(t("En attente du visa d'un valideur", "في انتظار تأشيرة المُصادِق"));
    if (x.status === "vise") return move(x.id, "publie", "Support publié", "تم نشر الوثيقة");
  };
  const fam = (f: string) => (isAr ? famAr(f) : f);
  const stl = (k: SupportStatus) => (isAr ? ST[k][1] : ST[k][0]);
  const goVersion = (id: string) => nav(`${base}/version/${id}`);
  const goSupport = (id: string) => nav(`${base}/support/${id}`);

  /** Ligne cliquable « Titre · v1.0 · FR » (versions). */
  const versionRow = (x: Support) => (
    <li key={x.id}>
      <button type="button" className="es-list-row es-card-row" onClick={() => goVersion(x.id)}>
        <div className="min-w-0 flex-1"><b>{x.title} <span className="es-dim">· v{x.version} · {x.lang.toUpperCase()}</span></b><small>{x.code} · {x.files ? `${x.files} ${t("fichier(s)", "ملف")}` : t("Aucun fichier", "لا ملف")} · {x.author} · {dateFr(x.at, isAr)}</small></div>
        <Badge tone={ST[x.status][2]}>{stl(x.status)}</Badge><ChevronRight size={16} className="es-flip es-chev" />
      </button>
    </li>
  );

  let body: React.ReactNode = null;

  /* ---------- Bibliothèque ---------- */
  if (sec === "bibliotheque") {
    const pub = s.supports.filter((x) => x.status === "publie");
    const fams = new Set(pub.map((x) => x.family));
    const cols: [SupportStatus, string, string][] = [["brouillon", "À qualifier", "للتصنيف"], ["revue", "En cours", "جارٍ"], ["vise", "À valider", "للمصادقة"]];
    const pending = s.supports.filter((x) => x.status === "revue" || x.status === "vise");
    body = (
      <>
        <Kpis>
          <Kpi label={t("Supports publiés", "وثائق منشورة")} value={pub.length} />
          <Kpi label={t("À faire viser", "للتأشير")} value={s.supports.filter((x) => x.status === "revue").length} />
          <Kpi label={t("Secteurs couverts", "القطاعات المغطاة")} value={`${fams.size}/9`} />
          <Kpi label={t("Versions à revoir", "نسخ للمراجعة")} value={s.supports.filter((x) => x.status === "brouillon").length} />
        </Kpis>
        <Panel title={t("Suivi des dossiers", "متابعة الملفات")} sub={t("« Prochaine étape » ouvre la version du support pour la compléter et la faire avancer.", "« الخطوة التالية » تفتح نسخة الوثيقة لإكمالها وتقديمها.")}>
          <div className="es-kanban">
            {cols.map(([k, fr, ar]) => {
              const items = s.supports.filter((x) => x.status === k);
              return (
                <div key={k} className="es-kcol">
                  <p className="es-kcol-h">{t(fr, ar)} <em>{items.length}</em></p>
                  {items.length === 0 ? <p className="es-note">{t("Rien ici.", "لا شيء هنا.")}</p> : items.map((x) => (
                    <div key={x.id} className="es-kcard">
                      <button type="button" className="es-kcard-t" onClick={() => goVersion(x.id)}>{x.title}</button>
                      <small>{x.files ? `${x.files} ${t("fichier(s)", "ملف")}` : t("Aucun fichier", "لا ملف")} · {t("Version", "النسخة")} {x.version} · {x.lang.toUpperCase()}</small>
                      <button type="button" className="es-link" onClick={() => goVersion(x.id)}>{t("Prochaine étape", "الخطوة التالية")} <ArrowRight size={13} className="es-flip" /></button>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </Panel>
        <Panel title={t("À suivre", "للمتابعة")} action={<Link to={`${base}/visas`} className="es-link">{t("Voir tout", "عرض الكل")} <ArrowRight size={13} className="es-flip" /></Link>}>
          {pending.length === 0 ? <p className="es-empty">{t("Rien en attente.", "لا شيء في الانتظار.")}</p> : <ul className="es-list">{pending.slice(0, 3).map(versionRow)}</ul>}
          <div className="es-next is-soft">
            <b>{t("Prochaine action", "الإجراء التالي")}</b>
            <small>{canVisa ? t("Préparer un support · accès limité à votre périmètre. Viser les supports en attente.", "تحضير وثيقة · وصول محدود بنطاقك. التأشير على الوثائق المنتظرة.") : t("Préparer un support · accès limité à votre périmètre. Envoyer vos brouillons en revue.", "تحضير وثيقة · وصول محدود بنطاقك. إرسال مسوداتك للمراجعة.")}</small>
          </div>
        </Panel>
      </>
    );
  }

  /* ---------- Supports par secteur ---------- */
  if (sec === "secteurs") body = <BySector onOpen={goSupport} />;

  /* ---------- Brouillons & versions ---------- */
  if (sec === "brouillons") body = <Drafts row={versionRow} />;

  /* ---------- Fiche d'un support ---------- */
  if (sec === "support") {
    const sp = s.supports.find((x) => x.id === sub);
    if (!sp) body = <Empty>{t("Ce support n'existe plus.", "هذه الوثيقة لم تعد موجودة.")}</Empty>;
    else {
      const vs = versionsOf(s.supports, sp);
      const twin = s.supports.find((x) => x.id === sp.twin);
      body = (
        <>
          <button type="button" className="es-backlink" onClick={() => nav(`${base}/secteurs`)}><ArrowLeft size={14} className="es-flip" /> {t("Supports par secteur", "الوثائق حسب القطاع")}</button>
          <Panel title={<span className="es-title-xl">{sp.title}</span>} sub={`${sp.code} · ${sp.lang === "fr" ? "Français" : "العربية"}`}
            action={<><button type="button" className="es-btn is-ghost is-sm" onClick={() => setEdit(sp)}><Pencil size={14} /> {t("Modifier la fiche", "تعديل البطاقة")}</button>
              <button type="button" className="es-btn is-ghost is-sm" disabled={sp.status === "retire"} onClick={() => vs.forEach((v) => move(v.id, "retire", "Support archivé", "أُرشفت الوثيقة"))}><Archive size={14} /> {t("Archiver", "أرشفة")}</button></>}>
            {sp.summary && <p className="es-lead">{sp.summary}</p>}
            <dl className="es-dl">
              <div><dt>{t("Famille", "العائلة")}</dt><dd>{fam(sp.family)}</dd></div>
              <div><dt>{t("Version dans l'autre langue", "النسخة باللغة الأخرى")}</dt><dd>{twin ? `${twin.title} · ${twin.lang.toUpperCase()}` : t("Aucune", "لا شيء")}</dd></div>
              <div><dt>{t("Date de révision", "تاريخ المراجعة")}</dt><dd>{sp.review ? dateFr(sp.review, isAr) : "—"}</dd></div>
              <div><dt>{t("Créé par", "أنشأها")}</dt><dd>{sp.author} · {dateFr(sp.at, isAr)}</dd></div>
              <div><dt>{t("Consultations", "المشاهدات")}</dt><dd>0</dd></div>
              <div><dt>{t("Téléchargements", "التنزيلات")}</dt><dd>0</dd></div>
              <div><dt>{t("Partageable à l'extérieur", "قابل للمشاركة خارجياً")}</dt><dd>{sp.shareable ? t("Oui, par lien", "نعم، عبر رابط") : t("Comptes qui ont accès seulement", "الحسابات المخوّلة فقط")}</dd></div>
              <div><dt>{t("Liens actifs", "روابط نشطة")}</dt><dd>0</dd></div>
            </dl>
            <p className="es-field-l">{t("Espaces qui voient ce support", "الفضاءات التي ترى هذه الوثيقة")}</p>
            <div className="es-tags">{sp.audiences.map((a) => <span key={a}>{isAr ? audAr(a) : a}</span>)}</div>
            <p className="es-note">{t("Mis à jour à", "حُدّث على")} {hm()}</p>
          </Panel>
          <Panel title={t("Versions", "النسخ")}><ul className="es-list is-cards">{vs.map(versionRow)}</ul></Panel>
        </>
      );
    }
  }

  /* ---------- Page d'une version ---------- */
  if (sec === "version") {
    const v = s.supports.find((x) => x.id === sub);
    if (!v) body = <Empty>{t("Cette version n'existe plus.", "هذه النسخة لم تعد موجودة.")}</Empty>;
    else {
      const upload = (slot: string, file?: File) => {
        if (!file) return;
        setEspace((x) => ({ supports: x.supports.map((y) => {
          if (y.id !== v.id) return y;
          const names = { ...(y.fileNames || {}), [slot]: file.name };
          return { ...y, fileNames: names, files: Object.keys(names).length, history: [{ at: Date.now(), fr: `Fichier ajouté : ${slot}`, ar: `أضيف ملف: ${typeAr(slot)}` }, ...y.history] };
        }) }));
        toast.show(t("Fichier ajouté", "أضيف الملف"));
      };
      const label = v.status === "brouillon" ? t("Envoyer en revue", "إرسال للمراجعة") : v.status === "revue" ? (canVisa ? t("Viser", "تأشير") : t("En attente du visa", "في انتظار التأشيرة")) : v.status === "vise" ? t("Publier", "نشر") : null;
      body = (
        <>
          <button type="button" className="es-backlink" onClick={() => goSupport(v.id)}><ArrowLeft size={14} className="es-flip" /> {v.title}</button>
          <Panel title={<span className="es-title-xl">{v.title} · v{v.version}</span>} sub={`${v.code} · ${v.lang.toUpperCase()} · ${t("Préparée par", "حضّرها")} ${v.author}`} tag={<Badge tone={ST[v.status][2]}>{stl(v.status)}</Badge>}>
            <div className="es-row">
              {label && <button type="button" className="es-btn is-mint is-sm" disabled={v.status === "revue" && !canVisa} onClick={() => advance(v)}>{v.status === "revue" ? <Stamp size={14} /> : <Send size={14} />} {label}</button>}
              {v.status === "publie" && <button type="button" className="es-btn is-ghost is-sm" onClick={() => {
                const nv = (Number(v.version) + 0.1).toFixed(1);
                const id = uid("sp");
                setEspace((x) => ({ supports: [{ ...v, id, version: nv, status: "brouillon", at: Date.now(), files: 0, fileNames: {}, author: user.name, history: [{ at: Date.now(), fr: "Version créée", ar: "تم إنشاء النسخة" }] }, ...x.supports.map((y) => (y.id === v.id ? { ...y, status: "remplace" as SupportStatus } : y))] }));
                goVersion(id);
              }}><CopyPlus size={14} /> {t("Nouvelle version", "نسخة جديدة")}</button>}
              {v.status !== "retire" && v.status !== "remplace" && <button type="button" className="es-btn is-ghost is-sm" onClick={() => move(v.id, "retire", "Version retirée", "سُحبت النسخة")}><Archive size={14} /> {t("Retirer", "سحب")}</button>}
            </div>
            <p className="es-note">{t("Mis à jour à", "حُدّث على")} {hm()}</p>
          </Panel>
          <Panel title={t("Fichiers", "الملفات")}>
            <div className="es-slots">
              {DOC_TYPES.map(([f, a]) => {
                const name = v.fileNames?.[f];
                return (
                  <label key={f} className={`es-slot is-big ${name ? "is-full" : ""}`}>
                    <b>{isAr ? a : f}</b>
                    <small>{name ? <><CheckCircle2 size={13} /> {name}</> : t("Pas encore de fichier.", "لا ملف بعد.")}</small>
                    {v.status !== "retire" && v.status !== "remplace" && <span className="es-slot-up"><FileUp size={13} /> {name ? t("Remplacer", "استبدال") : t("Ajouter", "إضافة")}<input type="file" onChange={(e) => upload(f, e.target.files?.[0])} /></span>}
                  </label>
                );
              })}
            </div>
          </Panel>
          <Panel title={t("Historique", "السجل")}>
            <ul className="es-timeline">{v.history.map((h, i) => <li key={i}><b>{t(h.fr, h.ar)}</b><small>{v.author} · {new Date(h.at).toLocaleString(isAr ? "ar-DZ" : "fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</small></li>)}</ul>
          </Panel>
        </>
      );
    }
  }

  /* ---------- Visas & publication ---------- */
  if (sec === "visas") {
    const a = s.supports.filter((x) => x.status === "revue");
    const b = s.supports.filter((x) => x.status === "vise");
    body = (
      <div className="es-grid-2">
        <Panel title={`${t("À viser", "للتأشير")} (${a.length})`} sub={canVisa ? t("Relisez les deux langues avant de viser.", "راجع اللغتين قبل التأشير.") : t("Seul un valideur peut viser.", "وحده المُصادِق يمكنه التأشير.")}>
          {a.length === 0 ? <Empty>{t("Aucun support en attente de visa.", "لا وثيقة في انتظار التأشير.")}</Empty> : <ul className="es-list">{a.map((x) => <li key={x.id}><button type="button" className="es-list-row" onClick={() => goVersion(x.id)}><div className="min-w-0 flex-1"><b>{x.title}</b><small>{x.code} · v{x.version}</small></div></button>{canVisa ? <button type="button" className="es-btn is-mint is-sm" onClick={() => move(x.id, "vise", "Support visé", "تم التأشير على الوثيقة")}><Stamp size={14} /> {t("Viser", "تأشير")}</button> : <Badge tone="warn">{t("En revue", "قيد المراجعة")}</Badge>}</li>)}</ul>}
        </Panel>
        <Panel title={`${t("Visées, à publier", "مؤشَّرة، للنشر")} (${b.length})`}>
          {b.length === 0 ? <Empty>{t("Aucun support visé à publier.", "لا وثيقة مؤشّرة للنشر.")}</Empty> : <ul className="es-list">{b.map((x) => <li key={x.id}><button type="button" className="es-list-row" onClick={() => goVersion(x.id)}><div className="min-w-0 flex-1"><b>{x.title}</b><small>{x.code} · v{x.version}</small></div></button><button type="button" className="es-btn is-mint is-sm" onClick={() => move(x.id, "publie", "Support publié", "تم نشر الوثيقة")}><Send size={14} /> {t("Publier", "نشر")}</button></li>)}</ul>}
        </Panel>
      </div>
    );
  }

  if (sec === "diffusion") body = <Diffusion />;

  if (sec === "archivage") {
    const a = s.supports.filter((x) => x.status === "retire");
    const b = s.supports.filter((x) => x.status === "remplace");
    body = (
      <div className="es-grid-2">
        <Panel title={t("Supports archivés", "الوثائق المؤرشفة")}>{a.length === 0 ? <Empty>{t("Aucun support archivé.", "لا وثيقة مؤرشفة.")}</Empty> : <ul className="es-list is-cards">{a.map(versionRow)}</ul>}</Panel>
        <Panel title={t("Versions retirées", "النسخ المسحوبة")}>{b.length === 0 ? <Empty>{t("Aucune version retirée.", "لا نسخة مسحوبة.")}</Empty> : <ul className="es-list is-cards">{b.map(versionRow)}</ul>}</Panel>
      </div>
    );
  }

  return (
    <>
      {body}
      <SupportForm open={action} onClose={() => setAction(false)} author={user.name} onDone={(id) => { toast.show(t("Support créé en brouillon", "أنشئت الوثيقة كمسودة")); goVersion(id); }} />
      {edit && <SupportForm open onClose={() => setEdit(null)} author={user.name} initial={edit} onDone={() => toast.show(t("Fiche mise à jour", "تم تحديث البطاقة"))} />}
      {toast.node}
    </>
  );
};

const BySector: React.FC<{ onOpen: (id: string) => void }> = ({ onOpen }) => {
  const { t, isAr } = useT();
  const s = useEspace();
  const [fam, setFam] = useState("all"); const [lang, setLang] = useState("all"); const [aud, setAud] = useState("all"); const [type, setType] = useState("all");
  // une ligne par support : sa version la plus récente
  const latest = s.supports.filter((x) => versionsOf(s.supports, x)[0].id === x.id);
  const list = latest.filter((x) => x.status !== "retire" && (fam === "all" || x.family === fam) && (lang === "all" || x.lang === lang) && (aud === "all" || x.audiences.includes(aud)) && (type === "all" || x.type === type));
  const groups = FAMILIES.map(([f, a]) => ({ f, a, items: list.filter((x) => x.family === f) })).filter((g) => g.items.length);
  return (
    <Panel title={t("Contenus marketing", "المحتوى التسويقي")}>
      <div className="es-filters">
        <Sel label={t("Famille", "العائلة")} value={fam} onChange={setFam} options={[["all", t("Tous", "الكل")], ...FAMILIES.map(([f, a]) => [f, isAr ? a : f] as [string, string])]} />
        <Sel label={t("Langue", "اللغة")} value={lang} onChange={setLang} options={[["all", t("Tous", "الكل")], ["fr", "Français"], ["ar", "العربية"]]} />
        <Sel label={t("Public", "الجمهور")} value={aud} onChange={setAud} options={[["all", t("Tous", "الكل")], ...AUDIENCES.map(([f, a]) => [f, isAr ? a : f] as [string, string])]} />
        <Sel label={t("Type de document", "نوع الوثيقة")} value={type} onChange={setType} options={[["all", t("Tous", "الكل")], ...DOC_TYPES.map(([f, a]) => [f, isAr ? a : f] as [string, string])]} />
      </div>
      <p className="es-note">{t("Mis à jour à", "حُدّث على")} {hm()}</p>
      {groups.length === 0 ? <Empty>{t("Aucun support pour ces filtres.", "لا وثيقة لهذه الفلاتر.")}</Empty> : groups.map((g) => (
        <div key={g.f} className="es-group">
          <p className="es-group-t">{isAr ? g.a : g.f}</p>
          <ul className="es-list is-cards">{g.items.map((x) => (
            <li key={x.id}><button type="button" className="es-list-row es-card-row" onClick={() => onOpen(x.id)}>
              <div className="min-w-0 flex-1"><b>{x.title} <span className="es-dim">· {x.lang.toUpperCase()}</span></b><small>{x.code} · {isAr ? g.a : g.f} · {dateFr(x.at, isAr)}</small></div>
              <Badge tone={ST[x.status][2]}>{isAr ? ST[x.status][1] : ST[x.status][0]}</Badge><ChevronRight size={16} className="es-flip es-chev" />
            </button></li>))}
          </ul>
        </div>
      ))}
    </Panel>
  );
};

const Drafts: React.FC<{ row: (x: Support) => React.ReactNode }> = ({ row }) => {
  const { t, isAr } = useT();
  const s = useEspace();
  const [st, setSt] = useState<"all" | SupportStatus>("all"); const [type, setType] = useState("all"); const [aud, setAud] = useState("all");
  const list = s.supports.filter((x) => (st === "all" || x.status === st) && (type === "all" || x.type === type) && (aud === "all" || x.audiences.includes(aud))).sort((a, b) => b.at - a.at);
  return (
    <Panel title={t("Contenus marketing", "المحتوى التسويقي")}>
      <Chips items={[["all", t("Tous", "الكل")], ...(Object.keys(ST) as SupportStatus[]).map((k) => [k, isAr ? ST[k][1] : ST[k][0]] as [SupportStatus, string])]} value={st} onChange={setSt} />
      <div className="es-filters is-col">
        <Field label={t("Type de document", "نوع الوثيقة")}><select className="es-input" value={type} onChange={(e) => setType(e.target.value)}><option value="all">{t("Tous", "الكل")}</option>{DOC_TYPES.map(([f, a]) => <option key={f} value={f}>{isAr ? a : f}</option>)}</select></Field>
        <Field label={t("Cible", "الفئة")}><select className="es-input" value={aud} onChange={(e) => setAud(e.target.value)}><option value="all">{t("Tous", "الكل")}</option>{AUDIENCES.map(([f, a]) => <option key={f} value={f}>{isAr ? a : f}</option>)}</select></Field>
      </div>
      <p className="es-note">{t("Mis à jour à", "حُدّث على")} {hm()}</p>
      {list.length === 0 ? <Empty>{t("Aucun support.", "لا وثيقة.")}</Empty> : <ul className="es-list is-cards">{list.map(row)}</ul>}
    </Panel>
  );
};

const Diffusion: React.FC = () => {
  const { t } = useT();
  const s = useEspace();
  const [p, setP] = useState<"7" | "30" | "90">("30");
  const pub = s.supports.filter((x) => x.status === "publie");
  const days = Number(p);
  return (
    <>
      <Seg items={[["7", t("7 jours", "7 أيام")], ["30", t("30 jours", "30 يوماً")], ["90", t("90 jours", "90 يوماً")]]} value={p} onChange={setP} />
      <Kpis cols={2}>
        <Kpi label={t("Consultations", "المشاهدات")} value={0} hint={t(`Sur ${days} jours`, `خلال ${days} يوماً`)} />
        <Kpi label={t("Téléchargements", "التنزيلات")} value={0} hint={t(`Sur ${days} jours`, `خلال ${days} يوماً`)} />
      </Kpis>
      <Panel title={t("Par jour", "حسب اليوم")}>
        <div className="es-spark">{Array.from({ length: Math.min(days, 30) }).map((_, i) => <span key={i} style={{ height: 3 }} />)}</div>
        <p className="es-note">{t("Aucune consultation sur la période.", "لا مشاهدة خلال الفترة.")}</p>
      </Panel>
      <div className="es-grid-2">
        <Panel title={t("Par espace", "حسب الفضاء")}><Empty>{t("Pas encore de données.", "لا بيانات بعد.")}</Empty></Panel>
        <Panel title={t("Par support", "حسب الوثيقة")}>{pub.length === 0 ? <Empty>{t("Publiez un support pour suivre sa diffusion.", "انشر وثيقة لمتابعة انتشارها.")}</Empty> : <ul className="es-list">{pub.map((x) => <li key={x.id}><b>{x.title}</b><span className="es-list-a"><Eye size={14} /> 0 · <Download size={14} /> 0</span></li>)}</ul>}</Panel>
      </div>
    </>
  );
};

/** Préparer un support, ou modifier sa fiche (initial). */
const SupportForm: React.FC<{ open: boolean; onClose: () => void; author: string; onDone: (id: string) => void; initial?: Support }> = ({ open, onClose, author, onDone, initial }) => {
  const { t, isAr } = useT();
  const s = useEspace();
  const blank = { code: "", lang: "fr" as "fr" | "ar", title: "", summary: "", family: FAMILIES[0][0], type: "PDF", twin: "", review: "", shareable: false };
  const [d, setD] = useState(initial ? { code: initial.code, lang: initial.lang, title: initial.title, summary: initial.summary, family: initial.family, type: initial.type, twin: initial.twin || "", review: initial.review || "", shareable: initial.shareable } : blank);
  const [aud, setAud] = useState<Record<string, boolean>>(initial ? Object.fromEntries(initial.audiences.map((a) => [a, true])) : {});
  const [tried, setTried] = useState(false);
  const chosen = Object.keys(aud).filter((k) => aud[k]);
  const ok = d.code.trim() && d.title.trim() && chosen.length > 0;
  const save = () => {
    setTried(true);
    if (!ok) return;
    const fields = { code: d.code.trim().toUpperCase(), lang: d.lang, title: d.title.trim(), summary: d.summary.trim(), family: d.family, audiences: chosen, type: d.type, shareable: d.shareable, twin: d.twin || undefined, review: d.review || undefined };
    if (initial) {
      // la fiche vaut pour toutes les versions du support
      setEspace((x) => ({ supports: x.supports.map((y) => (y.code === initial.code && y.lang === initial.lang ? { ...y, ...fields, history: y.id === initial.id ? [{ at: Date.now(), fr: "Fiche modifiée", ar: "عُدّلت البطاقة" }, ...y.history] : y.history } : y)) }));
      onClose(); onDone(initial.id);
      return;
    }
    const sp: Support = { id: uid("sp"), ...fields, version: "1.0", status: "brouillon", author, at: Date.now(), files: 0, fileNames: {}, history: [{ at: Date.now(), fr: "Version créée", ar: "تم إنشاء النسخة" }] };
    setEspace((x) => ({ supports: [sp, ...x.supports] }));
    setD(blank); setAud({}); setTried(false);
    onClose(); onDone(sp.id);
  };
  return (
    <CkModal open={open} onClose={onClose} title={initial ? t("Modifier la fiche", "تعديل البطاقة") : t("Préparer un support", "تحضير وثيقة")} sub={initial ? undefined : t("Le support est créé en brouillon ; il sera publié après visa.", "تُنشأ الوثيقة كمسودة؛ وتُنشر بعد التأشير.")} wide>
      <div className="es-stack">
        <div className="es-grid2">
          <Field label={t("Code du pack", "رمز الحزمة")} error={tried && !d.code.trim() ? t("Obligatoire", "إجباري") : undefined}><input className="es-input" value={d.code} onChange={(e) => setD({ ...d, code: e.target.value })} /></Field>
          <Field label={t("Langue", "اللغة")}><Seg small items={[["fr", "Français"], ["ar", "العربية"]]} value={d.lang} onChange={(v) => setD({ ...d, lang: v })} /></Field>
        </div>
        <Field label={t("Titre", "العنوان")} error={tried && !d.title.trim() ? t("Obligatoire", "إجباري") : undefined}><input className="es-input" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} /></Field>
        <Field label={t("Résumé", "الملخص")}><textarea className="es-input" rows={2} value={d.summary} onChange={(e) => setD({ ...d, summary: e.target.value })} /></Field>
        <div className="es-grid2">
          <Field label={t("Famille", "العائلة")}><select className="es-input" value={d.family} onChange={(e) => setD({ ...d, family: e.target.value })}>{FAMILIES.map(([f, a]) => <option key={f} value={f}>{isAr ? a : f}</option>)}</select></Field>
          <Field label={t("Type de document", "نوع الوثيقة")}><select className="es-input" value={d.type} onChange={(e) => setD({ ...d, type: e.target.value })}>{DOC_TYPES.map(([f, a]) => <option key={f} value={f}>{isAr ? a : f}</option>)}</select></Field>
        </div>
        <Field label={t("Espaces qui voient ce support", "الفضاءات التي ترى هذه الوثيقة")} error={tried && chosen.length === 0 ? t("Choisissez au moins un espace.", "اختر فضاءً واحداً على الأقل.") : undefined}>
          <div className="es-checks">{AUDIENCES.map(([f, a]) => <label key={f}><input type="checkbox" checked={!!aud[f]} onChange={() => setAud((x) => ({ ...x, [f]: !x[f] }))} /> {isAr ? a : f}</label>)}</div>
        </Field>
        <div className="es-grid2">
          <Field label={t("Version dans l'autre langue", "النسخة باللغة الأخرى")}><select className="es-input" value={d.twin} onChange={(e) => setD({ ...d, twin: e.target.value })}><option value="">{t("Aucune", "لا شيء")}</option>{s.supports.filter((x) => x.id !== initial?.id).map((x) => <option key={x.id} value={x.id}>{x.title} · {x.lang.toUpperCase()}</option>)}</select></Field>
          <Field label={t("Date de révision", "تاريخ المراجعة")}><input className="es-input" type="date" value={d.review} onChange={(e) => setD({ ...d, review: e.target.value })} /></Field>
        </div>
        <button type="button" className="es-tg" role="switch" aria-checked={d.shareable} onClick={() => setD({ ...d, shareable: !d.shareable })}><span>{t("Partageable à l'extérieur", "قابل للمشاركة خارجياً")}</span><em /></button>
        <button type="button" className="es-btn is-mint is-block" onClick={save}>{initial ? t("Enregistrer", "حفظ") : t("Créer le brouillon", "إنشاء المسودة")}</button>
      </div>
    </CkModal>
  );
};
