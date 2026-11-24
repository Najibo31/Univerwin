import React, { useMemo, useState } from "react";
import {
  Footprints, MapPin, Check, Pin, PinOff, X as XIcon, Copy, Link2, ShieldCheck, Download, Trash2, Users, CalendarPlus, FlaskConical, User as UserIcon, List, Rows3, ChevronDown, LayoutGrid, Columns3, Map as MapIcon,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { CkModal } from "../common/CkModal";
import { useCkToast } from "../common/CkToast";
import { useEspace, setEspace, uid, type Invitation } from "../../lib/espaceStore";
import { ZONES, SECTORS, type Area } from "../../data/mandats";
import geo from "../../data/oranGeo.json";

/* ---------- langue ---------- */
export function useT() {
  const { language } = useApp();
  const isAr = language === "ar";
  // en anglais, le texte français est traduit à l'affichage (src/i18n)
  return { isAr, lang: language, t: (fr: string, ar: string) => (isAr ? ar : fr) };
}
export const hm = (d = new Date()) => d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
export const da = (n: number) => `${n.toLocaleString("fr-FR")} DA`;
export const dateFr = (t: number | string, isAr = false) =>
  new Date(t).toLocaleDateString(isAr ? "ar-DZ" : "fr-FR", { day: "numeric", month: "short", year: "numeric" });

/* ---------- briques ---------- */
export const Panel: React.FC<{ title?: React.ReactNode; sub?: React.ReactNode; action?: React.ReactNode; children?: React.ReactNode; className?: string; tag?: React.ReactNode }> = ({ title, sub, action, children, className = "", tag }) => (
  <section className={`es-panel ${className}`}>
    {(title || action) && (
      <header className="es-panel-h">
        <div className="min-w-0">
          {title && <h2>{title}</h2>}
          {sub && <p>{sub}</p>}
        </div>
        <div className="es-panel-a">{tag}{action}</div>
      </header>
    )}
    {children}
  </section>
);

export const Kpi: React.FC<{ label: string; value: React.ReactNode; hint?: string; accent?: boolean }> = ({ label, value, hint, accent }) => (
  <div className={`es-kpi ${accent ? "is-accent" : ""}`}>
    <span>{label}</span>
    <b>{value}</b>
    {hint && <small>{hint}</small>}
  </div>
);
export const Kpis: React.FC<{ children: React.ReactNode; cols?: number }> = ({ children, cols }) => (
  <div className="es-kpis" style={cols ? ({ ["--cols" as any]: cols } as React.CSSProperties) : undefined}>{children}</div>
);

export const Empty: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="es-empty">{children}</p>;

export function Seg<T extends string>({ items, value, onChange, small }: { items: [T, string][]; value: T; onChange: (v: T) => void; small?: boolean }) {
  return (
    <div className={`es-seg ${small ? "is-small" : ""}`} role="tablist">
      {items.map(([k, l]) => (
        <button key={k} type="button" role="tab" aria-selected={value === k} onClick={() => onChange(k)}>{l}</button>
      ))}
    </div>
  );
}

export function Chips<T extends string>({ items, value, onChange }: { items: [T, string, number?][]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="es-chips">
      {items.map(([k, l, n]) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>
          {l}{typeof n === "number" && <em>{n}</em>}
        </button>
      ))}
    </div>
  );
}

export const Sel: React.FC<{ label?: string; value: string; onChange: (v: string) => void; options: [string, string][]; className?: string }> = ({ label, value, onChange, options, className = "" }) => (
  <label className={`es-sel ${className}`}>
    {label && <span>{label}</span>}
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  </label>
);

export const Field: React.FC<{ label: string; children: React.ReactNode; hint?: string; error?: string }> = ({ label, children, hint, error }) => (
  <label className="es-field">
    <span className="es-field-l">{label}</span>
    {children}
    {hint && <small className="es-field-h">{hint}</small>}
    {error && <small className="es-field-e">{error}</small>}
  </label>
);

export const Badge: React.FC<{ tone?: "ok" | "warn" | "bad" | "info" | "muted" | "accent"; children: React.ReactNode }> = ({ tone = "info", children }) => (
  <span className={`es-badge is-${tone}`}>{children}</span>
);

export const DemoTag: React.FC = () => {
  const { t } = useT();
  return <span className="es-demo"><FlaskConical size={12} /> {t("Démo", "تجريبي")}</span>;
};

