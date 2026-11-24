import React, { useEffect, useState } from "react";
import { Link, Navigate, NavLink, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, ChevronDown, Plus, Check, Library, LayoutGrid, FilePen, Stamp, BarChart3, Archive, Map as MapIcon, Store, Users, TrendingUp, QrCode, HandCoins, Wallet,
  BellRing, MapPinned, Banknote, Handshake, Kanban, Building2, FileText, Megaphone, LineChart, Repeat, Receipt, Boxes, ClipboardList, ListOrdered, UserPlus, ShieldCheck,
  FileSignature, BookOpen, LifeBuoy, Flag, CalendarCheck, Inbox, Landmark, Radar, Newspaper, MessagesSquare, ListChecks, Network, Activity, CircleAlert, Gauge, Ticket, Sun, Moon, Menu, FolderKanban,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { getMandat, mandatsFor, scopeLabel, type MandatId } from "../../data/mandats";
import { useT, hm, MyData } from "../espace/ui";
import { Presentation, Aide, ScorePage, NewTicket, Tickets, Journee, Contrats } from "../espace/Ressources";
import { MarketingSpace } from "../espace/Marketing";
import { PointRelaisSpace, AmbassadeurSpace } from "../espace/Terrain";
import { GrandsComptesSpace, ProximiteSpace } from "../espace/Commercial";
import { SecteurSpace, InterSpace, RegionalSpace } from "../espace/Responsables";
import { CkSheet } from "../common/CkSheet";
import { LangSwitch } from "../common/LangSwitch";

type Ico = React.ComponentType<{ size?: number; className?: string }>;
/** [id, libellé FR, libellé AR, icône, titre de page FR?, titre AR?] */
type Item = [string, string, string, Ico, string?, string?];

const MKT: Item[] = [
  ["bibliotheque", "Bibliothèque", "المكتبة", Library, "Bibliothèque des supports", "مكتبة الوثائق"],
  ["secteurs", "Supports par secteur", "الوثائق حسب القطاع", LayoutGrid],
  ["brouillons", "Brouillons & versions", "المسودات والنسخ", FilePen],
  ["visas", "Visas & publication", "التأشير والنشر", Stamp],
  ["diffusion", "Diffusion & statistiques", "الانتشار والإحصائيات", BarChart3],
  ["archivage", "Archivage", "الأرشفة", Archive],
];
const NAV: Record<MandatId, Item[]> = {
  "mkt-valideur": MKT,
  "mkt-editeur": MKT,
  "point-relais": [
    ["territoire", "Mon territoire", "إقليمي", MapIcon, "Mon point relais et mon territoire", "نقطتي وإقليمي"],
    ["caisse", "Ma caisse", "صندوقي", Banknote],
    ["commissions", "Mes commissions", "عمولاتي", HandCoins],
  ],
  ambassadeur: [
    ["vue", "Vue d'ensemble", "نظرة عامة", LayoutGrid, "Mon réseau de filleuls", "شبكة المُحالين"],
    ["filleuls", "Mes filleuls", "مُحالوني", Users],
    ["progression", "Ma progression", "تقدّمي", TrendingUp],
    ["lien", "Mon lien & QR", "رابطي ورمزي", QrCode],
    ["commissions", "Mes commissions", "عمولاتي", HandCoins],
    ["portefeuille", "Mon portefeuille", "محفظتي", Wallet],
    ["rappels", "Rappels du jour", "تذكيرات اليوم", BellRing],
    ["zone", "Ma zone", "منطقتي", MapPinned],
    ["retraits", "Mes retraits", "سحوباتي", Banknote],
    ["confies", "Prospects confiés", "المحتملون المسندون", Handshake],
    ["tickets", "Mes tickets", "تذاكري", Ticket],
  ],
  "commercial-gc": [
    ["pipeline", "Pipeline B2B", "مسار المؤسسات", Kanban, "Mon pipeline B2B", "مسار المؤسسات"],
    ["comptes", "Comptes", "الحسابات", Building2],
    ["propositions", "Propositions & contrats", "العروض والعقود", FileText],
    ["campagnes", "Campagnes", "الحملات", Megaphone],
    ["previsions", "Prévisions", "التوقعات", LineChart],
    ["confies", "Prospects confiés", "المحتملون المسندون", Handshake],
  ],
  "commercial-prox": [
    ["vue", "Vue commerciale", "النظرة التجارية", LayoutGrid, "Mon portefeuille commerces", "محفظة المحلات"],
    ["carte", "Carte & tournée", "الخريطة والجولة", MapIcon],
    ["prospects", "Prospects", "المحتملون", Users],
    ["abonnements", "Abonnements", "الاشتراكات", Repeat],
    ["relances", "Relances & reçus", "التذكيرات والوصولات", Receipt],
    ["relais", "Relais partenaires", "النقاط الشريكة", Store],
    ["confies", "Prospects confiés", "المحتملون المسندون", Handshake],
  ],
  "resp-secteur": [
    ["vue", "Vue de zone", "نظرة على المنطقة", LayoutGrid, "Couverture de ma zone", "تغطية منطقتي"],
    ["carte", "Carte des quartiers", "خريطة الأحياء", MapPinned],
    ["ambassadeurs", "Ambassadeurs", "السفراء", Users],
    ["equipe", "Mon équipe", "فريقي", Network],
    ["relais", "Points relais", "نقاط الارتكاز", Store],
    ["filleuls", "Mes filleuls", "مُحالوني", UserPlus],
    ["commissions", "Mes commissions", "عمولاتي", HandCoins],
    ["rapports", "Rapports", "التقارير", BarChart3],
    ["tickets", "Tickets & visites", "التذاكر والزيارات", ClipboardList],
    ["suivre", "À suivre / Prioritaire", "للمتابعة / أولوية", ListOrdered],
  ],
  "resp-inter": [
    ["vue", "Vue institutionnelle", "النظرة المؤسساتية", LayoutGrid, "Relations institutionnelles", "العلاقات المؤسساتية"],
    ["annuaire", "Annuaire & carte", "الدليل والخريطة", Landmark, "Annuaire des institutions", "دليل المؤسسات"],
    ["conventions", "Conventions", "الاتفاقيات", FileSignature],
    ["prospection", "Prospection", "الاستكشاف", Radar],
    ["reseau", "Mon réseau", "شبكتي", Network],
    ["pages", "Pages & activité", "الصفحات والنشاط", Newspaper],
    ["canaux", "Canaux institutionnels", "القنوات المؤسساتية", MessagesSquare],
    ["actions", "Suivi des actions", "متابعة الإجراءات", ListChecks],
  ],
  "resp-regional": [
    ["vue", "Vue wilaya", "نظرة على الولاية", LayoutGrid, "Pilotage de ma wilaya", "قيادة ولايتي"],
    ["zones", "Zones & couverture", "المناطق والتغطية", MapPinned],
    ["responsables", "Mes responsables", "مسؤوليّ", Users],
    ["equipe", "Mon équipe", "فريقي", Network],
    ["reseau", "Mon réseau", "شبكتي", FolderKanban],
    ["performance", "Performance", "الأداء", Activity],
    ["recrutements", "Recrutements", "التوظيفات", UserPlus],
    ["finance", "Finance régionale", "المالية الجهوية", Wallet],
    ["escalades", "Escalades", "التصعيدات", CircleAlert],
  ],
};
const R: Record<string, Item> = {
  journee: ["journee", "Ma journée", "يومي", CalendarCheck],
  donnees: ["donnees", "Mes données", "بياناتي", ShieldCheck],
  contrats: ["contrats", "Contrats", "العقود", FileSignature, "Mes contrats", "عقودي"],
  presentation: ["presentation", "Présentation de la plateforme", "تقديم المنصة", BookOpen],
  aide: ["aide", "Aide & notifications", "المساعدة والإشعارات", LifeBuoy],
  signaler: ["signaler", "Signaler un problème", "الإبلاغ عن مشكلة", Flag],
};
const RES: Record<MandatId, string[]> = {
  "mkt-valideur": ["presentation", "aide", "signaler"],
  "mkt-editeur": ["presentation", "aide", "signaler"],
  "point-relais": ["presentation", "aide", "signaler"],
  ambassadeur: ["journee", "presentation", "aide", "signaler"],
  "commercial-gc": ["journee", "contrats", "presentation", "aide", "signaler"],
  "commercial-prox": ["journee", "contrats", "presentation", "aide", "signaler"],
  "resp-secteur": ["journee", "donnees", "contrats", "presentation", "aide", "signaler"],
  "resp-inter": ["journee", "donnees", "contrats", "presentation", "aide", "signaler"],
  "resp-regional": ["journee", "donnees", "contrats", "presentation", "aide", "signaler"],
};
/** Pages sans entrée de menu (atteintes par un lien). */
const HIDDEN: Record<string, Item> = {
  score: ["score", "Score de santé", "نقطة الصحة", Gauge, "Comprendre le score de santé", "فهم نقطة الصحة"],
  support: ["support", "Fiche du support", "بطاقة الوثيقة", Library, "Fiche du support", "بطاقة الوثيقة"],
  version: ["version", "Version du support", "نسخة الوثيقة", FilePen, "Version du support", "نسخة الوثيقة"],
  tickets: ["tickets", "Mes tickets", "تذاكري", Inbox, "Mes demandes au support", "طلباتي للدعم"],
};
const ACTION: Partial<Record<MandatId, [string, string]>> = {
  "mkt-valideur": ["Préparer un support", "تحضير وثيقة"], "mkt-editeur": ["Préparer un support", "تحضير وثيقة"],
  ambassadeur: ["Partager mon lien", "مشاركة رابطي"], "commercial-gc": ["Créer une opportunité", "إنشاء فرصة"], "commercial-prox": ["Ajouter un prospect", "إضافة محتمل"],
  "resp-secteur": ["Inviter", "دعوة"], "resp-inter": ["Inviter", "دعوة"], "resp-regional": ["Inviter", "دعوة"],
};

export const ScreenEspace: React.FC = () => {
  const { mid, sec, sub } = useParams();
  const { user, theme, toggleTheme } = useApp();
  const { t, isAr } = useT();
  const nav = useNavigate();
  const mine = mandatsFor(user.name);
  const mandat = getMandat(mid);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [action, setAction] = useState(false);
  const [stamp, setStamp] = useState(hm());

  useEffect(() => { setStamp(hm()); setAction(false); setMenuOpen(false); window.scrollTo(0, 0); }, [mid, sec, sub]);
  useEffect(() => {
    if (!switchOpen) return;
    // le sélecteur existe deux fois (menu ordinateur + barre téléphone) : on teste les deux
    const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest?.(".es-switch")) setSwitchOpen(false); };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [switchOpen]);

  if (!mine.length) return <Navigate to="/profil" replace />;
  if (!mandat || !mine.some((m) => m.id === mandat.id)) return <Navigate to={`/espace/${mine[0].id}`} replace />;
  const items = NAV[mandat.id];
  const res = RES[mandat.id].map((k) => R[k]);
  const all = [...items, ...res, ...Object.values(HIDDEN)];
  const cur = all.find((i) => i[0] === sec);
  if (!sec || !cur) return <Navigate to={`/espace/${mandat.id}/${items[0][0]}`} replace />;
  const base = `/espace/${mandat.id}`;
  const heading = isAr ? cur[5] ?? cur[2] : cur[4] ?? cur[1];
  const act = ACTION[mandat.id];
  const isResource = !items.some((i) => i[0] === sec) && sec !== "support" && sec !== "version";

  let content: React.ReactNode;
  if (sec === "journee") content = <Journee />;
  else if (sec === "donnees") content = <MyData />;
  else if (sec === "contrats") content = <Contrats />;
  else if (sec === "presentation") content = <Presentation />;
  else if (sec === "aide") content = <Aide base={base} />;
  else if (sec === "signaler") content = <NewTicket mandat={mandat} base={base} />;
  else if (sec === "score") content = <ScorePage base={base} />;
  else if (sec === "tickets" && mandat.id !== "ambassadeur" && mandat.id !== "resp-secteur") content = <Tickets base={base} />;
  else {
    const p = { mandat, sec, sub, base, action, setAction };
    switch (mandat.id) {
      case "mkt-valideur": case "mkt-editeur": content = <MarketingSpace {...p} />; break;
      case "point-relais": content = <PointRelaisSpace {...p} />; break;
      case "ambassadeur": content = <AmbassadeurSpace {...p} />; break;
      case "commercial-gc": content = <GrandsComptesSpace {...p} />; break;
      case "commercial-prox": content = <ProximiteSpace {...p} />; break;
      case "resp-secteur": content = <SecteurSpace {...p} />; break;
      case "resp-inter": content = <InterSpace {...p} />; break;
      case "resp-regional": content = <RegionalSpace {...p} />; break;
    }
  }

  const link = (i: Item) => {
    const Icon = i[3];
    return (
      <NavLink key={i[0]} to={`${base}/${i[0]}`} title={isAr ? i[2] : i[1]} className={({ isActive }) => `es-nav-i ${isActive ? "is-on" : ""}`}>
        <Icon size={17} /><span>{isAr ? i[2] : i[1]}</span>
      </NavLink>
    );
  };
  const switcher = (
    <div className="es-switch">
      <button type="button" className="es-switch-b" onClick={() => setSwitchOpen((v) => !v)} aria-expanded={switchOpen} title={isAr ? mandat.shortAr : mandat.shortFr}>
        <i className="es-switch-dot" style={{ background: mandat.accent }} /><span className="truncate">{t("Mes espaces", "فضاءاتي")} · {isAr ? mandat.shortAr : mandat.shortFr}</span><ChevronDown size={15} />
      </button>
      {switchOpen && (
        <ul className="es-switch-m" role="menu">
          {mine.map((m) => (
            <li key={m.id}><button type="button" role="menuitem" onClick={() => { setSwitchOpen(false); nav(`/espace/${m.id}`); }}>
              <i style={{ background: m.accent }} /><span className="min-w-0 flex-1"><b>{isAr ? m.shortAr : m.shortFr}</b><small>{scopeLabel(m.scope, isAr)}</small></span>{m.id === mandat.id && <Check size={15} />}
            </button></li>
          ))}
          <li className="es-switch-sep"><Link to="/mandats" onClick={() => setSwitchOpen(false)}>{t("Mes mandats et règles", "تفويضاتي وقواعدها")}</Link></li>
        </ul>
      )}
    </div>
  );
  const menu = (
    <>
      <p className="es-nav-t">{isAr ? mandat.ar : mandat.fr}</p>
      <nav className="es-nav">{items.map(link)}</nav>
      <p className="es-nav-t is-muted">{t("Ressources", "الموارد")}</p>
      <nav className="es-nav">{res.map(link)}</nav>
    </>
  );

  return (
    <div className="es-shell" style={{ ["--es-ac" as any]: mandat.accent }} dir={isAr ? "rtl" : "ltr"}>
      <aside className="es-side">
        {switcher}
        <div className="es-side-scroll">{menu}</div>
        <div className="es-side-foot">
          <div className="es-side-ctrl">
            <button type="button" onClick={toggleTheme} aria-label={theme === "dark" ? "Mode clair" : "Mode sombre"}>{theme === "dark" ? <Moon size={15} /> : <Sun size={15} />}</button>
            <LangSwitch />
            <Link to="/mandats" title={t("Mes mandats", "تفويضاتي")}><FileSignature size={15} /></Link>
          </div>
          <Link to="/" className="es-back" title={t("Retour à mon fil", "العودة إلى الصفحة الرئيسية")}><ArrowLeft size={15} className="es-flip" /> <span>{t("Retour à mon fil", "العودة إلى الصفحة الرئيسية")}</span></Link>
        </div>
      </aside>

      <div className="es-mtop">
        <Link to="/" className="es-icon-btn" aria-label={t("Retour à mon fil", "العودة إلى الصفحة الرئيسية")}><ArrowLeft size={18} className="es-flip" /></Link>
        {switcher}
        <button type="button" className="es-icon-btn" onClick={() => setMenuOpen(true)} aria-label={t("Menu de l'espace", "قائمة الفضاء")}><Menu size={18} /></button>
      </div>
      <CkSheet open={menuOpen} onClose={() => setMenuOpen(false)} title={t("Mon espace", "فضائي")} sub={isAr ? mandat.shortAr : mandat.shortFr}>
        <div className="es-sheet-nav" style={{ ["--es-ac" as any]: mandat.accent }}>{menu}
          <Link to="/" className="es-back"><ArrowLeft size={15} className="es-flip" /> {t("Retour à mon fil", "العودة إلى الصفحة الرئيسية")}</Link>
        </div>
      </CkSheet>

      <main className="es-main">
        <header className="es-head">
          <div className="min-w-0">
            <span className="es-pill">{t("Mon espace", "فضائي")} · {isAr ? mandat.shortAr : mandat.shortFr}</span>
            <h1>{heading}</h1>
            <p className="es-sub">{isResource ? t("Ressources de l'espace", "موارد الفضاء") : heading === (isAr ? mandat.spaceAr : mandat.spaceFr) ? (isAr ? mandat.spaceSubAr : mandat.spaceSubFr) : `${isAr ? mandat.spaceAr : mandat.spaceFr} · ${isAr ? mandat.spaceSubAr : mandat.spaceSubFr}`}</p>
            <p className="es-meta">{t("Périmètre attribué :", "النطاق المسند:")} <b>{scopeLabel(mandat.scope, isAr)}</b> <span>{t("Actualisé à", "حُدّث على")} {stamp}</span></p>
          </div>
          {act && !isResource && <button type="button" className="es-btn is-ac" onClick={() => setAction(true)}><Plus size={16} /> {t(act[0], act[1])}</button>}
        </header>
        <div className="es-mchips">{[...items, ...res].map((i) => { const Icon = i[3]; return <NavLink key={i[0]} to={`${base}/${i[0]}`} className={({ isActive }) => (isActive ? "is-on" : "")}><Icon size={15} />{isAr ? i[2] : i[1]}</NavLink>; })}</div>
        <div className="es-body" key={`${mandat.id}/${sec}/${sub ?? ""}`}>{content}</div>
      </main>
    </div>
  );
};

export default ScreenEspace;
