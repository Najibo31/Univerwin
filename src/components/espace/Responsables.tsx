import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarPlus, MessagesSquare, Lock, ShieldCheck, Ticket as TicketIcon, List, LayoutGrid, Columns3, Map as MapIcon, Landmark, FolderOpen, User as UserIcon } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ZONES, SECTORS, MANDATS, scopeZones, scopeLabel, zonesOf, mandatsFor, type Mandat } from "../../data/mandats";
import { useEspace, setEspace, uid, type Visit, type Convention } from "../../lib/espaceStore";
import { CkModal } from "../common/CkModal";
import { CkSheet } from "../common/CkSheet";
import { useCkToast } from "../common/CkToast";
import { TerritoryMap, usePlaces, typeLabel, STATUS } from "./TerritoryMap";
import { useT, Panel, Kpi, Kpis, Empty, Seg, Chips, Sel, Field, Badge, PeriodBar, TourBar, InviteModal, TeamBlock, CommissionsBlock, ZoneRanking, DemoTag, Pill, SortViews, dateFr, hm, type ViewMode } from "./ui";

const zLabel = (id: string, isAr: boolean) => { const z = ZONES.find((x) => x.id === id); return z ? (isAr ? z.ar : z.fr) : id; };

/* ======================= Responsable secteur ======================= */
export const SecteurSpace: React.FC<{ mandat: Mandat; sec: string; base: string; action: boolean; setAction: (v: boolean) => void }> = ({ mandat, sec, base, action, setAction }) => {
  const { t, isAr } = useT();
  const s = useEspace();
  const toast = useCkToast();
  const zones = scopeZones(mandat.scope);
  const [period, setPeriod] = useState("30");
  const [st, setSt] = useState("all"); const [qz, setQz] = useState("all"); const [act, setAct] = useState("all");
  const [tk, setTk] = useState<"open" | "closed">("open");
  const [vf, setVf] = useState<"all" | Visit["status"]>("all");
  const [planOpen, setPlanOpen] = useState(false);
  const [v, setV] = useState({ zone: zones[0]?.id ?? "", object: "Point relais", who: "", at: "", note: "" });
  const HEALTH: Record<string, [string, string]> = {};
  zones.forEach((z, i) => { HEALTH[z.id] = i % 2 ? ["Trop peu de données", "بيانات قليلة"] : ["Santé faible", "صحة ضعيفة"]; });
  const visits = s.visits.filter((x) => zones.some((z) => z.id === x.zone));
  const OBJ: Record<string, [string, string]> = { "Point relais": ["Point relais", "نقطة ارتكاز"], Ambassadeur: ["Ambassadeur", "سفير"], "Le quartier": ["Le quartier", "الحي"] };
  const VS: Record<Visit["status"], [string, string]> = { prevue: ["Prévue", "مبرمجة"], faite: ["Faite", "منجزة"], annulee: ["Annulée", "ملغاة"] };

  const quartiers = (
    <ul className="es-list">{zones.map((z) => <li key={z.id}><div className="min-w-0"><b>{isAr ? z.ar : z.fr}</b><small>0 {t("ambassadeurs", "سفير")} · 0 {t("relais", "نقطة")} · {t(...HEALTH[z.id])}</small></div><Badge tone="bad">{t("Prioritaire", "أولوية")}</Badge></li>)}</ul>
  );

  let body: React.ReactNode = null;
  if (sec === "vue") body = (
    <>
      <PeriodBar value={period} onChange={setPeriod} />
      <Kpis>
        <Kpi accent label={t("Quartiers couverts", "الأحياء المغطاة")} value={`0/${zones.length}`} hint={t("Avec un ambassadeur et un relais", "بسفير ونقطة ارتكاز")} />
        <Kpi accent label={t("Ambassadeurs", "السفراء")} value={0} hint={t("Mandats en vigueur", "تفويضات سارية")} />
        <Kpi accent label={t("Relais actifs", "نقاط نشطة")} value={0} hint={t("Mandats en vigueur", "تفويضات سارية")} />
        <Kpi accent label={t("Filleuls inscrits", "المُحالون المسجّلون")} value={0} hint={t("Sur la période, dans la zone", "خلال الفترة، في المنطقة")} />
      </Kpis>
      <Panel title={t("Carte de mon périmètre", "خريطة نطاقي")}>
        <TerritoryMap mandat={mandat} height={460} caption={`${zones.length} ${t("quartiers à couvrir", "أحياء للتغطية")} · ${s.tickets.filter((x) => !x.closed && x.mandat === mandat.id).length} ${t("tickets ouverts", "تذاكر مفتوحة")} · ${visits.filter((x) => x.status === "prevue").length} ${t("visites prévues", "زيارات مبرمجة")}`} />
      </Panel>
        <Panel title={t("À suivre", "للمتابعة")} action={<Link to={`${base}/suivre`} className="es-link">{t("Voir tout", "عرض الكل")} <ArrowRight size={13} /></Link>}>
          <ul className="es-list">{zones.slice(0, 3).map((z) => <li key={z.id}><div><b>{isAr ? z.ar : z.fr}</b><small>0 {t("ambassadeurs", "سفير")} · 0 {t("relais", "نقطة")}</small></div><Badge tone="info">{t("Prioritaire", "أولوية")}</Badge></li>)}</ul>
          <div className="es-next"><p className="es-eyebrow">{t("PROCHAINE ACTION", "الإجراء التالي")}</p><b>{t("Recruter", "التوظيف")}</b><small>{t("Un ambassadeur ou un relais · accès limité à votre périmètre", "سفير أو نقطة ارتكاز · وصول محدود بنطاقك")}</small><button type="button" className="es-btn is-mint is-sm" onClick={() => setAction(true)}>{t("Inviter", "دعوة")}</button></div>
        </Panel>
    </>
  );
  if (sec === "carte") body = <><Panel title={t("Carte des quartiers", "خريطة الأحياء")}><TerritoryMap mandat={mandat} /></Panel><Panel title={t("Quartiers de ma zone", "أحياء منطقتي")}>{quartiers}</Panel></>;
  if (sec === "ambassadeurs") body = (
    <Panel title={t("Mes ambassadeurs", "سفرائي")} sub={`${t("Mis à jour à", "حُدّث على")} ${hm()}`}>
      <div className="es-filters">
        <Sel label={t("Statut", "الحالة")} value={st} onChange={setSt} options={[["all", t("Tous", "الكل")], ["inv", t("Invité", "مدعو")], ["inc", t("Inscription incomplète", "تسجيل غير مكتمل")], ["ver", t("En vérification", "قيد التحقق")], ["cor", t("À corriger", "للتصحيح")], ["con", t("Contrat en attente", "عقد في الانتظار")], ["act", t("Actif", "نشط")], ["sus", t("Suspendu", "معلّق")]]} />
        <Sel label={t("Quartier", "الحي")} value={qz} onChange={setQz} options={[["all", t("Tous", "الكل")], ...zones.map((z) => [z.id, isAr ? z.ar : z.fr] as [string, string])]} />
        <Sel label={t("Activité", "النشاط")} value={act} onChange={setAct} options={[["all", t("Tous", "الكل")], ["30", t("Actif sur 30 jours", "نشط خلال 30 يوماً")], ["in", t("Inactif", "غير نشط")]]} />
      </div>
      <Empty>{t("Aucun ambassadeur dans votre zone.", "لا سفير في منطقتك.")}</Empty>
    </Panel>
  );
  if (sec === "equipe") body = <TeamBlock mandat={mandat.id} />;
  if (sec === "relais") body = (
    <>
      <PeriodBar value={period} onChange={setPeriod} />
      <Panel title={t("Mes points relais", "نقاط ارتكازي")}><Empty>{t("Aucun point relais dans votre zone.", "لا نقطة ارتكاز في منطقتك.")}</Empty></Panel>
      <Panel title={t("Caisse des points relais", "صندوق نقاط الارتكاز")} sub={t("Exemple fictif : les vraies données arrivent avec la phase argent.", "مثال وهمي: البيانات الحقيقية تأتي مع مرحلة المال.")} tag={<DemoTag />}>
        <Kpis cols={5}>
          <Kpi label={t("Encaissé aujourd'hui", "المحصَّل اليوم")} value="48 500 DA" /><Kpi label={t("Reversé aujourd'hui", "المدفوع اليوم")} value="42 000 DA" />
          <Kpi label={t("Fonds de caisse", "رصيد الصندوق")} value="15 000 DA" /><Kpi label={t("Écarts", "الفوارق")} value="120 DA" /><Kpi label={t("Clôtures du jour", "إغلاقات اليوم")} value="3/4" />
        </Kpis>
      </Panel>
    </>
  );
  if (sec === "filleuls") body = (
    <>
      <PeriodBar value={period} onChange={setPeriod} />
      <Panel title={t("Mes filleuls", "مُحالوني")}><Kpis cols={2}><Kpi label={t("Au total", "المجموع")} value={0} /><Kpi label={t("Sur la période", "خلال الفترة")} value={0} /></Kpis><Empty>{t("Aucun filleul pour l'instant.", "لا مُحال حالياً.")}</Empty></Panel>
    </>
  );
  if (sec === "commissions") body = <CommissionsBlock />;
  if (sec === "rapports") body = (
    <>
      <PeriodBar value={period} onChange={setPeriod} />
      <Panel title={t("Chiffres du secteur", "أرقام القطاع")} sub={t("Commissions et retraits des ambassadeurs et relais de la zone sur la période, en lecture seule.", "عمولات وسحوبات السفراء والنقاط في المنطقة خلال الفترة، للقراءة فقط.")}>
        <Kpis>{[["Commissions acquises", "عمولات مكتسبة"], ["En attente", "قيد الانتظار"], ["Libérées", "محرّرة"], ["Retirées", "مسحوبة"]].map(([f, a]) => <Kpi key={f} label={t(f, a)} value="0 DA" />)}</Kpis>
      </Panel>
      <div className="es-grid-2">
        <Panel title={t("Meilleurs ambassadeurs", "أفضل السفراء")} sub={t("Inscriptions apportées et premiers achats sur la période", "التسجيلات وأول المشتريات خلال الفترة")}><Empty>{t("Aucune activité d'ambassadeur sur la période.", "لا نشاط للسفراء خلال الفترة.")}</Empty></Panel>
        <Panel title={t("Meilleures entreprises et PME", "أفضل الشركات والمؤسسات")} sub={t("Vues de leur page publique sur la période", "مشاهدات صفحتهم العامة خلال الفترة")}><Empty>{t("Aucune page vue sur la période.", "لا صفحة مشاهدة خلال الفترة.")}</Empty></Panel>
      </div>
      <Panel title={t("Meilleurs points relais", "أفضل نقاط الارتكاز")} sub={t("Paiements encaissés sur la période", "المدفوعات المحصّلة خلال الفترة")} tag={<DemoTag />}>
        <ol className="es-podium">{[["Épicerie El Bahia", 128], ["Librairie du Front de mer", 94], ["Taxiphone Es Seddikia", 61]].map(([n, c], i) => <li key={n as string}><span>{i + 1}</span><div><b>{n}</b><small>{c} {t("paiements", "دفعة")}</small></div></li>)}</ol>
        <p className="es-note">{t("Exemple fictif : les vraies données arrivent avec la phase argent.", "مثال وهمي: البيانات الحقيقية تأتي مع مرحلة المال.")}</p>
      </Panel>
    </>
  );
  if (sec === "tickets") {
    const tks = s.tickets.filter((x) => x.mandat === mandat.id && (tk === "open" ? !x.closed : x.closed));
    const vs = visits.filter((x) => vf === "all" || x.status === vf);
    body = (
      <>
        <Panel title={t("Tickets de ma zone", "تذاكر منطقتي")} sub={`${s.tickets.filter((x) => x.mandat === mandat.id && !x.closed).length} ${t("ouverts · 0 à traiter sous 24 h · 0 transmis au médiateur", "مفتوحة · 0 للمعالجة خلال 24 سا · 0 محالة للوسيط")}`}>
          <Chips items={[["open", t("Ouverts", "مفتوحة")], ["closed", t("Clos", "مغلقة")]]} value={tk} onChange={setTk} />
          {tks.length === 0 ? <Empty>{t("Aucun ticket.", "لا تذكرة.")}</Empty> : <ul className="es-list">{tks.map((x) => <li key={x.id}><span className="es-ico"><TicketIcon size={16} /></span><div className="min-w-0 flex-1"><b>{x.subject}</b><small>{x.id} · {dateFr(x.at, isAr)}</small></div></li>)}</ul>}
        </Panel>
        <PeriodBar value={period} onChange={setPeriod} />
        <Panel title={t("Mes visites", "زياراتي")} sub={`${visits.filter((x) => x.status === "prevue").length} ${t("prévues", "مبرمجة")} · ${visits.filter((x) => x.status === "faite").length} ${t("faites sur la période", "منجزة خلال الفترة")}`} action={<button type="button" className="es-btn is-mint is-sm" onClick={() => setPlanOpen(true)}><CalendarPlus size={14} /> {t("Planifier une visite", "برمجة زيارة")}</button>}>
          <Chips items={[["all", t("Toutes", "الكل")], ["prevue", t(...VS.prevue)], ["faite", t(...VS.faite)], ["annulee", t(...VS.annulee)]]} value={vf} onChange={setVf} />
          {vs.length === 0 ? <Empty>{t("Aucune visite.", "لا زيارة.")}</Empty> : (
            <ul className="es-list">{vs.map((x) => <li key={x.id}><div className="min-w-0 flex-1"><b>{t(...OBJ[x.object])} · {zLabel(x.zone, isAr)}</b><small>{x.at ? new Date(x.at).toLocaleString(isAr ? "ar-DZ" : "fr-FR", { dateStyle: "medium", timeStyle: "short" }) : "—"}{x.note ? ` · ${x.note}` : ""}</small></div>
              <select className="es-input is-sm is-auto" value={x.status} onChange={(e) => setEspace((y) => ({ visits: y.visits.map((z) => (z.id === x.id ? { ...z, status: e.target.value as Visit["status"] } : z)) }))}>{(Object.keys(VS) as Visit["status"][]).map((k) => <option key={k} value={k}>{t(...VS[k])}</option>)}</select></li>)}</ul>
          )}
        </Panel>
      </>
    );
  }
  if (sec === "suivre") body = <Panel title={t("À suivre / Prioritaire", "للمتابعة / أولوية")} sub={t("Les lieux à visiter en priorité dans votre secteur.", "الأماكن ذات الأولوية في قطاعك.")}><ZoneRanking zoneIds={zones.map((z) => z.id)} /></Panel>;

  return (
    <>
      <TourBar />
      {body}
      <InviteModal open={action} onClose={() => setAction(false)} mandat={mandat.id} roles={["Ambassadeur", "Commercial proximité", "Point relais", "Une institution"]} territories={[...ZONES].sort((a, b) => a.fr.localeCompare(b.fr))} />
      <CkModal open={planOpen} onClose={() => setPlanOpen(false)} title={t("Planifier une visite", "برمجة زيارة")}>
        <div className="es-stack">
          <Field label={t("Quartier", "الحي")}><select className="es-input" value={v.zone} onChange={(e) => setV({ ...v, zone: e.target.value })}>{zones.map((z) => <option key={z.id} value={z.id}>{isAr ? z.ar : z.fr}</option>)}</select></Field>
          <Field label={t("Objet de la visite", "موضوع الزيارة")}><select className="es-input" value={v.object} onChange={(e) => setV({ ...v, object: e.target.value })}>{Object.keys(OBJ).map((k) => <option key={k} value={k}>{t(...OBJ[k])}</option>)}</select></Field>
          <Field label={t("Qui", "من")}><select className="es-input" value={v.who} onChange={(e) => setV({ ...v, who: e.target.value })}><option value="">{t("Personne sur ce quartier", "لا أحد في هذا الحي")}</option></select></Field>
          <Field label={t("Date et heure", "التاريخ والساعة")}><input className="es-input" type="datetime-local" value={v.at} onChange={(e) => setV({ ...v, at: e.target.value })} /></Field>
          <Field label={t("Note", "ملاحظة")}><input className="es-input" value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} /></Field>
          <button type="button" className="es-btn is-mint is-block" disabled={!v.at} onClick={() => { setEspace((x) => ({ visits: [{ id: uid("v"), ...v, status: "prevue" }, ...x.visits] })); setPlanOpen(false); setV({ ...v, at: "", note: "" }); toast.show(t("Visite planifiée", "تمت برمجة الزيارة")); }}>{t("Planifier", "برمجة")}</button>
        </div>
      </CkModal>
      {toast.node}
    </>
  );
};

