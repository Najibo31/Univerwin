import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowRight, ArrowLeft, Building2, Megaphone, FileText, TriangleAlert, Store } from "lucide-react";
import { ZONES, scopeZones, type Mandat } from "../../data/mandats";
import { useEspace, setEspace, uid, type Account, type Opportunity, type Proposal, type Campaign, type PlaceStatus } from "../../lib/espaceStore";
import { CkModal } from "../common/CkModal";
import { useCkToast } from "../common/CkToast";
import { TerritoryMap, usePlaces, STATUS, typeLabel, AddProspectModal } from "./TerritoryMap";
import { useT, Panel, Kpi, Kpis, Empty, Chips, Field, Badge, TourBar, ProspectsConfies, da, dateFr, hm } from "./ui";

const STAGES: [string, string, number][] = [["Piste", "فرصة أولية", 0.1], ["Contacté", "تم الاتصال", 0.25], ["Rendez-vous", "موعد", 0.4], ["Proposition", "عرض", 0.6], ["Négociation", "تفاوض", 0.8]];
const VISA_LIMIT = 5_000_000;

/* ---------- Commercial grands comptes ---------- */
export const GrandsComptesSpace: React.FC<{ mandat: Mandat; sec: string; base: string; action: boolean; setAction: (v: boolean) => void }> = ({ mandat, sec, base, action, setAction }) => {
  const { t, isAr } = useT();
  const s = useEspace();
  const toast = useCkToast();
  const [accOpen, setAccOpen] = useState(false);
  const [propOpen, setPropOpen] = useState(false);
  const [campOpen, setCampOpen] = useState(false);
  const [campF, setCampF] = useState<"all" | Campaign["status"]>("all");
  const [acc, setAcc] = useState({ name: "", kind: "PME", contact: "", phone: "" });
  const [opp, setOpp] = useState({ account: "", title: "", amount: "", stage: 0 });
  const [prop, setProp] = useState({ opportunity: "", title: "", amount: "" });
  const [camp, setCamp] = useState({ name: "", opportunity: "", budget: "", start: "", end: "" });
  const accName = (id: string) => s.accounts.find((a) => a.id === id)?.name ?? "—";
  const weighted = s.opportunities.reduce((n, o) => n + o.amount * STAGES[o.stage][2], 0);
  const KIND: Record<string, [string, string]> = { PME: ["PME", "مؤسسة صغيرة"], Entreprise: ["Entreprise", "شركة"], Sponsor: ["Sponsor", "راعٍ"] };

  const addAccount = () => {
    if (!acc.name.trim()) return;
    const a: Account = { id: uid("ac"), name: acc.name.trim(), kind: acc.kind, contact: acc.contact, phone: acc.phone, at: Date.now() };
    setEspace((x) => ({ accounts: [a, ...x.accounts] }));
    setAcc({ name: "", kind: "PME", contact: "", phone: "" }); setAccOpen(false);
    toast.show(t("Compte ajouté", "أضيف الحساب"));
  };
  const addOpp = () => {
    if (!opp.account || !opp.title.trim()) return;
    const o: Opportunity = { id: uid("op"), account: opp.account, title: opp.title.trim(), amount: Number(opp.amount) || 0, stage: opp.stage, at: Date.now() };
    setEspace((x) => ({ opportunities: [o, ...x.opportunities] }));
    setOpp({ account: "", title: "", amount: "", stage: 0 }); setAction(false);
    toast.show(t("Opportunité créée", "أنشئت الفرصة"));
  };
  const moveOpp = (id: string, d: number) => setEspace((x) => ({ opportunities: x.opportunities.map((o) => (o.id === id ? { ...o, stage: Math.max(0, Math.min(4, o.stage + d)) } : o)) }));
  const freeOpps = s.opportunities.filter((o) => !s.proposals.some((p) => p.opportunity === o.id));
  const wonOpps = s.opportunities.filter((o) => o.won);
  const addProp = () => {
    const o = s.opportunities.find((x) => x.id === prop.opportunity);
    if (!o || !prop.title.trim()) return;
    const amount = Number(prop.amount) || 0;
    const p: Proposal = { id: uid("pr"), opportunity: o.id, account: o.account, title: prop.title.trim(), amount, at: Date.now(), status: amount >= VISA_LIMIT ? "a_viser" : "brouillon" };
    setEspace((x) => ({ proposals: [p, ...x.proposals] }));
    setProp({ opportunity: "", title: "", amount: "" }); setPropOpen(false);
    toast.show(amount >= VISA_LIMIT ? t("Proposition envoyée au visa", "أُرسل العرض للتأشير") : t("Proposition créée", "أنشئ العرض"));
  };
  const addCamp = () => {
    const o = s.opportunities.find((x) => x.id === camp.opportunity);
    if (!o || !camp.name.trim()) return;
    const c: Campaign = { id: uid("ca"), name: camp.name.trim(), opportunity: o.id, account: o.account, budget: Number(camp.budget) || 0, start: camp.start, end: camp.end, status: "brouillon" };
    setEspace((x) => ({ campaigns: [c, ...x.campaigns] }));
    setCamp({ name: "", opportunity: "", budget: "", start: "", end: "" }); setCampOpen(false);
    toast.show(t("Campagne créée", "أنشئت الحملة"));
  };
  const needAccount = <Empty>{t("Ajoutez d'abord un compte.", "أضف حساباً أولاً.")} <button type="button" className="es-link" onClick={() => { setAction(false); setPropOpen(false); setCampOpen(false); setAccOpen(true); }}>{t("Ajouter un compte", "إضافة حساب")}</button></Empty>;
  const accountSelect = (v: string, on: (v: string) => void) => (
    <Field label={t("Compte", "الحساب")}><select className="es-input" value={v} onChange={(e) => on(e.target.value)}><option value="">{t("Choisir…", "اختر…")}</option>{s.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
  );

  let body: React.ReactNode = null;
  if (sec === "pipeline") {
    body = (
      <>
        <Kpis cols={6}>
          <Kpi label={t("Comptes suivis", "حسابات متابَعة")} value={s.accounts.length} />
          <Kpi label={t("Opportunités ouvertes", "فرص مفتوحة")} value={s.opportunities.length} />
          <Kpi label={t("Pipeline pondéré", "المسار المرجّح")} value={da(Math.round(weighted))} />
          <Kpi label={t("Contrats signés", "عقود موقّعة")} value={wonOpps.length} />
          <Kpi label={t("Campagnes", "الحملات")} value={s.campaigns.length} />
          <Kpi label={t("Propositions à viser", "عروض للتأشير")} value={s.proposals.filter((p) => p.status === "a_viser").length} />
        </Kpis>
        <Panel title={t("Opportunités par étape", "الفرص حسب المرحلة")} tag={<Badge tone="muted">{t("Prévisions ≠ encaissements", "التوقعات ≠ التحصيلات")}</Badge>}>
          <div className="es-kanban is-5">
            {STAGES.map(([f, a, w], i) => {
              const items = s.opportunities.filter((o) => o.stage === i);
              return (
                <div key={f} className="es-kcol">
                  <p className="es-kcol-h">{t(f, a)} <em>{items.length}</em><small>{Math.round(w * 100)} %</small></p>
                  {items.map((o) => (
                    <div key={o.id} className="es-kcard">
                      <b>{o.title}</b><small>{accName(o.account)} · {da(o.amount)}</small>
                      {o.won ? <Badge tone="ok">{t("Gagnée", "مكسوبة")}</Badge> : i === 4 && <button type="button" className="es-link" onClick={() => setEspace((x) => ({ opportunities: x.opportunities.map((y) => (y.id === o.id ? { ...y, won: true } : y)) }))}>{t("Marquer gagnée (contrat signé)", "تأشير كمكسوبة (عقد موقّع)")}</button>}
                      <div className="es-row-between">
                        <button type="button" className="es-icon-btn" disabled={i === 0} onClick={() => moveOpp(o.id, -1)} aria-label={t("Étape précédente", "المرحلة السابقة")}>{isAr ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}</button>
                        <button type="button" className="es-icon-btn" disabled={i === 4} onClick={() => moveOpp(o.id, 1)} aria-label={t("Étape suivante", "المرحلة التالية")}>{isAr ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}</button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </Panel>
        <Panel title={t("Carte des comptes", "خريطة الحسابات")}><TerritoryMap mandat={mandat} height={440} /></Panel>
      </>
    );
  }
  if (sec === "comptes") {
    body = (
      <Panel title={t("Comptes", "الحسابات")} action={<button type="button" className="es-btn is-mint is-sm" onClick={() => setAccOpen(true)}><Plus size={14} /> {t("Ajouter un compte", "إضافة حساب")}</button>}>
        {s.accounts.length === 0 ? <Empty>{t("Aucun compte dans votre portefeuille.", "لا حساب في محفظتك.")}</Empty> : (
          <ul className="es-list">{s.accounts.map((a) => <li key={a.id}><span className="es-ico"><Building2 size={16} /></span><div className="min-w-0 flex-1"><b>{a.name}</b><small>{t(...KIND[a.kind])}{a.contact ? ` · ${a.contact}` : ""}{a.phone ? ` · ${a.phone}` : ""}</small></div><Badge tone="muted">{s.opportunities.filter((o) => o.account === a.id).length} {t("opp.", "فرص")}</Badge></li>)}</ul>
        )}
      </Panel>
    );
  }
  if (sec === "propositions") {
    body = (
      <Panel title={t("Propositions & contrats", "العروض والعقود")} sub={t("Préparez une proposition depuis une opportunité, faites-la viser si le montant l'exige, puis envoyez-la au client.", "حضّر عرضاً انطلاقاً من فرصة، اطلب تأشيره إذا تطلّب المبلغ ذلك، ثم أرسله إلى العميل.")}>
        <button type="button" className="es-btn is-mint is-sm es-self-start" onClick={() => setPropOpen(true)}><Plus size={14} /> {t("Nouvelle proposition", "عرض جديد")}</button>
        {s.proposals.length === 0 ? <Empty>{t("Aucune proposition pour l'instant.", "لا عرض حالياً.")}</Empty> : (
          <ul className="es-list">{s.proposals.map((p) => <li key={p.id}><span className="es-ico"><FileText size={16} /></span><div className="min-w-0 flex-1"><b>{p.title}</b><small>{accName(p.account)} · {da(p.amount)} · {dateFr(p.at, isAr)}</small></div><Badge tone={p.status === "a_viser" ? "warn" : "muted"}>{p.status === "a_viser" ? t("À viser", "للتأشير") : t("Brouillon", "مسودة")}</Badge></li>)}</ul>
        )}
      </Panel>
    );
  }
  if (sec === "campagnes") {
    const CS: Record<Campaign["status"], [string, string]> = { brouillon: ["Brouillon", "مسودة"], en_cours: ["En cours", "جارية"], terminee: ["Terminée", "منتهية"], annulee: ["Annulée", "ملغاة"] };
    const list = s.campaigns.filter((c) => campF === "all" || c.status === campF);
    body = (
      <Panel title={t("Campagnes", "الحملات")} sub={t("Une campagne suit une opportunité gagnée : son budget, ses dates, ses missions et, à la fin, sa revue.", "تتبع الحملة فرصة مكسوبة: ميزانيتها وتواريخها ومهامها، وفي النهاية مراجعتها.")}>
        <button type="button" className="es-btn is-mint is-sm es-self-start" onClick={() => setCampOpen(true)}><Plus size={14} /> {t("Nouvelle campagne", "حملة جديدة")}</button>
        <Chips items={[["all", t("Toutes", "الكل")], ...(Object.keys(CS) as Campaign["status"][]).map((k) => [k, t(...CS[k])] as [Campaign["status"], string])]} value={campF} onChange={setCampF} />
        {list.length === 0 ? <Empty>{t("Aucune campagne.", "لا حملة.")}</Empty> : (
          <ul className="es-list">{list.map((c) => <li key={c.id}><span className="es-ico"><Megaphone size={16} /></span><div className="min-w-0 flex-1"><b>{c.name}</b><small>{accName(c.account)} · {da(c.budget)}{c.start ? ` · ${c.start} → ${c.end || "…"}` : ""}</small></div>
            <select className="es-input is-sm is-auto" value={c.status} onChange={(e) => setEspace((x) => ({ campaigns: x.campaigns.map((y) => (y.id === c.id ? { ...y, status: e.target.value as Campaign["status"] } : y)) }))}>{(Object.keys(CS) as Campaign["status"][]).map((k) => <option key={k} value={k}>{t(...CS[k])}</option>)}</select></li>)}</ul>
        )}
      </Panel>
    );
  }
  if (sec === "previsions") {
    const rows = STAGES.map(([f, a, w], i) => { const os = s.opportunities.filter((o) => o.stage === i); const brut = os.reduce((n, o) => n + o.amount, 0); return { l: t(f, a), n: os.length, brut, pond: Math.round(brut * w) }; });
    body = (
      <Panel title={t("Prévisions", "التوقعات")} sub={t("Valeur estimée × probabilité · jamais encaissé", "القيمة التقديرية × الاحتمال · غير محصّلة أبداً")}>
        <div className="es-table-w"><table className="es-table is-num">
          <thead><tr><th>{t("Étape", "المرحلة")}</th><th>{t("Opportunités", "الفرص")}</th><th>{t("Brut", "الخام")}</th><th>{t("Pondéré", "المرجّح")}</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.l}><td>{r.l}</td><td>{r.n}</td><td>{da(r.brut)}</td><td>{da(r.pond)}</td></tr>)}</tbody>
          <tfoot><tr><td>{t("Total", "المجموع")}</td><td>{rows.reduce((n, r) => n + r.n, 0)}</td><td>{da(rows.reduce((n, r) => n + r.brut, 0))}</td><td>{da(rows.reduce((n, r) => n + r.pond, 0))}</td></tr></tfoot>
        </table></div>
      </Panel>
    );
  }
  if (sec === "confies") body = <ProspectsConfies />;

  return (
    <>
      {body}
      <CkModal open={action} onClose={() => setAction(false)} title={t("Créer une opportunité", "إنشاء فرصة")}>
        {s.accounts.length === 0 ? needAccount : (
          <div className="es-stack">
            {accountSelect(opp.account, (v) => setOpp({ ...opp, account: v }))}
            <Field label={t("Intitulé", "العنوان")}><input className="es-input" value={opp.title} onChange={(e) => setOpp({ ...opp, title: e.target.value })} /></Field>
            <div className="es-grid2">
              <Field label={t("Montant estimé (DA)", "المبلغ التقديري (دج)")}><input className="es-input" inputMode="numeric" value={opp.amount} onChange={(e) => setOpp({ ...opp, amount: e.target.value.replace(/\D/g, "") })} /></Field>
              <Field label={t("Étape", "المرحلة")}><select className="es-input" value={opp.stage} onChange={(e) => setOpp({ ...opp, stage: Number(e.target.value) })}>{STAGES.map(([f, a], i) => <option key={f} value={i}>{t(f, a)}</option>)}</select></Field>
            </div>
            <button type="button" className="es-btn is-mint is-block" disabled={!opp.account || !opp.title.trim()} onClick={addOpp}>{t("Créer l'opportunité", "إنشاء الفرصة")}</button>
          </div>
        )}
      </CkModal>
      <CkModal open={accOpen} onClose={() => setAccOpen(false)} title={t("Ajouter un compte", "إضافة حساب")}>
        <div className="es-stack">
          <Field label={t("Nom du compte", "اسم الحساب")}><input className="es-input" value={acc.name} onChange={(e) => setAcc({ ...acc, name: e.target.value })} /></Field>
          <div className="es-grid2">
            <Field label={t("Type", "النوع")}><select className="es-input" value={acc.kind} onChange={(e) => setAcc({ ...acc, kind: e.target.value })}>{Object.keys(KIND).map((k) => <option key={k} value={k}>{t(...KIND[k])}</option>)}</select></Field>
            <Field label={t("Contact", "جهة الاتصال")}><input className="es-input" value={acc.contact} onChange={(e) => setAcc({ ...acc, contact: e.target.value })} /></Field>
          </div>
          <Field label={t("Téléphone", "الهاتف")}><input className="es-input" type="tel" value={acc.phone} onChange={(e) => setAcc({ ...acc, phone: e.target.value })} /></Field>
          <button type="button" className="es-btn is-mint is-block" disabled={!acc.name.trim()} onClick={addAccount}>{t("Ajouter le compte", "إضافة الحساب")}</button>
        </div>
      </CkModal>
      <CkModal open={propOpen} onClose={() => setPropOpen(false)} title={t("Nouvelle proposition", "عرض جديد")} sub={t("À partir de 5 000 000 DA, le visa d'un responsable est demandé avant l'envoi.", "ابتداءً من 5 000 000 دج، تُطلب تأشيرة مسؤول قبل الإرسال.")}>
        {freeOpps.length === 0 ? <p className="es-muted">{t("Aucune opportunité sans proposition en cours.", "لا توجد فرصة جارية بدون عرض.")}</p> : (
          <div className="es-stack">
            <Field label={t("Opportunité", "الفرصة")}><select className="es-input" value={prop.opportunity} onChange={(e) => { const o = s.opportunities.find((x) => x.id === e.target.value); setProp({ opportunity: e.target.value, title: o?.title ?? "", amount: o ? String(o.amount) : "" }); }}><option value="">{t("Choisir…", "اختر…")}</option>{freeOpps.map((o) => <option key={o.id} value={o.id}>{o.title} · {accName(o.account)}</option>)}</select></Field>
            <Field label={t("Objet", "الموضوع")}><input className="es-input" value={prop.title} onChange={(e) => setProp({ ...prop, title: e.target.value })} /></Field>
            <Field label={t("Montant (DA)", "المبلغ (دج)")}><input className="es-input" inputMode="numeric" value={prop.amount} onChange={(e) => setProp({ ...prop, amount: e.target.value.replace(/\D/g, "") })} /></Field>
            {Number(prop.amount) >= VISA_LIMIT && <p className="es-warn"><TriangleAlert size={14} /> {t("Ce montant demande un visa avant l'envoi.", "هذا المبلغ يتطلب تأشيرة قبل الإرسال.")}</p>}
            <button type="button" className="es-btn is-mint is-block" disabled={!prop.opportunity || !prop.title.trim()} onClick={addProp}>{Number(prop.amount) >= VISA_LIMIT ? t("Envoyer au visa", "إرسال للتأشير") : t("Créer la proposition", "إنشاء العرض")}</button>
          </div>
        )}
      </CkModal>
      <CkModal open={campOpen} onClose={() => setCampOpen(false)} title={t("Nouvelle campagne", "حملة جديدة")}>
        {wonOpps.length === 0 ? <p className="es-muted">{t("Aucune opportunité gagnée : une campagne commence après la signature du contrat.", "لا توجد فرصة مكسوبة: تبدأ الحملة بعد توقيع العقد.")}</p> : (
          <div className="es-stack">
            <Field label={t("Opportunité gagnée", "الفرصة المكسوبة")}><select className="es-input" value={camp.opportunity} onChange={(e) => setCamp({ ...camp, opportunity: e.target.value })}><option value="">{t("Choisir…", "اختر…")}</option>{wonOpps.map((o) => <option key={o.id} value={o.id}>{o.title} · {accName(o.account)}</option>)}</select></Field>
            <Field label={t("Nom de la campagne", "اسم الحملة")}><input className="es-input" value={camp.name} onChange={(e) => setCamp({ ...camp, name: e.target.value })} /></Field>
            <Field label={t("Budget (DA)", "الميزانية (دج)")}><input className="es-input" inputMode="numeric" value={camp.budget} onChange={(e) => setCamp({ ...camp, budget: e.target.value.replace(/\D/g, "") })} /></Field>
            <div className="es-grid2">
              <Field label={t("Début", "البداية")}><input className="es-input" type="date" value={camp.start} onChange={(e) => setCamp({ ...camp, start: e.target.value })} /></Field>
              <Field label={t("Fin", "النهاية")}><input className="es-input" type="date" value={camp.end} onChange={(e) => setCamp({ ...camp, end: e.target.value })} /></Field>
            </div>
            <button type="button" className="es-btn is-mint is-block" disabled={!camp.opportunity || !camp.name.trim()} onClick={addCamp}>{t("Créer la campagne", "إنشاء الحملة")}</button>
          </div>
        )}
      </CkModal>
      {toast.node}
    </>
  );
};

/* ---------- Commercial proximité ---------- */
export const ProximiteSpace: React.FC<{ mandat: Mandat; sec: string; base: string; action: boolean; setAction: (v: boolean) => void }> = ({ mandat, sec, base, action, setAction }) => {
  const { t, isAr } = useT();
  const s = useEspace();
  const toast = useCkToast();
  const places = usePlaces();
  const zones = scopeZones(mandat.scope);
  const zoneIds = zones.map((z) => z.id);
  const mine = useMemo(() => places.filter((p) => zoneIds.includes(p.zone) && p.cat !== "admin"), [places, zoneIds.join(",")]);
  const subs = mine.filter((p) => p.status === "a_rejoint");
  const [pf, setPf] = useState<"all" | PlaceStatus>("all");
  const [af, setAf] = useState<"all" | "renew">("all");
  const [rf, setRf] = useState<"all" | "remise">("all");
  const todayStops = s.stops.filter((x) => x.date === new Date().toISOString().slice(0, 10));
  const zname = (id: string) => { const z = ZONES.find((x) => x.id === id); return z ? (isAr ? z.ar : z.fr) : id; };
  const setStatus = (id: string, name: string, from: PlaceStatus, to: PlaceStatus) => setEspace((x) => ({ placeStatus: { ...x.placeStatus, [id]: to }, changes: [{ id: uid("c"), placeId: id, name, from, to, at: Date.now() }, ...x.changes] }));

  const visits = (
    <Panel title={t("Mes visites du jour", "زياراتي اليوم")}>
      {todayStops.length === 0 ? <Empty>{t("Aucune visite prévue aujourd'hui.", "لا زيارة مبرمجة اليوم.")}</Empty> : <ul className="es-list">{todayStops.map((x) => <li key={x.id}><b>{x.time ? `${x.time} · ` : ""}{x.label}</b><small>{x.place}{x.note ? ` · ${x.note}` : ""}</small></li>)}</ul>}
      <Link to={`${base}/journee`} className="es-link">{t("Organiser ma journée", "تنظيم يومي")} <ArrowRight size={13} /></Link>
    </Panel>
  );

  let body: React.ReactNode = null;
  if (sec === "vue") {
    body = (
      <>
        <p className="es-note">{t("Chiffres de", "أرقام")} {hm()}</p>
        <Kpis>
          <Kpi label={t("Abonnés actifs", "المشتركون النشطون")} value={subs.length} hint={t("Sur mon périmètre", "في نطاقي")} />
          <Kpi label={t("Démos à faire", "عروض للتقديم")} value={0} hint={`${todayStops.length} ${t("visites aujourd'hui", "زيارات اليوم")}`} />
          <Kpi label={t("Renouvellements", "التجديدات")} value={0} hint="J-7 / J-1 / J+3" />
          <Kpi label={t("Encaissements reconnus", "التحصيلات المعترف بها")} value="0 DA" hint={t("Remise à justifier : 0", "تخفيض للتبرير: 0")} />
        </Kpis>
        <Panel title={t("Carte & tournée", "الخريطة والجولة")} sub={t("Aujourd'hui · mes commerces", "اليوم · محلاتي")}>
          <TerritoryMap mandat={mandat} height={440} caption={todayStops.length ? `${todayStops.length} ${t("visites prévues aujourd'hui.", "زيارات مبرمجة اليوم.")}` : t("Aucune visite prévue aujourd'hui.", "لا زيارة مبرمجة اليوم.")} />
        </Panel>
        <div className="es-grid-2">
          <Panel title={t("Relances prioritaires", "تذكيرات ذات أولوية")} action={<Link to={`${base}/relances`} className="es-link">{t("Voir tout", "عرض الكل")} <ArrowRight size={13} /></Link>}><Empty>{t("Aucune relance en attente.", "لا تذكير في الانتظار.")}</Empty></Panel>
          <Panel title={t("Abonnements & reçus", "الاشتراكات والوصولات")}>{subs.length === 0 ? <Empty>{t("Aucun commerce abonné pour l'instant.", "لا محل مشترك حالياً.")}</Empty> : <ul className="es-list">{subs.map((p) => <li key={p.id}><b>{p.name}</b><Badge tone="ok">{t("Abonné", "مشترك")}</Badge></li>)}</ul>}</Panel>
        </div>
        <Panel title={t("Derniers reçus", "آخر الوصولات")}><Empty>{t("Aucun reçu pour l'instant.", "لا وصل حالياً.")}</Empty></Panel>
      </>
    );
  }
  if (sec === "carte") body = <><Panel title={t("Carte & tournée", "الخريطة والجولة")}><TerritoryMap mandat={mandat} /></Panel>{visits}</>;
  if (sec === "prospects") {
    const list = mine.filter((p) => pf === "all" || p.status === pf);
    body = (
      <Panel title={t("Prospects", "المحتملون")} sub={`${mine.length} ${t("commerces dans mes zones", "محلاً في مناطقي")}`} action={<button type="button" className="es-btn is-mint is-sm" onClick={() => setAction(true)}><Plus size={14} /> {t("Ajouter", "إضافة")}</button>}>
        <Chips items={[["all", t("Tous", "الكل"), mine.length], ["a_prospecter", t("Prospect", "محتمل"), mine.filter((p) => p.status === "a_prospecter").length], ["en_cours", t("En cours", "قيد المتابعة"), mine.filter((p) => p.status === "en_cours").length], ["a_rejoint", t("A rejoint", "انضم"), subs.length], ["refus", t("Refus", "رفض"), mine.filter((p) => p.status === "refus").length]]} value={pf} onChange={setPf} />
        {list.length === 0 ? <Empty>{t("Aucun prospect pour ce statut.", "لا محتمل بهذه الحالة.")}</Empty> : (
          <ul className="es-list">{list.map((p) => (
            <li key={p.id}><span className="es-dot" style={{ background: STATUS[p.status].color }} /><div className="min-w-0 flex-1"><b>{p.name}</b><small>{typeLabel(p.type, isAr)} · {zname(p.zone)}</small></div>
              <select className="es-input is-sm is-auto" value={p.status} onChange={(e) => setStatus(p.id, p.name, p.status, e.target.value as PlaceStatus)}>{(Object.keys(STATUS) as PlaceStatus[]).map((k) => <option key={k} value={k}>{isAr ? STATUS[k].ar : STATUS[k].fr}</option>)}</select>
            </li>))}
          </ul>
        )}
      </Panel>
    );
  }
  if (sec === "abonnements") {
    body = (
      <Panel title={t("Abonnements", "الاشتراكات")}>
        <Chips items={[["all", t("Tous", "الكل"), subs.length], ["renew", t("À renouveler", "للتجديد"), 0]]} value={af} onChange={setAf} />
        {af === "renew" || subs.length === 0 ? <Empty>{af === "renew" ? t("Aucun abonnement à renouveler.", "لا اشتراك للتجديد.") : t("Aucun commerce abonné pour l'instant.", "لا محل مشترك حالياً.")}</Empty> : (
          <ul className="es-list">{subs.map((p) => <li key={p.id}><span className="es-ico"><Store size={16} /></span><div className="min-w-0 flex-1"><b>{p.name}</b><small>{t("Formule commerce · renouvellement dans 30 jours", "باقة المحل · التجديد بعد 30 يوماً")}</small></div><Badge tone="ok">{t("Actif", "نشط")}</Badge></li>)}</ul>
        )}
      </Panel>
    );
  }
  if (sec === "relances") {
    body = (
      <div className="es-grid-2">
        <Panel title={t("Relances prioritaires", "تذكيرات ذات أولوية")}><Empty>{t("Aucune relance en attente.", "لا تذكير في الانتظار.")}</Empty></Panel>
        <Panel title={t("Mes reçus", "وصولاتي")}>
          <Chips items={[["all", t("Tous", "الكل"), 0], ["remise", t("Remise à justifier", "تخفيض للتبرير"), 0]]} value={rf} onChange={setRf} />
          <Empty>{t("Aucun reçu pour l'instant.", "لا وصل حالياً.")}</Empty>
        </Panel>
      </div>
    );
  }
  if (sec === "relais") {
    const relais = places.filter((p) => zoneIds.includes(p.zone) && p.cat === "relais");
    body = (
      <Panel title={t("Relais partenaires", "نقاط الارتكاز الشريكة")} sub={t("Les points relais de mes zones.", "نقاط الارتكاز في مناطقي.")}>
        {relais.length === 0 ? <Empty>{t("Aucun point relais dans vos zones pour l'instant.", "لا نقطة ارتكاز في مناطقك حالياً.")}</Empty> : <ul className="es-list">{relais.map((p) => <li key={p.id}><span className="es-dot" style={{ background: STATUS[p.status].color }} /><div className="min-w-0 flex-1"><b>{p.name}</b><small>{typeLabel(p.type, isAr)} · {zname(p.zone)}</small></div><Badge tone="muted">{isAr ? STATUS[p.status].ar : STATUS[p.status].fr}</Badge></li>)}</ul>}
      </Panel>
    );
  }
  if (sec === "confies") body = <ProspectsConfies />;

  return (
    <>
      <TourBar />
      {body}
      <AddProspectModal open={action} onClose={() => setAction(false)} />
      {toast.node}
    </>
  );
};
export { useEffect };