export const PeriodBar: React.FC<{ value: string; onChange: (v: string) => void; right?: React.ReactNode }> = ({ value, onChange, right }) => {
  const { t } = useT();
  return (
    <div className="es-period">
      <Sel label={t("Période", "الفترة")} value={value} onChange={onChange} options={[["7", t("7 derniers jours", "آخر 7 أيام")], ["30", t("30 derniers jours", "آخر 30 يوماً")], ["90", t("90 derniers jours", "آخر 90 يوماً")]]} />
      <small>{right ?? `${t("Chiffres de", "أرقام")} ${hm()}`}</small>
    </div>
  );
};

/* ---------- Ma tournée (consentement de position) ---------- */
export const TourBar: React.FC = () => {
  const { t } = useT();
  const s = useEspace();
  const [ask, setAsk] = useState(false);
  const start = () => (s.tourConsent ? setEspace((x) => ({ tourOn: !x.tourOn })) : setAsk(true));
  return (
    <>
      <div className="es-tour">
        <span className="es-tour-l"><Footprints size={16} /> <b>{t("Ma tournée", "جولتي")}</b>{s.tourOn && <Badge tone="ok">{t("En cours", "جارية")}</Badge>}</span>
        <button type="button" className={`es-btn ${s.tourOn ? "is-ghost" : "is-mint"}`} onClick={start}>
          {s.tourOn ? t("Terminer ma tournée", "إنهاء جولتي") : t("Je commence ma tournée", "أبدأ جولتي")}
        </button>
      </div>
      <CkModal open={ask} onClose={() => setAsk(false)} title={t("Partager ma position pendant mes tournées", "مشاركة موقعي أثناء جولاتي")}>
        <ul className="es-bul">
          <li>{t("Votre position n'est enregistrée que pendant une tournée que vous démarrez vous-même.", "لا يُسجَّل موقعك إلا أثناء جولة تبدأها بنفسك.")}</li>
          <li>{t("Votre responsable voit vos arrêts pour vous aider à organiser le terrain.", "يرى مسؤولك محطاتك لمساعدتك في تنظيم الميدان.")}</li>
          <li>{t("Vous pouvez arrêter le partage à tout moment.", "يمكنك إيقاف المشاركة في أي وقت.")}</li>
          <li>{t("Vous pouvez demander vos données ou leur suppression depuis « Mes données ».", "يمكنك طلب بياناتك أو حذفها من « بياناتي ».")}</li>
        </ul>
        <div className="es-row-end">
          <button type="button" className="es-btn is-ghost" onClick={() => setAsk(false)}>{t("Plus tard", "لاحقاً")}</button>
          <button type="button" className="es-btn is-mint" onClick={() => { setEspace(() => ({ tourConsent: true, tourOn: true })); setAsk(false); }}>{t("J'accepte et je commence", "أوافق وأبدأ")}</button>
        </div>
      </CkModal>
    </>
  );
};