/* ======================= Responsable intersectoriel ======================= */
const STAGES_INST: [string, string, string][] = [["ciblee", "Ciblée", "مستهدفة"], ["contactee", "Contactée", "تم الاتصال"], ["convention", "Convention", "اتفاقية"], ["integree", "Intégrée", "مدمجة"], ["active", "Active", "نشطة"]];
const CONV_ST: [string, string, string][] = [["attente", "En attente du compte", "في انتظار الحساب"], ["client", "À signer par le client", "للتوقيع من العميل"], ["contre", "À contresigner", "للمصادقة"], ["signe", "Signé", "موقّع"], ["annul_dem", "Annulation demandée", "طلب إلغاء"], ["annule", "Annulé", "ملغى"], ["remplace", "Remplacé", "مستبدَل"], ["expire", "Expiré", "منتهي"]];

export const InterSpace: React.FC<{ mandat: Mandat; sec: string; base: string; action: boolean; setAction: (v: boolean) => void }> = ({ mandat, sec, base, action, setAction }) => {
  const { t, isAr } = useT();
  const s = useEspace();
  const toast = useCkToast();
  const places = usePlaces();
  const scopeIds = scopeZones(mandat.scope).map((z) => z.id);
  const sectorIds = useMemo(() => { const z = ZONES.find((x) => x.id === scopeIds[0]); return z ? zonesOf(z.sector!).map((x) => x.id) : scopeIds; }, [scopeIds.join(",")]);
  const insts = useMemo(() => places.filter((p) => sectorIds.includes(p.zone) && (p.cat === "admin" || p.cat === "edu" || p.cat === "sante")), [places, sectorIds.join(",")]);
  const stageOf = (st: string) => (st === "a_rejoint" ? "active" : st === "en_cours" ? "contactee" : "ciblee");
  const [stage, setStage] = useState("all");
  const [lvl, setLvl] = useState("all"); const [typ, setTyp] = useState("all"); const [com, setCom] = useState("all"); const [chg, setChg] = useState("all");
  const [sort, setSort] = useState("az");
  const [layout, setLayout] = useState<ViewMode>("list");
  const [convF, setConvF] = useState("all");
  const [convOpen, setConvOpen] = useState(false);
  const [cv, setCv] = useState({ q: "", institution: "", model: "", object: "", start: "", end: "" });
  const [pTab, setPTab] = useState<"suivis" | "lieux">("suivis");
  const [pChip, setPChip] = useState("all"); const [pSort, setPSort] = useState("due"); const [pView, setPView] = useState<ViewMode>("list");
  const [pType, setPType] = useState("all"); const [pStage, setPStage] = useState("all"); const [pLvl, setPLvl] = useState("all"); const [pDel, setPDel] = useState("all");
  const [lSort, setLSort] = useState("az"); const [lView, setLView] = useState<ViewMode>("list"); const [lSt, setLSt] = useState("all"); const [lCat, setLCat] = useState("all");
  const [pgChip, setPgChip] = useState("all"); const [pgSort, setPgSort] = useState("az"); const [pgQ, setPgQ] = useState(""); const [pgView, setPgView] = useState<ViewMode>("grid");
  const [pgLvl, setPgLvl] = useState("all"); const [pgTyp, setPgTyp] = useState("all"); const [pgCom, setPgCom] = useState("all");
  const [aSrc, setASrc] = useState("all"); const [aPer, setAPer] = useState("all"); const [aFrom, setAFrom] = useState(""); const [aTo, setATo] = useState("");
  const [aType, setAType] = useState("all"); const [aEtat, setAEtat] = useState("all");
  const follow = insts.filter((p) => p.status === "en_cours");

  const dirList = insts.filter((p) => (stage === "all" || stageOf(p.status) === stage) && (com === "all" || p.zone === com) && (typ === "all" || p.cat === typ) && (lvl === "all" || lvl === "commune"))
    .filter((p) => chg === "all" || (p.changedAt || 0) >= Date.now() - Number(chg) * 86400000)
    .sort((a, b) => (sort === "az" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
  const instRow = (p: typeof insts[number]) => (
    <li key={p.id}><span className="es-ico"><Landmark size={16} /></span><div className="min-w-0 flex-1"><b>{p.name}</b><small>{typeLabel(p.type, isAr)} · {zLabel(p.zone, isAr)} · {t("Commune", "بلدية")}</small></div><Badge tone={stageOf(p.status) === "active" ? "ok" : stageOf(p.status) === "contactee" ? "warn" : "muted"}>{t(...(STAGES_INST.find((x) => x[0] === stageOf(p.status))!.slice(1) as [string, string]))}</Badge></li>
  );
  const openFile = (id: string, name: string) => setEspace((x) => ({ placeStatus: { ...x.placeStatus, [id]: "en_cours" }, changes: [{ id: uid("c"), placeId: id, name, from: "a_prospecter", to: "en_cours", at: Date.now() }, ...x.changes] }));
  const allDeadlines = [
    ...s.invitations.filter((i) => i.mandat === mandat.id && i.status === "attente").map((i) => ({ id: i.id, src: "invitation", type: "expiration", label: `${t("Invitation", "دعوة")} · ${i.role}`, at: i.at + 7 * 86400000 })),
    ...s.conventions.map((c) => ({ id: c.id, src: "convention", type: "signature", label: `${t("Convention", "اتفاقية")} · ${c.institution}`, at: c.end ? new Date(c.end).getTime() : c.at + 30 * 86400000 })),
    ...follow.map((p) => ({ id: p.id, src: "prospection", type: "relance", label: `${t("Relancer", "متابعة")} · ${p.name}`, at: (p.changedAt || Date.now()) + 7 * 86400000 })),
  ];
  const endOfWeek = (() => { const d = new Date(); d.setDate(d.getDate() + ((7 - d.getDay()) % 7)); d.setHours(23, 59, 59); return d.getTime(); })();
  const deadlines = allDeadlines
    .filter((d) => aSrc === "all" || d.src === aSrc)
    .filter((d) => aType === "all" || d.type === aType)
    .filter((d) => aEtat === "all" || (aEtat === "late" ? d.at < Date.now() : d.at >= Date.now()))
    .filter((d) => aPer === "all" || (aPer === "late" ? d.at < Date.now() : aPer === "today" ? new Date(d.at).toDateString() === new Date().toDateString() : aPer === "week" ? d.at >= Date.now() && d.at <= endOfWeek : (!aFrom || d.at >= new Date(aFrom).getTime()) && (!aTo || d.at <= new Date(aTo).getTime() + 86399999)));
  const isInst = (p: typeof insts[number]) => p.cat === "admin";
  const followList = follow
    .filter((p) => pType === "all" || (pType === "inst" ? isInst(p) : !isInst(p)))
    .filter((p) => pStage === "all" || stageOf(p.status) === pStage)
    .filter((p) => pLvl === "all" || pLvl === "commune")
    .filter((p) => pDel !== "yes")
    .filter((p) => pChip === "all" || pChip === "week")
    .sort((a, b) => (pSort === "name" ? a.name.localeCompare(b.name) : (b.changedAt || 0) - (a.changedAt || 0)));
  const lieux = insts
    .filter((p) => lSt === "all" || p.status === lSt)
    .filter((p) => lCat === "all" || p.cat === lCat)
    .sort((a, b) => (lSort === "az" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
  const LVL: [string, string][] = [["all", t("Tous les niveaux", "كل المستويات")], ["wilaya", t("Wilaya", "ولاية")], ["daira", t("Daïra", "دائرة")], ["commune", t("Commune", "بلدية")]];
  const lvlCount = (k: string, n: number) => (k === "commune" ? n : 0);

  let body: React.ReactNode = null;
  if (sec === "vue") body = (
    <>
      <p className="es-note">{t("Chiffres de", "أرقام")} {hm()}</p>
      <Kpis>
        <Kpi label={t("Institutions actives", "مؤسسات نشطة")} value={insts.filter((p) => p.status === "a_rejoint").length} hint={t("Page active", "صفحة نشطة")} />
        <Kpi label={t("Dossiers en cours", "ملفات جارية")} value={follow.length} hint={`${s.conventions.filter((c) => c.status === "contre").length} ${t("conventions à viser", "اتفاقيات للتأشير")}`} />
        <Kpi label={t("Publications ce mois", "منشورات هذا الشهر")} value={0} hint={t("Activité agrégée", "نشاط مجمّع")} />
        <Kpi label={t("À accompagner", "للمرافقة")} value={0} hint={t("Sans publication depuis 30 jours", "بلا نشر منذ 30 يوماً")} />
      </Kpis>
      <Panel title={t("Mon réseau", "شبكتي")} action={<Link to={`${base}/reseau`} className="es-link">{t("Voir mon réseau", "عرض شبكتي")} <ArrowRight size={13} /></Link>}>
        <div className="es-team"><div className="es-team-k">{[["Recrues", "المجنّدون"], ["Directes", "مباشرون"], ["Actives", "نشطون"], ["Dossiers à vérifier", "ملفات للتحقق"], ["Invitations en attente", "دعوات قيد الانتظار"]].map(([f, a], i) => <Kpi key={f} label={t(f, a)} value={i === 4 ? s.invitations.filter((x) => x.mandat === mandat.id && x.status === "attente").length : 0} />)}</div>
          <div className="es-boss"><UserIcon size={22} /><span><small>{t("Mon responsable", "مسؤولي")}</small><b>{t("L'équipe chakayen?", "فريق شاكاين؟")}</b></span></div></div>
      </Panel>
      <Panel title={t("Couverture institutionnelle", "التغطية المؤسساتية")} sub={t("Wilaya, daïra et commune · votre périmètre", "الولاية والدائرة والبلدية · نطاقك")}><TerritoryMap mandat={mandat} height={440} /></Panel>
      <div className="es-grid-2">
        <Panel title={t("Dossiers à accompagner", "ملفات للمرافقة")} action={<Link to={`${base}/prospection`} className="es-link">{t("Voir tout", "عرض الكل")}</Link>}>{follow.length === 0 ? <Empty>{t("Aucun dossier à accompagner.", "لا ملف للمرافقة.")}</Empty> : <ul className="es-list">{follow.slice(0, 4).map(instRow)}</ul>}</Panel>
        <Panel title={t("Conventions & activation", "الاتفاقيات والتفعيل")}>{s.conventions.length === 0 ? <Empty>{t("Aucune convention pour l'instant.", "لا اتفاقية حالياً.")}</Empty> : <ul className="es-list">{s.conventions.slice(0, 4).map((c) => <li key={c.id}><b>{c.institution}</b><Badge tone="warn">{t(...(CONV_ST.find((x) => x[0] === c.status)!.slice(1) as [string, string]))}</Badge></li>)}</ul>}</Panel>
      </div>
    </>
  );
  if (sec === "annuaire") body = (
    <Panel>
      <div className="es-row-between">
        <b className="es-count">{dirList.length} {t("institutions", "مؤسسة")}</b>
        <SortViews sort={sort} setSort={setSort} sorts={[["az", t("Nom (A → Z)", "الاسم (أ ← ي)")], ["za", t("Nom (Z → A)", "الاسم (ي ← أ)")]]} view={layout} setView={setLayout} views={["list", "grid", "cols", "map"]} />
      </div>
      <Chips items={[["all", t("Toutes les étapes", "كل المراحل")], ...STAGES_INST.map(([k, f, a]) => [k, t(f, a), insts.filter((p) => stageOf(p.status) === k).length] as [string, string, number])]} value={stage} onChange={setStage} />
      <div className="es-pills">
        <Pill label={t("Niveau", "المستوى")} value={lvl} onChange={setLvl} options={LVL.map(([k, l]) => [k, l, k === "all" ? undefined : lvlCount(k, insts.length)] as [string, string, number?])} />
        <Pill label={t("Type", "النوع")} value={typ} onChange={setTyp} options={[["all", t("Tous les types", "كل الأنواع")], ["admin", t("Administration", "الإدارة"), insts.filter((p) => p.cat === "admin").length], ["edu", t("Éducation", "التعليم"), insts.filter((p) => p.cat === "edu").length], ["sante", t("Santé", "الصحة"), insts.filter((p) => p.cat === "sante").length]]} />
        <Pill label={t("Commune", "البلدية")} value={com} onChange={setCom} options={[["all", t("Toutes les communes", "كل البلديات")], ...sectorIds.map((id) => [id, zLabel(id, isAr), insts.filter((p) => p.zone === id).length] as [string, string, number])]} />
        <Pill label={t("Étape changée", "تغيّر المرحلة")} value={chg} onChange={setChg} options={[["all", t("À tout moment", "في أي وقت")], ["7", t("Ces 7 derniers jours", "آخر 7 أيام")], ["30", t("Ces 30 derniers jours", "آخر 30 يوماً")], ["90", t("Ces 90 derniers jours", "آخر 90 يوماً")]]} />
      </div>
      <p className="es-note">{t("Liste de", "قائمة")} {hm()}</p>
      {layout === "map" ? <TerritoryMap mandat={mandat} height={440} /> : dirList.length === 0 ? <Empty>{t("Aucun résultat avec ces filtres.", "لا نتيجة بهذه الفلاتر.")}</Empty> : layout === "cols" ? (
        <div className="es-kanban is-5">{STAGES_INST.map(([k, f, a]) => <div key={k} className="es-kcol"><p className="es-kcol-h">{t(f, a)} <em>{dirList.filter((p) => stageOf(p.status) === k).length}</em></p>{dirList.filter((p) => stageOf(p.status) === k).map((p) => <div key={p.id} className="es-kcard"><b>{p.name}</b><small>{zLabel(p.zone, isAr)}</small></div>)}</div>)}</div>
      ) : <ul className={`es-list ${layout === "grid" ? "is-grid" : ""}`}>{dirList.map(instRow)}</ul>}
    </Panel>
  );
  if (sec === "conventions") body = (
    <Panel title={t("Conventions", "الاتفاقيات")} sub={t("Préparez, suivez et contresignez les conventions des institutions de votre territoire.", "حضّر وتابع وصادق على اتفاقيات مؤسسات إقليمك.")}
      action={<div className="es-row"><select className="es-input is-sm is-auto" value={convF} onChange={(e) => setConvF(e.target.value)}><option value="all">{t("Tous les états", "كل الحالات")}</option>{CONV_ST.map(([k, f, a]) => <option key={k} value={k}>{t(f, a)}</option>)}</select><button type="button" className="es-btn is-mint is-sm" onClick={() => setConvOpen(true)}>+ {t("Préparer une convention", "تحضير اتفاقية")}</button></div>}>
      {s.conventions.filter((c) => convF === "all" || c.status === convF).length === 0 ? <Empty>{t("Aucune convention pour l'instant.", "لا اتفاقية حالياً.")}</Empty> : (
        <ul className="es-list">{s.conventions.filter((c) => convF === "all" || c.status === convF).map((c) => <li key={c.id}><div className="min-w-0 flex-1"><b>{c.institution}</b><small>{c.model} · {c.object} · {c.start || "…"} → {c.end || "…"}</small></div><Badge tone="warn">{t(...(CONV_ST.find((x) => x[0] === c.status)!.slice(1) as [string, string]))}</Badge></li>)}</ul>
      )}
    </Panel>
  );
  if (sec === "prospection") body = (
    <>
      <Seg items={[["suivis", t("Prospects suivis", "المحتملون المتابَعون")], ["lieux", t("Lieux à prospecter", "أماكن للزيارة")]]} value={pTab} onChange={setPTab} />
      {pTab === "suivis" ? (
        <Panel sub={t("Les institutions et les lieux dont vous avez ouvert le dossier : prochaine action, contacts, notes et délégation.", "المؤسسات والأماكن التي فتحت ملفها: الإجراء التالي، جهات الاتصال، الملاحظات والتفويض.")} action={<small className="es-note">{t("Liste de", "قائمة")} {hm()}</small>} title=" ">
          <div className="es-row-between">
            <b className="es-count">{followList.length} {t("prospects", "محتمل")}</b>
            <SortViews sort={pSort} setSort={setPSort} sorts={[["due", t("Échéance", "الاستحقاق")], ["last", t("Dernier contact", "آخر اتصال")], ["name", t("Nom", "الاسم")]]} view={pView} setView={setPView} views={["list", "grid", "cols", "map"]} />
          </div>
          <Chips items={[["all", t("Tous", "الكل")], ["late", t("En retard", "متأخر"), 0], ["week", t("Cette semaine", "هذا الأسبوع"), follow.length], ["cold", t("Sans contact depuis 30 jours", "بلا اتصال منذ 30 يوماً"), 0]]} value={pChip} onChange={setPChip} />
          <div className="es-pills">
            <Pill label={t("Type", "النوع")} value={pType} onChange={setPType} options={[["all", t("Institutions et lieux", "مؤسسات وأماكن")], ["inst", t("Institution", "مؤسسة"), follow.filter(isInst).length], ["lieu", t("Lieu", "مكان"), follow.filter((p) => !isInst(p)).length]]} />
            <Pill label={t("Étape", "المرحلة")} value={pStage} onChange={setPStage} options={[["all", t("Toutes les étapes", "كل المراحل")], ...STAGES_INST.map(([k, f, a]) => [k, t(f, a), follow.filter((p) => stageOf(p.status) === k).length] as [string, string, number])]} />
            <Pill label={t("Niveau", "المستوى")} value={pLvl} onChange={setPLvl} options={LVL.map(([k, l]) => [k, l, k === "all" ? undefined : lvlCount(k, follow.length)] as [string, string, number?])} />
            <Pill label={t("Délégation", "التفويض")} value={pDel} onChange={setPDel} options={[["all", t("Délégués ou non", "مفوَّضة أو لا")], ["yes", t("Délégués", "مفوَّضة"), 0], ["no", t("Non délégués", "غير مفوَّضة"), follow.length]]} />
          </div>
          {pView === "map" ? <TerritoryMap mandat={mandat} height={420} /> : followList.length === 0 ? <Empty>{t("Aucun dossier ouvert. Ouvrez le dossier d'une institution ou d'un lieu pour le suivre ici.", "لا ملف مفتوح. افتح ملف مؤسسة أو مكان لمتابعته هنا.")}</Empty>
            : pView === "cols" ? <div className="es-kanban is-5">{STAGES_INST.map(([k, f, a]) => <div key={k} className="es-kcol"><p className="es-kcol-h">{t(f, a)} <em>{followList.filter((p) => stageOf(p.status) === k).length}</em></p>{followList.filter((p) => stageOf(p.status) === k).map((p) => <div key={p.id} className="es-kcard"><b>{p.name}</b><small>{zLabel(p.zone, isAr)}</small></div>)}</div>)}</div>
            : <ul className={`es-list ${pView === "grid" ? "is-grid" : ""}`}>{followList.map(instRow)}</ul>}
        </Panel>
      ) : (
        <Panel sub={t("Les lieux institutionnels de la carte dans votre périmètre. Demandez un nouveau statut ; le staff le valide.", "الأماكن المؤسساتية على الخريطة في نطاقك. اطلب حالة جديدة؛ ويصادق عليها الطاقم.")} title=" ">
          <div className="es-row-between">
            <b className="es-count">{lieux.length} {t("lieux", "مكان")}</b>
            <SortViews sort={lSort} setSort={setLSort} sorts={[["az", t("Nom (A → Z)", "الاسم (أ ← ي)")], ["za", t("Nom (Z → A)", "الاسم (ي ← أ)")]]} view={lView} setView={setLView} views={["list", "grid", "map"]} />
          </div>
          <Chips items={[["all", t("Tous les statuts", "كل الحالات")], ...(Object.keys(STATUS) as (keyof typeof STATUS)[]).map((k) => [k, isAr ? STATUS[k].ar : STATUS[k].fr, insts.filter((p) => p.status === k).length] as [string, string, number])]} value={lSt} onChange={setLSt} />
          <div className="es-pills">
            <Pill label={t("Catégorie", "الفئة")} value={lCat} onChange={setLCat} options={[["all", t("Toutes les catégories", "كل الفئات")], ["admin", t("Administration", "الإدارة"), insts.filter((p) => p.cat === "admin").length], ["edu", t("Éducation", "التعليم"), insts.filter((p) => p.cat === "edu").length], ["sante", t("Santé", "الصحة"), insts.filter((p) => p.cat === "sante").length]]} />
          </div>
          {lView === "map" ? <TerritoryMap mandat={mandat} height={420} /> : lieux.length === 0 ? <Empty>{t("Aucun lieu à prospecter.", "لا مكان للزيارة.")}</Empty> : (
            <ul className={`es-list ${lView === "grid" ? "is-grid" : ""}`}>{lieux.map((p) => (
              <li key={p.id}><span className="es-dot" style={{ background: STATUS[p.status].color }} /><div className="min-w-0 flex-1"><b>{p.name}</b><small>{typeLabel(p.type, isAr)} · {zLabel(p.zone, isAr)} · {isAr ? STATUS[p.status].ar : STATUS[p.status].fr}</small></div>
                <span className="es-list-a">
                  <select className="es-input is-sm is-auto" value="" onChange={(e) => e.target.value && toast.show(t("Demande de statut envoyée au staff", "أُرسل طلب الحالة إلى الطاقم"))}><option value="">{t("Demander un statut…", "طلب حالة…")}</option>{(Object.keys(STATUS) as (keyof typeof STATUS)[]).filter((k) => k !== p.status).map((k) => <option key={k} value={k}>{isAr ? STATUS[k].ar : STATUS[k].fr}</option>)}</select>
                  {p.status === "a_prospecter" && <button type="button" className="es-btn is-ghost is-sm" onClick={() => { openFile(p.id, p.name); toast.show(t("Dossier ouvert", "فُتح الملف")); }}><FolderOpen size={14} /> {t("Ouvrir le dossier", "فتح الملف")}</button>}
                </span>
              </li>))}
            </ul>
          )}
        </Panel>
      )}
    </>
  );
  if (sec === "reseau") body = <TeamBlock mandat={mandat.id} />;
  if (sec === "pages") body = (
    <>
      <div className="es-row-between">
        <b className="es-count">0 {t("pages", "صفحة")}</b>
        <SortViews sort={pgSort} setSort={setPgSort} sorts={[["az", t("Nom (A → Z)", "الاسم (أ ← ي)")], ["za", t("Nom (Z → A)", "الاسم (ي ← أ)")], ["act", t("Dernière activité", "آخر نشاط")]]} view={pgView} setView={setPgView} views={["grid", "list", "cols", "map"]}
          search={<label className="es-search is-sm"><input value={pgQ} onChange={(e) => setPgQ(e.target.value)} placeholder={t("Rechercher une institution", "ابحث عن مؤسسة")} /></label>} />
      </div>
      <Chips items={[["all", t("Tous les états", "كل الحالات")], ["active", t("Active", "نشطة"), 0], ["inactive", t("Inactive", "غير نشطة"), 0], ["never", t("Jamais publié", "لم تنشر أبداً"), 0], ["notyet", t("Pas encore intégrée", "غير مدمجة بعد"), 0]]} value={pgChip} onChange={setPgChip} />
      <div className="es-pills">
        <Pill label={t("Niveau", "المستوى")} value={pgLvl} onChange={setPgLvl} options={LVL.map(([k, l]) => [k, l, k === "all" ? undefined : 0] as [string, string, number?])} />
        <Pill label={t("Type", "النوع")} value={pgTyp} onChange={setPgTyp} options={[["all", t("Tous les types", "كل الأنواع")], ["admin", t("Administration", "الإدارة"), 0], ["edu", t("Éducation", "التعليم"), 0], ["sante", t("Santé", "الصحة"), 0]]} />
        <Pill label={t("Commune", "البلدية")} value={pgCom} onChange={setPgCom} options={[["all", t("Toutes les communes", "كل البلديات")], ...sectorIds.map((id) => [id, zLabel(id, isAr), 0] as [string, string, number])]} />
      </div>
      <p className="es-note">{t("Liste de", "قائمة")} {hm()}</p>
      {pgView === "map" ? <TerritoryMap mandat={mandat} height={420} /> : <Empty>{t("Aucun résultat avec ces filtres.", "لا نتيجة بهذه الفلاتر.")}</Empty>}
    </>
  );
  if (sec === "canaux") body = (
    <Panel className="es-center">
      <MessagesSquare size={34} className="es-muted" />
      <Badge tone="ok">{t("Prévu", "مُبرمج")}</Badge>
      <h3 className="es-h3">{t("Canaux institutionnels", "القنوات المؤسساتية")}</h3>
      <p className="es-muted">{t("Des groupes de discussion par wilaya, daïra et commune, réservés aux institutions et à vous.", "مجموعات نقاش حسب الولاية والدائرة والبلدية، مخصصة للمؤسسات ولك.")}</p>
      <ul className="es-ul-ico">
        <li><Lock size={15} /> {t("Chiffrés de bout en bout : personne d'autre ne lit les échanges.", "مشفّرة من طرف إلى طرف: لا أحد غيركم يقرأ المحادثات.")}</li>
        <li><ShieldCheck size={15} /> {t("Un groupe par territoire, ouvert aux administrateurs des institutions vérifiées.", "مجموعة لكل إقليم، مفتوحة لمسيّري المؤسسات المتحقق منها.")}</li>
        <li><TicketIcon size={15} /> {t("Arrive avec son propre ticket, après la conception du chiffrement.", "يأتي بتذكرته الخاصة بعد تصميم التشفير.")}</li>
      </ul>
    </Panel>
  );
  if (sec === "actions") body = (
    <>
      <div className="es-row-between"><b className="es-count">{deadlines.length} {t("échéances", "استحقاق")}</b></div>
      <Chips items={[["all", t("Toutes les sources", "كل المصادر")], ["prospection", t("Prospection", "الاستكشاف"), allDeadlines.filter((d) => d.src === "prospection").length], ["convention", t("Convention", "اتفاقية"), allDeadlines.filter((d) => d.src === "convention").length], ["invitation", t("Invitation", "دعوة"), allDeadlines.filter((d) => d.src === "invitation").length], ["support", t("Support", "الدعم"), 0]]} value={aSrc} onChange={setASrc} />
      <Chips items={[["all", t("Toute la période", "كل الفترة")], ["today", t("Aujourd'hui", "اليوم")], ["week", t("Cette semaine", "هذا الأسبوع")], ["late", t("En retard", "متأخر")], ["dates", t("Choisir des dates", "اختيار تواريخ")]]} value={aPer} onChange={setAPer} />
      {aPer === "dates" && (
        <div className="es-filters">
          <Field label={t("Du", "من")}><input className="es-input" type="date" value={aFrom} onChange={(e) => setAFrom(e.target.value)} /></Field>
          <Field label={t("Au", "إلى")}><input className="es-input" type="date" value={aTo} onChange={(e) => setATo(e.target.value)} /></Field>
        </div>
      )}
      <div className="es-pills">
        <Pill label={t("Type", "النوع")} value={aType} onChange={setAType} options={[["all", t("Tous les types", "كل الأنواع")], ["relance", t("Relance", "متابعة"), allDeadlines.filter((d) => d.type === "relance").length], ["signature", t("Signature", "توقيع"), allDeadlines.filter((d) => d.type === "signature").length], ["expiration", t("Expiration", "انتهاء"), allDeadlines.filter((d) => d.type === "expiration").length]]} />
        <Pill label={t("État", "الحالة")} value={aEtat} onChange={setAEtat} options={[["all", t("Tous les états", "كل الحالات")], ["todo", t("À venir", "قادم"), allDeadlines.filter((d) => d.at >= Date.now()).length], ["late", t("En retard", "متأخر"), allDeadlines.filter((d) => d.at < Date.now()).length]]} />
      </div>
      <p className="es-note">{t("Liste de", "قائمة")} {hm()}</p>
      {deadlines.length === 0 ? <Empty>{t("Aucun résultat avec ces filtres.", "لا نتيجة بهذه الفلاتر.")}</Empty> : <ul className="es-list">{deadlines.sort((a, b) => a.at - b.at).map((d) => <li key={d.id}><div className="min-w-0 flex-1"><b>{d.label}</b><small>{dateFr(d.at, isAr)}</small></div><Badge tone={d.at < Date.now() ? "bad" : "muted"}>{d.at < Date.now() ? t("En retard", "متأخر") : t("À venir", "قادم")}</Badge></li>)}</ul>}
    </>
  );

  const createConv = () => {
    if (!cv.institution) return;
    const c: Convention = { id: uid("cv"), institution: insts.find((p) => p.id === cv.institution)?.name ?? cv.institution, model: cv.model || t("Convention de partenariat", "اتفاقية شراكة"), object: cv.object, start: cv.start, end: cv.end, status: "attente", at: Date.now() };
    setEspace((x) => ({ conventions: [c, ...x.conventions] }));
    setConvOpen(false); setCv({ q: "", institution: "", model: "", object: "", start: "", end: "" });
    toast.show(t("Convention créée · en attente du compte de l'institution", "أنشئت الاتفاقية · في انتظار حساب المؤسسة"));
  };

  return (
    <>
      <TourBar />
      {body}
      <InviteModal open={action} onClose={() => setAction(false)} mandat={mandat.id} roles={["Une institution", "Responsable secteur", "Ambassadeur", "Commercial proximité", "Commercial grands comptes"]} territories={[...ZONES].sort((a, b) => a.fr.localeCompare(b.fr))} />
      <CkSheet open={convOpen} onClose={() => setConvOpen(false)} title={t("Préparer une convention", "تحضير اتفاقية")} sub={t("La convention est remplie depuis l'institution et son responsable, qui la signe ; un responsable au-dessus de vous la contresigne.", "تُملأ الاتفاقية من المؤسسة ومسؤولها الذي يوقّعها؛ ويصادق عليها مسؤول أعلى منك.")}
        footer={<div className="es-row"><button type="button" className="es-btn is-mint" disabled={!cv.institution} onClick={createConv}>{t("Créer la convention", "إنشاء الاتفاقية")}</button><button type="button" className="es-btn is-ghost" onClick={() => setConvOpen(false)}>{t("Annuler", "إلغاء")}</button></div>}>
        <div className="es-stack">
          <Field label={t("Institution", "المؤسسة")} hint={t("Seules les institutions qui ont ouvert leur compte peuvent recevoir une convention.", "وحدها المؤسسات التي فتحت حسابها يمكنها تلقي اتفاقية.")}>
            <input className="es-input" value={cv.q} onChange={(e) => setCv({ ...cv, q: e.target.value })} placeholder={t("Chercher…", "ابحث…")} />
            <select className="es-input" value={cv.institution} onChange={(e) => setCv({ ...cv, institution: e.target.value })}><option value="">{t("Choisir une institution", "اختر مؤسسة")}</option>{insts.filter((p) => p.name.toLowerCase().includes(cv.q.toLowerCase())).map((p) => <option key={p.id} value={p.id}>{p.name} · {zLabel(p.zone, isAr)}</option>)}</select>
          </Field>
          <Field label={t("Modèle de convention", "نموذج الاتفاقية")}><select className="es-input" value={cv.model} onChange={(e) => setCv({ ...cv, model: e.target.value })}><option value="">—</option>{[t("Convention de partenariat", "اتفاقية شراكة"), t("Convention de visibilité", "اتفاقية ظهور"), t("Convention de service public", "اتفاقية مرفق عمومي")].map((m) => <option key={m} value={m}>{m}</option>)}</select></Field>
          <Field label={t("Objet", "الموضوع")}><input className="es-input" value={cv.object} onChange={(e) => setCv({ ...cv, object: e.target.value })} /></Field>
          <div className="es-grid2">
            <Field label={t("Début", "البداية")}><input className="es-input" type="date" value={cv.start} onChange={(e) => setCv({ ...cv, start: e.target.value })} /></Field>
            <Field label={t("Fin", "النهاية")}><input className="es-input" type="date" value={cv.end} onChange={(e) => setCv({ ...cv, end: e.target.value })} /></Field>
          </div>
        </div>
      </CkSheet>
      {toast.node}
    </>
  );
};

/* ======================= Responsable régional ======================= */
export const RegionalSpace: React.FC<{ mandat: Mandat; sec: string; base: string; action: boolean; setAction: (v: boolean) => void }> = ({ mandat, sec, base, action, setAction }) => {
  const { t, isAr } = useT();
  const { user } = useApp();
  const s = useEspace();
  const mine = mandatsFor(user.name);
  const [period, setPeriod] = useState("30");
  const [role, setRole] = useState("all");
  const owned = (sid: string) => mine.some((m) => m.scope.kind === "sector" && m.scope.id === sid && m.id === "resp-secteur");
  const pending = s.invitations.filter((i) => i.status === "attente").length;
  const open = SECTORS.filter((x) => !owned(x.id));

  let body: React.ReactNode = null;
  if (sec === "vue") body = (
    <>
      <PeriodBar value={period} onChange={setPeriod} />
      <Kpis>
        <Kpi accent label={t("Zones pourvues", "مناطق مُسندة")} value={`${SECTORS.filter((x) => owned(x.id)).length}/${SECTORS.length}`} hint={t("Secteurs avec un responsable", "قطاعات لها مسؤول")} />
        <Kpi accent label={t("Connectés", "المتصلون")} value={1} hint={t("1 aujourd'hui · 1 sur 7 jours", "1 اليوم · 1 خلال 7 أيام")} />
        <Kpi accent label={t("Nouveaux filleuls", "مُحالون جدد")} value={0} hint={t("Comptes parrainés sur la période", "حسابات مُحالة خلال الفترة")} />
        <Kpi accent label={t("Escalades", "التصعيدات")} value={0} hint={t("Tickets des secteurs transmis au médiateur", "تذاكر القطاعات المحالة للوسيط")} />
      </Kpis>
      <Panel title={t("Carte de mon périmètre", "خريطة نطاقي")}><TerritoryMap mandat={mandat} height={480} /></Panel>
      <Panel title={t("Zones & couverture", "المناطق والتغطية")} action={<Link to={`${base}/zones`} className="es-link">{t("Détail", "التفاصيل")} <ArrowRight size={13} className="es-flip" /></Link>}>
        <ul className="es-list">{SECTORS.map((x) => <li key={x.id}><span className="es-dot" style={{ background: x.color }} /><div className="min-w-0 flex-1"><b>{isAr ? x.ar : x.fr}</b><small>{zonesOf(x.id).length} {t("quartiers", "أحياء")} · {owned(x.id) ? user.name : t("Aucun responsable", "بلا مسؤول")}</small></div><Badge tone={owned(x.id) ? "ok" : "warn"}>{owned(x.id) ? t("Pourvu", "مُسند") : t("À pourvoir", "شاغر")}</Badge></li>)}</ul>
      </Panel>
      <Panel title={t("À suivre", "للمتابعة")} action={<Link to={`${base}/zones`} className="es-link">{t("Voir tout", "عرض الكل")} <ArrowRight size={13} className="es-flip" /></Link>}>
        {open.length === 0 ? <p className="es-muted">{t("Aucune donnée pour le moment.", "لا بيانات حالياً.")}</p> : <ul className="es-list">{open.slice(0, 3).map((x) => <li key={x.id}><div className="min-w-0 flex-1"><b>{isAr ? x.ar : x.fr}</b><small>{t("Secteur sans responsable", "قطاع بلا مسؤول")}</small></div><Badge tone="warn">{t("À pourvoir", "شاغر")}</Badge></li>)}</ul>}
        <div className="es-next">
          <p className="es-eyebrow">{t("PROCHAINE ACTION", "الإجراء التالي")}</p>
          {open.length ? <><b>{t("Nommer un responsable de secteur", "تعيين مسؤول قطاع")}</b><small>{`${open.length} ${t("zones sans responsable · invitez-les depuis « Inviter ».", "مناطق بلا مسؤول · ادعهم من « دعوة ».")}`}</small><button type="button" className="es-btn is-mint is-sm" onClick={() => setAction(true)}>{t("Inviter", "دعوة")}</button></>
            : <><b>{t("Suivre les escalades", "متابعة التصعيدات")}</b><small>{t("Toutes les zones ont un responsable.", "كل المناطق لها مسؤول.")}</small></>}
        </div>
      </Panel>
    </>
  );
  if (sec === "zones") body = (
    <>
      <PeriodBar value={period} onChange={setPeriod} />
      <Panel title={t("Zones & couverture", "المناطق والتغطية")} sub={t("Les secteurs de la wilaya et leur responsable.", "قطاعات الولاية ومسؤولوها.")}>
        <ul className="es-list">{SECTORS.map((x) => <li key={x.id}><span className="es-dot" style={{ background: x.color }} /><div className="min-w-0 flex-1"><b>{isAr ? x.ar : x.fr}</b><small>{zonesOf(x.id).length} {t("quartiers", "أحياء")} · {owned(x.id) ? user.name : t("Aucun responsable", "بلا مسؤول")}</small></div><Badge tone={owned(x.id) ? "ok" : "warn"}>{owned(x.id) ? t("Pourvu", "مُسند") : t("À pourvoir", "شاغر")}</Badge></li>)}</ul>
      </Panel>
      <Panel title={t("Propositions", "الاقتراحات")}><Empty>{t("Aucune proposition pour le moment.", "لا اقتراح حالياً.")}</Empty></Panel>
    </>
  );
  if (sec === "responsables") body = (
    <>
      <PeriodBar value={period} onChange={setPeriod} />
      <Panel title={t("Mes responsables", "مسؤوليّ")}>
        <ul className="es-list">{mine.filter((m) => m.id !== "resp-regional" && !m.id.startsWith("mkt")).map((m) => <li key={m.id}><div className="min-w-0 flex-1"><b>{user.name}</b><small>{isAr ? m.shortAr : m.shortFr} · {scopeLabel(m.scope, isAr)}</small></div><Badge tone="info">{t("Actif", "نشط")}</Badge></li>)}</ul>
      </Panel>
    </>
  );
  if (sec === "equipe") body = <TeamBlock mandat={mandat.id} />;
  if (sec === "reseau") body = (
    <Panel title={t("Mon réseau", "شبكتي")} sub={`${t("Vos responsables, ambassadeurs, vendeurs et relais dans la wilaya, avec leurs filleuls.", "مسؤولوك وسفراؤك وبائعوك ونقاطك في الولاية مع مُحاليهم.")} ${t("Chiffres de", "أرقام")} ${hm()}`}>
      <ul className="es-tree">
        <li><b>{user.name}</b> <small>· {t("Responsable régional", "المسؤول الجهوي")}</small>
          <ul>{mine.filter((m) => m.id !== "resp-regional" && !m.id.startsWith("mkt")).map((m) => <li key={m.id}><span className="es-dot" style={{ background: m.accent }} /> {isAr ? m.shortAr : m.shortFr} · <small>{scopeLabel(m.scope, isAr)} · 0 {t("filleul", "مُحال")}</small></li>)}</ul>
        </li>
      </ul>
    </Panel>
  );
  if (sec === "performance") body = (
    <>
      <div className="es-row-between"><p className="es-muted">{t("Santé de 0 à 100, sur les 8 dernières semaines.", "الصحة من 0 إلى 100 خلال آخر 8 أسابيع.")}</p><small className="es-note">{t("Scores du", "نقاط يوم")} {dateFr(Date.now() - 86400000, isAr)} · {t("Chiffres de", "أرقام")} {hm()}</small></div>
      <div className="es-grid-2">
        <Panel title={t("Secteurs", "القطاعات")}><ul className="es-list">{SECTORS.map((x) => <li key={x.id}><b>{isAr ? x.ar : x.fr}</b>{owned(x.id) ? <span className="es-list-a"><span className="es-score">21</span><Badge tone="warn">{t("À soutenir", "يحتاج دعماً")}</Badge></span> : <Badge tone="muted">{t("Trop peu de données", "بيانات قليلة")}</Badge>}</li>)}</ul></Panel>
        <Panel title={t("Personnes", "الأشخاص")}>
          <Sel label={t("Rôle", "الدور")} value={role} onChange={setRole} options={[["all", t("Tous les rôles", "كل الأدوار")], ...MANDATS.filter((m) => !m.id.startsWith("mkt")).map((m) => [m.id, isAr ? m.shortAr : m.shortFr] as [string, string])]} />
          <Empty>{t("Pas encore de score de santé.", "لا نقطة صحة بعد.")}</Empty>
        </Panel>
      </div>
    </>
  );
  if (sec === "recrutements") body = (
    <>
      <PeriodBar value={period} onChange={setPeriod} />
      <Panel title={t("Recrutements", "التوظيفات")}>
        <Kpis cols={2}><Kpi label={t("Nouveaux mandats", "تفويضات جديدة")} value={mine.length} /><Kpi label={t("Dont activés", "منها مفعّلة")} value={mine.length} /></Kpis>
        <p className="es-field-l">{t("En cours de recrutement", "قيد التوظيف")}</p>
        <Kpis cols={5}>{[["Invité", "مدعو", pending], ["Inscription incomplète", "تسجيل غير مكتمل", 0], ["En vérification", "قيد التحقق", 0], ["À corriger", "للتصحيح", 0], ["Contrat en attente", "عقد في الانتظار", 0]].map(([f, a, n]) => <Kpi key={f as string} label={t(f as string, a as string)} value={n as number} />)}</Kpis>
      </Panel>
    </>
  );
  if (sec === "finance") body = (
    <>
      <PeriodBar value={period} onChange={setPeriod} />
      <Panel title={t("Finance régionale", "المالية الجهوية")} sub={t("Agrégats de la wilaya, en lecture seule.", "مجاميع الولاية، للقراءة فقط.")}>
        <Kpis>{[["Commissions", "العمولات"], ["En attente", "قيد الانتظار"], ["Libérées", "محرّرة"], ["Retraits payés", "سحوبات مدفوعة"]].map(([f, a]) => <Kpi key={f} label={t(f, a)} value="0 DA" />)}</Kpis>
      </Panel>
    </>
  );
  if (sec === "escalades") body = (
    <>
      <PeriodBar value={period} onChange={setPeriod} />
      <Panel title={t("Escalades", "التصعيدات")} sub={t("Tickets des secteurs transmis au médiateur", "تذاكر القطاعات المحالة للوسيط")}><Empty>{t("Aucune escalade.", "لا تصعيد.")}</Empty></Panel>
    </>
  );

  return (
    <>
      <TourBar />
      {body}
      <InviteModal open={action} onClose={() => setAction(false)} mandat={mandat.id} roles={["Responsable intersectoriel", "Responsable secteur", "Commercial proximité", "Commercial grands comptes", "Ambassadeur", "Point relais", "Une institution"]} territories={[...ZONES].sort((a, b) => a.fr.localeCompare(b.fr))} />
    </>
  );
};