/* ---------- Inviter dans le réseau ---------- */
const ROLE_AR: Record<string, string> = {
  "Ambassadeur": "سفير", "Commercial proximité": "مندوب الجوار", "Point relais": "نقطة ارتكاز", "Une institution": "مؤسسة",
  "Responsable secteur": "مسؤول القطاع", "Commercial grands comptes": "مندوب الحسابات الكبرى", "Responsable intersectoriel": "مسؤول ما بين القطاعات",
};
export const InviteModal: React.FC<{ open: boolean; onClose: () => void; roles: string[]; mandat: string; territories?: Area[] }> = ({ open, onClose, roles, mandat, territories }) => {
  const { t, isAr } = useT();
  const toast = useCkToast();
  const [role, setRole] = useState(roles[0]);
  const terr = territories ?? [...ZONES].sort((a, b) => a.fr.localeCompare(b.fr));
  const [zone, setZone] = useState(terr[0]?.id ?? "");
  const [mail, setMail] = useState("");
  const [link, setLink] = useState<string | null>(null);
  const showTerr = role !== "Une institution" && territories !== undefined;
  const create = () => {
    const code = uid();
    const l = `https://chakayen.dz/i/${code}`;
    const inv: Invitation = { id: code, mandat, role, territory: showTerr ? zone : "", email: mail, at: Date.now(), status: "attente", link: l };
    setEspace((s) => ({ invitations: [inv, ...s.invitations] }));
    setLink(l);
  };
  const close = () => { setLink(null); setMail(""); onClose(); };
  return (
    <>
      <CkModal open={open} onClose={close} title={t("Inviter dans le réseau", "دعوة إلى الشبكة")}>
        {link ? (
          <div className="es-stack">
            <p className="es-muted">{t("Lien créé. Il est valable 7 jours et ne peut servir qu'une fois.", "تم إنشاء الرابط. صالح 7 أيام ولمرة واحدة.")}</p>
            <div className="es-copy"><Link2 size={15} /><code>{link}</code>
              <button type="button" onClick={() => { navigator.clipboard?.writeText(link); toast.show(t("Lien copié", "تم نسخ الرابط")); }} aria-label="Copier"><Copy size={15} /></button>
            </div>
            <button type="button" className="es-btn is-mint is-block" onClick={close}>{t("Terminé", "تم")}</button>
          </div>
        ) : (
          <div className="es-stack">
            <Field label={t("Qui inviter", "من تدعو")}>
              <select className="es-input" value={role} onChange={(e) => setRole(e.target.value)}>
                {roles.map((r) => <option key={r} value={r}>{isAr ? ROLE_AR[r] ?? r : r}</option>)}
              </select>
            </Field>
            {showTerr && (
              <Field label={t("Territoire", "الإقليم")}>
                <select className="es-input" value={zone} onChange={(e) => setZone(e.target.value)}>
                  {terr.map((z) => <option key={z.id} value={z.id}>{isAr ? z.ar : z.fr}</option>)}
                </select>
              </Field>
            )}
            <Field label={t("E-mail (facultatif)", "البريد الإلكتروني (اختياري)")}>
              <input className="es-input" type="email" value={mail} onChange={(e) => setMail(e.target.value)} />
            </Field>
            <button type="button" className="es-btn is-mint is-block" onClick={create}>{t("Créer le lien", "إنشاء الرابط")}</button>
          </div>
        )}
      </CkModal>
      {toast.node}
    </>
  );
};

/* ---------- Mon responsable : qui est au-dessus de chaque rôle ---------- */
export const bossOf = (mandat: string): [string, string] => {
  if (mandat === "resp-secteur" || mandat === "resp-inter" || mandat === "commercial-gc") return ["Responsable régional", "المسؤول الجهوي"];
  if (mandat === "commercial-prox" || mandat === "ambassadeur" || mandat === "point-relais") return ["Responsable secteur", "مسؤول القطاع"];
  return ["L'équipe chakayen?", "فريق شاكاين؟"];
};

/* ---------- Mon équipe (intersectoriel, régional) ---------- */
export const TeamBlock: React.FC<{ mandat: string }> = ({ mandat }) => {
  const { t, isAr } = useT();
  const s = useEspace();
  const [tab, setTab] = useState<"verif" | "recrues" | "inv">("verif");
  const [f, setF] = useState<"all" | "attente" | "utilisee" | "expiree" | "annulee">("all");
  const [tree, setTree] = useState(true);
  const inv = s.invitations.filter((i) => i.mandat === mandat);
  const shown = inv.filter((i) => f === "all" || i.status === f);
  const ST: Record<string, [string, string]> = { attente: ["En attente", "قيد الانتظار"], utilisee: ["Utilisée", "مستعملة"], expiree: ["Expirée", "منتهية"], annulee: ["Annulée", "ملغاة"] };
  return (
    <>
      <div className="es-team">
        <div className="es-team-k">
          <Kpi label={t("Recrues", "المجنّدون")} value={0} />
          <Kpi label={t("Directes", "مباشرون")} value={0} />
          <Kpi label={t("Actives", "نشطون")} value={0} />
          <Kpi label={t("Dossiers à vérifier", "ملفات للتحقق")} value={0} />
          <Kpi label={t("Invitations en attente", "دعوات قيد الانتظار")} value={inv.filter((i) => i.status === "attente").length} />
        </div>
        <div className="es-boss"><UserIcon size={22} /><span><small>{t("Mon responsable", "مسؤولي")}</small><b>{t(...bossOf(mandat))}</b></span></div>
      </div>
      <Seg items={[["verif", t("À vérifier", "للتحقق")], ["recrues", t("Mes recrues", "مجنّديّ")], ["inv", t("Invitations", "الدعوات")]]} value={tab} onChange={setTab} />
      {tab === "verif" && <Empty>{t("Aucun dossier à vérifier. Bon travail !", "لا ملف للتحقق. عمل جيد!")}</Empty>}
      {tab === "recrues" && (
        <>
          <div className="es-row-between"><b className="es-count">0 {t("recrues", "مجنّد")}</b>
            <div className="es-icons">
              <button type="button" aria-pressed={tree} onClick={() => setTree(true)} title={t("Arbre", "شجرة")}><List size={16} /></button>
              <button type="button" aria-pressed={!tree} onClick={() => setTree(false)} title={t("Tableau", "جدول")}><Rows3 size={16} /></button>
            </div>
          </div>
          <Empty>{t("Personne dans votre réseau pour l'instant. Invitez votre première recrue.", "لا أحد في شبكتك حالياً. ادعُ أول مجنّد.")}</Empty>
        </>
      )}
      {tab === "inv" && (
        <>
          <Chips items={[["all", t("Toutes", "الكل")], ["attente", t(...ST.attente)], ["utilisee", t(...ST.utilisee)], ["expiree", t(...ST.expiree)], ["annulee", t(...ST.annulee)]]} value={f} onChange={setF} />
          <p className="es-note">{t("Les invitations expirées disparaissent le lendemain ; les personnes qui ont rejoint restent dans vos recrues.", "تختفي الدعوات المنتهية في اليوم الموالي؛ ومن انضم يبقى ضمن مجنّديك.")}</p>
          {shown.length === 0 ? <Empty>{t("Aucune invitation envoyée.", "لم تُرسل أي دعوة.")}</Empty> : (
            <ul className="es-list">
              {shown.map((i) => (
                <li key={i.id}>
                  <div className="min-w-0"><b>{i.role}</b><small>{i.territory ? (isAr ? ZONES.find((z) => z.id === i.territory)?.ar : ZONES.find((z) => z.id === i.territory)?.fr) : "—"} · {i.email || t("sans e-mail", "بدون بريد")} · {dateFr(i.at, isAr)}</small></div>
                  <span className="es-list-a">
                    <Badge tone={i.status === "attente" ? "warn" : "muted"}>{t(...ST[i.status])}</Badge>
                    {i.status === "attente" && <button type="button" className="es-btn is-ghost is-sm" onClick={() => setEspace((x) => ({ invitations: x.invitations.map((y) => (y.id === i.id ? { ...y, status: "annulee" } : y)) }))}>{t("Annuler", "إلغاء")}</button>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
};

/* ---------- Commissions ---------- */
export const CommissionsBlock: React.FC = () => {
  const { t } = useT();
  const [st, setSt] = useState("all");
  const states: [string, string][] = [["pot", t("Potentiel", "محتمل")], ["att", t("En attente", "قيد الانتظار")], ["dis", t("Disponible", "متاح")], ["pay", t("Payé", "مدفوع")], ["ann", t("Annulé", "ملغى")]];
  return (
    <>
      <Panel>
        <p className="es-eyebrow">{t("CE MOIS", "هذا الشهر")}</p>
        <p className="es-big">0 DA</p>
        <p className="es-muted">{t("dont 0 DA en période de retenue", "منها 0 دج في فترة الاحتجاز")}</p>
        <div className="es-kpis is-5">{states.map(([k, l]) => <Kpi key={k} label={l} value="0 DA" />)}</div>
        <p className="es-note">{t("Estimation, non garantie et non retirable.", "تقدير غير مضمون وغير قابل للسحب.")}</p>
        <p className="es-note">{t("Aucun revenu garanti, tous soumis aux CGU en vigueur.", "لا دخل مضمون، الكل خاضع للشروط العامة السارية.")}</p>
      </Panel>
      <Panel title={t("Mes commissions", "عمولاتي")}>
        <Sel label={t("État", "الحالة")} value={st} onChange={setSt} options={[["all", t("Tous les états", "كل الحالات")], ...states]} />
        <Empty>{t("Aucune commission pour l'instant.", "لا عمولة حالياً.")}</Empty>
      </Panel>
    </>
  );
};

/* ---------- Classement des lieux / filleuls à visiter (Ma zone, À suivre) ---------- */
type Place = { id: string; name: string; zone: string; status: string; cat: string };
const PLACES: Place[] = (geo as any).places.features.map((f: any) => f.properties);
export const ZoneRanking: React.FC<{ zoneIds: string[] }> = ({ zoneIds }) => {
  const { t, isAr } = useT();
  const s = useEspace();
  const [view, setView] = useState<"liste" | "chaleur" | "tournee">("liste");
  const [who, setWho] = useState<"tous" | "filleuls" | "lieux">("tous");
  const [showEx, setShowEx] = useState(false);
  const [all, setAll] = useState(false);
  const PAGE = 5;
  const [day, setDay] = useState(new Date().toISOString().slice(0, 10));
  const toast = useCkToast();
  const zname = (id: string) => { const z = ZONES.find((x) => x.id === id); return z ? (isAr ? z.ar : z.fr) : id; };
  const ranked = useMemo(() => {
    const list = PLACES.filter((p) => zoneIds.includes(p.zone) && (p.status === "en_cours" || p.status === "a_prospecter"));
    return list.map((p, i) => ({ ...p, score: Math.max(31, 76 - Math.floor(i / 5) * 3) }));
  }, [zoneIds]);
  const visible = ranked.filter((p) => (showEx ? s.excluded[p.id] : !s.excluded[p.id])).sort((a, b) => Number(!!s.pinned[b.id]) - Number(!!s.pinned[a.id]));
  const full = who === "filleuls" ? [] : visible;
  const list = all ? full : full.slice(0, PAGE);
  const stops = visible.slice(0, 6);
  return (
    <>
      <Chips items={[["liste", t("Liste", "قائمة")], ["chaleur", t("Carte de chaleur", "خريطة الكثافة")], ["tournee", t("Tournée suggérée", "جولة مقترحة")]]} value={view} onChange={setView} />
      {view === "liste" && (
        <>
          <div className="es-row-between">
            <Chips items={[["tous", t("Tous", "الكل")], ["filleuls", t("Filleuls", "المُحالون")], ["lieux", t("Lieux", "الأماكن")]]} value={who} onChange={setWho} />
            <button type="button" className="es-btn is-ghost is-sm" onClick={() => { setShowEx((v) => !v); setAll(false); }}>{showEx ? t("Masquer les exclus", "إخفاء المستبعدين") : t("Voir les exclus", "عرض المستبعدين")}</button>
          </div>
          <p className="es-note">{t("Scores du", "نقاط يوم")} {dateFr(Date.now(), isAr)} {t("à 03:00", "على 03:00")}</p>
          {list.length === 0 ? <Empty>{showEx ? t("Aucun élément exclu.", "لا عناصر مستبعدة.") : t("Rien à afficher pour ce filtre.", "لا شيء لهذا الفلتر.")}</Empty> : (
            <ol className="es-rank">
              {list.map((p, i) => (
                <li key={p.id}>
                  <div className="min-w-0">
                    <p className="es-rank-t"><small>N° {i + 1}</small><b>{p.name}</b><Badge tone="muted">{t("Lieu", "مكان")}</Badge>{showEx && <Badge tone="info">{t("Exclu", "مستبعد")}</Badge>}{!showEx && s.pinned[p.id] && <Pin size={13} className="es-ac" />}</p>
                    <small className="es-muted">{zname(p.zone)}</small>
                    <ul className="es-dots">
                      <li>{t("Aucune visite depuis longtemps.", "لا زيارة منذ مدة طويلة.")}</li>
                      <li>{t("La santé du quartier est faible.", "صحة الحي ضعيفة.")}</li>
                      {p.status === "en_cours" ? <li>{t("Le prospect est en cours de démarchage.", "المحتمل قيد المتابعة.")}</li> : <li>{t("Lieu jamais prospecté.", "مكان لم يُزر أبداً.")}</li>}
                    </ul>
                  </div>
                  <div className="es-rank-a">
                    <span className="es-score">Score {p.score}</span>
                    {!showEx && <button type="button" className="es-btn is-ghost is-sm" onClick={() => setEspace((x) => ({ pinned: { ...x.pinned, [p.id]: !x.pinned[p.id] } }))}>{s.pinned[p.id] ? <PinOff size={14} /> : <Pin size={14} />} {s.pinned[p.id] ? t("Détacher", "إلغاء التثبيت") : t("Épingler", "تثبيت")}</button>}
                    <button type="button" className="es-btn is-ghost is-sm" onClick={() => setEspace((x) => ({ excluded: { ...x.excluded, [p.id]: !x.excluded[p.id] } }))}>{showEx ? t("Réintégrer", "إعادة الإدماج") : t("Exclure", "استبعاد")}</button>
                  </div>
                </li>
              ))}
            </ol>
          )}
          {!all && full.length > PAGE && <button type="button" className="es-btn is-ghost is-block" onClick={() => setAll(true)}>{t("Voir tout", "عرض الكل")} ({full.length})</button>}
        </>
      )}
      {view === "chaleur" && (
        <div className="es-heat">
          {zoneIds.map((z) => {
            const n = PLACES.filter((p) => p.zone === z).length;
            const max = Math.max(...zoneIds.map((y) => PLACES.filter((p) => p.zone === y).length), 1);
            return (
              <div key={z} className="es-heat-c" style={{ ["--h" as any]: n / max }}>
                <b>{zname(z)}</b><small>{n} {t("lieux", "أماكن")}</small>
              </div>
            );
          })}
        </div>
      )}
      {view === "tournee" && (
        <Panel title={t("Tournée suggérée", "جولة مقترحة")} sub={t("Les arrêts les mieux notés, dans l'ordre le plus court.", "أفضل المحطات تقييماً، بأقصر ترتيب.")}>
          <ol className="es-steps">{stops.map((p, i) => <li key={p.id}><span>{i + 1}</span><b>{p.name}</b><small>{zname(p.zone)}</small></li>)}</ol>
          <div className="es-row-end">
            <Field label={t("Jour de la tournée", "يوم الجولة")}><input className="es-input" type="date" value={day} onChange={(e) => setDay(e.target.value)} /></Field>
            <button type="button" className="es-btn is-mint" onClick={() => {
              setEspace((x) => ({ stops: [...x.stops, ...stops.map((p, i) => ({ id: uid("st"), date: day, who: "Amine Rezgui", label: p.name, place: zname(p.zone), note: t("Tournée suggérée", "جولة مقترحة") }))] }));
              toast.show(t("Tournée ajoutée à Ma journée", "أضيفت الجولة إلى يومي"));
            }}><CalendarPlus size={15} /> {t("Planifier cette tournée", "برمجة هذه الجولة")}</button>
          </div>
        </Panel>
      )}
      {toast.node}
    </>
  );
};

/* ---------- Prospects confiés ---------- */
export const ProspectsConfies: React.FC = () => {
  const { t } = useT();
  const [f, setF] = useState<"all" | "late" | "week" | "cold">("all");
  return (
    <Panel title={t("Prospects confiés", "المحتملون المسندون")} sub={t("Les lieux et comptes que votre responsable vous a confiés.", "الأماكن والحسابات التي أسندها إليك مسؤولك.")}>
      <Chips items={[["all", t("Tous", "الكل"), 0], ["late", t("En retard", "متأخر"), 0], ["week", t("Cette semaine", "هذا الأسبوع"), 0], ["cold", t("Sans contact depuis 30 jours", "بلا اتصال منذ 30 يوماً"), 0]]} value={f} onChange={setF} />
      <Empty>{t("Aucun prospect ne vous a été confié pour l'instant.", "لم يُسند إليك أي محتمل حالياً.")}</Empty>
    </Panel>
  );
};

/* ---------- Mes données (tournées) ---------- */
export const MyData: React.FC = () => {
  const { t } = useT();
  const s = useEspace();
  const toast = useCkToast();
  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ consentement: s.tourConsent, arrets: s.stops }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "mes-donnees-tournees.json"; a.click();
  };
  const exportCsv = () => {
    const blob = new Blob(["date;heure;lieu\n" + s.stops.map((x) => `${x.date};${x.time};${x.label}`).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "positions.csv"; a.click();
  };
  return (
    <div className="es-narrow">
      <p className="es-muted">{t("Ce que l'application garde de vos tournées. Rien n'est supprimé pour l'instant ; la durée de conservation sera fixée avant la mise en production.", "ما يحفظه التطبيق من جولاتك. لا يُحذف شيء حالياً؛ ستُحدَّد مدة الحفظ قبل الإطلاق.")}</p>
      <Panel>
        <p className="es-ico-t"><ShieldCheck size={16} /> {t("Consentement", "الموافقة")}</p>
        <b>{s.tourConsent ? t("Donné", "ممنوحة") : t("Jamais donné", "لم تُمنح أبداً")}</b>
        <p className="es-muted">0 {t("tournée(s)", "جولة")}, 0 {t("position(s)", "موقع")}, {s.stops.length} {t("arrêt(s) prévu(s)", "محطة مبرمجة")}</p>
      </Panel>
      <h3 className="es-h3">{t("Dernières tournées", "آخر الجولات")}</h3>
      <div className="es-dash">{t("Aucune tournée pour le moment.", "لا جولة حالياً.")}</div>
      <div className="es-row">
        <button type="button" className="es-btn is-ghost" onClick={exportJson}><Download size={15} /> {t("Exporter — Tout (JSON)", "تصدير — الكل (JSON)")}</button>
        <button type="button" className="es-btn is-ghost" onClick={exportCsv}><Download size={15} /> {t("Exporter — Positions (CSV)", "تصدير — المواقع (CSV)")}</button>
      </div>
      <button type="button" className="es-btn is-danger" onClick={() => toast.show(t("Demande de suppression envoyée", "أُرسل طلب الحذف"))}><Trash2 size={15} /> {t("Demander la suppression", "طلب الحذف")}</button>
      <p className="es-note">{t("Actualisé à", "حُدّث على")} {hm()}</p>
      <Panel>
        <p className="es-ico-t"><Users size={16} /> {t("Mon équipe", "فريقي")}</p>
        <p className="es-muted">{t("Exportez les tournées et les positions d'une personne de votre réseau.", "صدّر جولات ومواقع شخص من شبكتك.")}</p>
        <p className="es-muted">{t("Personne sous vous ne fait de tournée pour l'instant.", "لا أحد تحت إشرافك يقوم بجولة حالياً.")}</p>
      </Panel>
      {toast.node}
    </div>
  );
};

export const sectorName = (id: string, isAr: boolean) => { const s = SECTORS.find((x) => x.id === id); return s ? (isAr ? s.ar : s.fr) : id; };
export { Check, MapPin, XIcon };

/* ---------- Filtre en pastille avec menu (« Type  Institutions et lieux ▾ ») ---------- */
export function Pill<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string, number?][]; onChange: (v: T) => void }) {
  const [open, setOpen] = useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [open]);
  const cur = options.find((o) => o[0] === value) ?? options[0];
  return (
    <div className="es-pill-f" ref={ref}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)}><span>{label}</span><b>{cur[1]}</b><ChevronDown size={14} /></button>
      {open && (
        <ul role="listbox">
          {options.map(([k, l, n]) => (
            <li key={k}><button type="button" role="option" aria-selected={k === value} onClick={() => { onChange(k); setOpen(false); }}>
              <i>{k === value && <Check size={14} />}</i><span>{l}</span>{typeof n === "number" && <em>{n}</em>}
            </button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Trier + choix d'affichage ---------- */
export type ViewMode = "list" | "grid" | "cols" | "map";
export function SortViews({ sort, setSort, sorts, view, setView, views, search }: { sort: string; setSort: (v: string) => void; sorts: [string, string][]; view: ViewMode; setView: (v: ViewMode) => void; views: ViewMode[]; search?: React.ReactNode }) {
  const { t } = useT();
  const ICONS: Record<ViewMode, [React.ReactNode, string, string]> = {
    list: [<Rows3 size={16} />, "Liste", "قائمة"], grid: [<LayoutGrid size={16} />, "Grille", "شبكة"], cols: [<Columns3 size={16} />, "Colonnes", "أعمدة"], map: [<MapIcon size={16} />, "Carte", "خريطة"],
  };
  return (
    <div className="es-sortv">
      <Sel label={t("Trier", "ترتيب")} value={sort} onChange={setSort} options={sorts} />
      {search}
      <div className="es-icons">{views.map((k) => <button key={k} type="button" aria-pressed={view === k} title={t(ICONS[k][1], ICONS[k][2])} onClick={() => setView(k)}>{ICONS[k][0]}</button>)}</div>
    </div>
  );
}