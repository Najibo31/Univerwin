import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Copy, Share2, Download, Lock, Trophy, Award, Wallet, QrCode, Send, ArrowRight } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { scopeZones, zonesOf, type Mandat } from "../../data/mandats";
import { useCkToast } from "../common/CkToast";
import { TerritoryMap } from "./TerritoryMap";
import { useT, Panel, Kpi, Kpis, Empty, Sel, Badge, PeriodBar, TourBar, CommissionsBlock, ZoneRanking, ProspectsConfies, DemoTag, Seg, Chips, da, dateFr, hm } from "./ui";
import { Tickets } from "./Ressources";

/* ---------- motif QR décoratif (démo) ---------- */
export const QrArt: React.FC<{ value: string; size?: number }> = ({ value, size = 168 }) => {
  const n = 25;
  const cells = useMemo(() => {
    let h = 2166136261;
    for (const c of value) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const out: boolean[] = [];
    for (let i = 0; i < n * n; i++) { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; out.push((h >>> 0) % 100 < 47); }
    return out;
  }, [value]);
  const finder = (x: number, y: number) => {
    const inF = (fx: number, fy: number) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7;
    for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) if (inF(fx, fy)) { const dx = x - fx, dy = y - fy; return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4) ? 1 : 0; }
    for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) if (x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7) return 0;
    return -1;
  };
  return (
    <svg width={size} height={size} viewBox={`-2 -2 ${n + 4} ${n + 4}`} className="es-qr" role="img" aria-label="QR code">
      <rect x="-2" y="-2" width={n + 4} height={n + 4} fill="#fff" rx="2" />
      {cells.map((on, i) => { const x = i % n, y = Math.floor(i / n); const f = finder(x, y); return (f === 1 || (f === -1 && on)) ? <rect key={i} x={x} y={y} width="1.02" height="1.02" fill="#0B0F19" /> : null; })}
    </svg>
  );
};

/* ---------- Point relais ---------- */
export const PointRelaisSpace: React.FC<{ mandat: Mandat; sec: string }> = ({ mandat, sec }) => {
  const { t } = useT();
  if (sec === "caisse") {
    return (
      <>
        <PeriodBar value="30" onChange={() => {}} />
        <Panel title={t("Ma caisse", "صندوقي")} sub={t("Exemple fictif : les vraies données arrivent avec la phase argent.", "مثال وهمي: البيانات الحقيقية تأتي مع مرحلة المال.")} tag={<DemoTag />}>
          <Kpis cols={5}>
            <Kpi label={t("Encaissé aujourd'hui", "المحصَّل اليوم")} value="12 400 DA" />
            <Kpi label={t("Reversé aujourd'hui", "المدفوع اليوم")} value="9 800 DA" />
            <Kpi label={t("Fonds de caisse", "رصيد الصندوق")} value="5 000 DA" />
            <Kpi label={t("Écarts", "الفوارق")} value="0 DA" />
            <Kpi label={t("Colis remis", "الطرود المسلّمة")} value="7" />
          </Kpis>
        </Panel>
        <Panel title={t("Clôture du jour", "إغلاق اليوم")}>
          <p className="es-muted">{t("La caisse se clôture chaque soir ; un écart doit être justifié sous 24 h.", "يُغلق الصندوق كل مساء؛ أي فارق يُبرَّر خلال 24 ساعة.")}</p>
          <button type="button" className="es-btn is-mint">{t("Clôturer la caisse", "إغلاق الصندوق")}</button>
        </Panel>
      </>
    );
  }
  if (sec === "commissions") return <CommissionsBlock />;
  return (
    <Panel title={t("Carte de mon territoire", "خريطة إقليمي")} sub={t("Mon point relais, les commerces autour et leur statut.", "نقطتي، المحلات المحيطة وحالتها.")}>
      <TerritoryMap mandat={mandat} />
    </Panel>
  );
};

/* ---------- Ambassadeur terrain ---------- */
export const AmbassadeurSpace: React.FC<{ mandat: Mandat; sec: string; base: string; action: boolean; setAction: (v: boolean) => void }> = ({ mandat, sec, base, action, setAction }) => {
  const { t, isAr } = useT();
  const { user } = useApp();
  const toast = useCkToast();
  const [period, setPeriod] = useState("30");
  const [step, setStep] = useState("all");
  const [msgLang, setMsgLang] = useState<"fr" | "ar">(isAr ? "ar" : "fr");
  const [msgs, setMsgs] = useState<Record<"fr" | "ar", string>>({
    fr: "Bonjour {firstName}, votre compte UniverWin vous attend. Découvrez les offres près de chez vous dans l’application.",
    ar: "مرحباً {firstName}، حسابك في UniverWin في انتظارك. اكتشف العروض القريبة منك في التطبيق.",
  });
  const zones = scopeZones(mandat.scope);
  const code = "KTDZ9R9";
  const link = `https://chakayen.dz/r/${code}`;
  const copy = () => { navigator.clipboard?.writeText(link); toast.show(t("Lien copié", "تم نسخ الرابط")); };
  const share = () => ((navigator as any).share ? (navigator as any).share({ title: "chakayen?", text: t("Rejoins-moi sur chakayen?", "انضم إليّ في شاكاين؟"), url: link }).catch(() => {}) : copy());
  const firstName = user.name.split(" ")[0];
  const nav = useNavigate();
  useEffect(() => { if (action) { setAction(false); nav(`${base}/lien`); } }, [action]);
  const HEALTH: Record<string, [number | null, string, string]> = {};
  zones.forEach((z, i) => { HEALTH[z.id] = i % 3 === 2 ? [null, "Trop peu de données", "بيانات قليلة"] : [21, "À soutenir", "يحتاج دعماً"]; });

  let body: React.ReactNode = null;
  if (sec === "vue") {
    body = (
      <>
        <PeriodBar value={period} onChange={setPeriod} />
        <Kpis>
          <Kpi label={t("Filleuls inscrits", "المُحالون المسجّلون")} value={0} hint={t("Sur la période", "خلال الفترة")} />
          <Kpi label={t("Premier achat", "أول شراء")} value={0} hint={t("Filleuls actifs", "مُحالون نشطون")} />
          <Kpi label={t("Commissions acquises", "العمولات المكتسبة")} value="0 DA" />
          <Kpi label={t("À relancer", "للتذكير")} value={0} />
        </Kpis>
        <Panel title={t("Carte de mon périmètre", "خريطة نطاقي")}><TerritoryMap mandat={mandat} height={460} /></Panel>
        <div className="es-grid-2">
          <Panel title={t("À suivre", "للمتابعة")} action={<Link to={`${base}/filleuls`} className="es-link">{t("Voir tout", "عرض الكل")} <ArrowRight size={13} className="es-flip" /></Link>}>
            <p className="es-muted">{t("Aucune donnée pour le moment.", "لا بيانات حالياً.")}</p>
            <div className="es-next">
              <p className="es-eyebrow">{t("PROCHAINE ACTION", "الإجراء التالي")}</p>
              <b>{t("Partager mon lien", "مشاركة رابطي")}</b>
              <small>{t("Accès limité à votre périmètre", "وصول محدود بنطاقك")}</small>
              <button type="button" className="es-btn is-mint is-sm" onClick={share}><Share2 size={14} /> {t("Partager", "مشاركة")}</button>
            </div>
          </Panel>
          <Panel title={t("Objectifs du mois", "أهداف الشهر")}>
            {[[t("Filleuls inscrits", "مُحالون مسجّلون"), 0, 10], [t("Premiers achats", "أول مشتريات"), 0, 5], [t("Visites terrain", "زيارات ميدانية"), 0, 20]].map(([l, v, m]) => (
              <div key={l as string} className="es-goal"><div className="es-row-between"><span>{l}</span><small>{v}/{m}</small></div><div className="es-bar"><span style={{ width: `${((v as number) / (m as number)) * 100}%` }} /></div></div>
            ))}
          </Panel>
        </div>
        <Panel title={t("Mes quartiers : santé et score", "أحيائي: الصحة والنقطة")} sub={`${t("Scores du", "نقاط يوم")} ${dateFr(Date.now() - 86400000, isAr)}`} action={<Link to={`${base}/score`} className="es-link">{t("Comment le score est calculé", "كيف تُحسب النقطة")}</Link>}>
          <ul className="es-list">{zones.map((z) => { const h = HEALTH[z.id]; return <li key={z.id}><b>{isAr ? z.ar : z.fr}</b><span className="es-list-a">{h[0] !== null && <span className="es-score">{h[0]}</span>}<Badge tone={h[0] === null ? "muted" : "warn"}>{t(h[1], h[2])}</Badge></span></li>; })}</ul>
        </Panel>
        <div className="es-grid-2">
          <Panel title={t("Classement · filleuls inscrits", "الترتيب · المُحالون")} action={<Link to={`${base}/progression`} className="es-link">{t("Voir ma progression", "عرض تقدّمي")}</Link>}>
            <p className="es-big"><Trophy size={22} /> N°1 <small>{t("sur 2", "من 2")}</small></p>
          </Panel>
        </div>
        <Panel title={t("Mes gains", "أرباحي")} action={<Link to={`${base}/commissions`} className="es-link">{t("Voir tout", "عرض الكل")} <ArrowRight size={13} className="es-flip" /></Link>}>
          <Kpis cols={5}>{[["Potentiel", "محتمل"], ["En attente", "قيد الانتظار"], ["Disponible", "متاح"], ["Payé", "مدفوع"], ["Annulé", "ملغى"]].map(([f, a]) => <Kpi key={f} label={t(f, a)} value="0 DA" />)}</Kpis>
          <p className="es-note">{t("Estimation, non garantie et non retirable.", "تقدير غير مضمون وغير قابل للسحب.")}</p>
          <p className="es-note">{t("Aucun revenu garanti, tous soumis aux CGU en vigueur.", "لا دخل مضمون، الكل خاضع للشروط العامة السارية.")}</p>
        </Panel>
      </>
    );
  }
  if (sec === "filleuls") {
    body = (
      <Panel title={t("Mes filleuls", "مُحالوني")} sub={t("Les personnes inscrites avec votre lien ou votre QR code.", "الأشخاص المسجّلون عبر رابطك أو رمزك.")}>
        <Sel label={t("Étape", "المرحلة")} value={step} onChange={setStep} options={[["all", t("Toutes", "الكل")], ["0", t("Aucune consommation", "بلا استهلاك")], ["1", t("1re consommation", "الاستهلاك الأول")], ["2", t("2e consommation", "الاستهلاك الثاني")], ["3", t("3e et plus", "الثالث فأكثر")]]} />
        <Empty>{t("Aucun filleul pour l'instant. Partagez votre lien pour commencer.", "لا مُحال حالياً. شارك رابطك للبدء.")}</Empty>
      </Panel>
    );
  }
  if (sec === "progression") {
    const BADGES: [string, string][] = [["Premier filleul", "أول مُحال"], ["10 filleuls", "10 مُحالين"], ["50 filleuls", "50 مُحالاً"], ["Premier achat", "أول شراء"], ["10 premiers achats", "10 مشتريات أولى"], ["Objectif du quartier atteint", "تحقيق هدف الحي"]];
    const sunday = new Date(); sunday.setDate(sunday.getDate() + ((7 - sunday.getDay()) % 7));
    body = (
      <>
        <PeriodBar value={period} onChange={setPeriod} />
        <Panel title={t("Classement · XP", "الترتيب · الخبرة")} sub={t("Par XP gagnés sur la période · seul votre rang est affiché", "حسب نقاط الخبرة المكتسبة خلال الفترة · يظهر ترتيبك فقط")}>
          <div className="es-grid2">
            <Kpi label={t("Dans mon secteur", "في قطاعي")} value={t("N° 1 sur 1", "الأول من 1")} />
            <Kpi label={t("Dans ma région", "في جهتي")} value={t("N° 1 sur 2", "الأول من 2")} />
          </div>
        </Panel>
        <Panel title={t("XP et niveau", "الخبرة والمستوى")} sub={t("10 XP par filleul inscrit, 30 par premier achat, 5 par visite faite, 2 par relance envoyée (10 XP par jour au plus).", "10 نقاط لكل مُحال مسجّل، 30 لكل أول شراء، 5 لكل زيارة، 2 لكل تذكير مرسل (10 نقاط يومياً كحد أقصى).")}>
          <div className="es-row-between"><p className="es-big">{t("Niveau 1", "المستوى 1")}</p><span className="es-muted">{t("0 XP au total · +0 XP sur la période", "0 نقطة إجمالاً · +0 خلال الفترة")}</span></div>
          <div className="es-bar"><span style={{ width: "0%" }} /></div>
          <p className="es-note">{t("Encore 100 XP avant le niveau 2", "تبقى 100 نقطة قبل المستوى 2")}</p>
        </Panel>
        <Panel title={t("Défis de la semaine", "تحديات الأسبوع")} sub={`${t("Jusqu'au", "حتى")} ${sunday.toLocaleDateString(isAr ? "ar-DZ" : "fr-FR", { weekday: "long", day: "numeric", month: "long" })}`}>
          {[["Filleuls inscrits", "مُحالون مسجّلون", 3], ["Premiers achats", "أول مشتريات", 1], ["Relances envoyées", "تذكيرات مرسلة", 5], ["Visites faites", "زيارات منجزة", 2]].map(([f, a, m]) => (
            <div key={f as string} className="es-goal"><div className="es-row-between"><b>{t(f as string, a as string)}</b><small>0 / {m}</small></div><div className="es-bar"><span style={{ width: "0%" }} /></div></div>
          ))}
        </Panel>
        <Panel title={t("Mes badges", "شاراتي")}>
          <div className="es-badges">{BADGES.map(([f, a]) => <div key={f} className="es-bdg"><Lock size={16} /><Award size={22} /><span>{t(f, a)}</span></div>)}</div>
        </Panel>
      </>
    );
  }
  if (sec === "lien") {
    const dl = (kind: "a5" | "carte") => {
      const w = kind === "a5" ? 420 : 340, h = kind === "a5" ? 595 : 200;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#0B0F19"/><text x="24" y="48" fill="#fff" font-family="sans-serif" font-size="26" font-weight="700">chakayen?</text><text x="24" y="${kind === "a5" ? 90 : 80}" fill="#9FB3C8" font-family="sans-serif" font-size="15">${user.name} · ${t("Ambassadeur terrain", "سفير ميداني")}</text><text x="24" y="${h - 40}" fill="#5EEAD4" font-family="monospace" font-size="18">${link}</text><text x="24" y="${h - 16}" fill="#fff" font-family="monospace" font-size="14">Code ${code}</text></svg>`;
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })); a.download = kind === "a5" ? "affiche-A5.svg" : "carte-de-visite.svg"; a.click();
    };
    body = (
      <div className="es-grid-2">
        <Panel title={t("Mon lien & QR", "رابطي ورمزي")} sub={t("Chaque inscription avec ce lien vous est attribuée.", "كل تسجيل عبر هذا الرابط يُنسب إليك.")}>
          <div className="es-qrbox"><QrArt value={link} /><div className="es-stack"><p className="es-note">{t("Code", "الرمز")}</p><p className="es-code">{code}</p><p className="es-note es-break">{link}</p></div></div>
          <div className="es-row">
            <button type="button" className="es-btn is-ghost is-sm" onClick={copy}><Copy size={14} /> {t("Copier", "نسخ")}</button>
            <button type="button" className="es-btn is-mint is-sm" onClick={share}><Share2 size={14} /> {t("Partager", "مشاركة")}</button>
          </div>
          <div className="es-row">
            <button type="button" className="es-btn is-ghost is-sm" onClick={() => dl("a5")}><Download size={14} /> {t("Télécharger l'affiche A5", "تنزيل ملصق A5")}</button>
            <button type="button" className="es-btn is-ghost is-sm" onClick={() => dl("carte")}><Download size={14} /> {t("Télécharger la carte de visite", "تنزيل بطاقة الزيارة")}</button>
          </div>
        </Panel>
        <Panel title={t("Inscriptions par support", "التسجيلات حسب الوسيلة")}>
          <ul className="es-list">{[["Lien", "الرابط"], ["QR code", "رمز QR"], ["Affiche A5", "ملصق A5"], ["Carte de visite", "بطاقة الزيارة"]].map(([f, a]) => <li key={f}><b>{t(f, a)}</b><span className="es-score">0</span></li>)}</ul>
        </Panel>
      </div>
    );
  }
  if (sec === "commissions") body = <CommissionsBlock />;
  if (sec === "portefeuille") {
    body = (
      <Panel title={t("Mon portefeuille", "محفظتي")}>
        <p className="es-big"><Wallet size={22} /> 0 DA</p>
        <Empty>{t("Votre portefeuille ambassadeur est vide. Les commissions disponibles apparaîtront ici.", "محفظة السفير فارغة. ستظهر هنا العمولات المتاحة.")}</Empty>
        <Link to="/portefeuille" className="es-btn is-ghost is-sm">{t("Ouvrir mon portefeuille principal", "فتح محفظتي الرئيسية")}</Link>
      </Panel>
    );
  }
  if (sec === "rappels") {
    body = (
      <>
        <p className="es-muted">{t("Vos filleuls qui n'ont pas encore fait leur premier achat. Relancez-les avec le message validé, modifiable.", "مُحالوك الذين لم يقوموا بأول شراء بعد. ذكّرهم بالرسالة المعتمدة القابلة للتعديل.")}</p>
        <Panel>
          <p className="es-field-l">{t("Langue du message", "لغة الرسالة")}</p>
          <Chips items={[["fr", "Français"], ["ar", "Arabe · العربية"]]} value={msgLang} onChange={setMsgLang} />
          <p className="es-field-l">{t("Message", "الرسالة")}</p>
          <textarea className="es-input" rows={3} maxLength={320} dir={msgLang === "ar" ? "rtl" : "ltr"} value={msgs[msgLang]} onChange={(e) => setMsgs({ ...msgs, [msgLang]: e.target.value })} />
          <p className="es-note">{t("{firstName} est remplacé par le prénom du filleul à l’envoi. Pas de promesse de gain, de montant ni de lien autre que univerwin.com.", "يُستبدل {firstName} باسم المُحال عند الإرسال. لا وعد بالربح ولا مبلغ ولا رابط غير univerwin.com.")} ({msgs[msgLang].length}/320)</p>
        </Panel>
        <div className="es-dash">{t("Aucun filleul à relancer pour le moment.", "لا مُحال للتذكير حالياً.")}</div>
        <p className="es-note">{t("Mis à jour à", "حُدّث على")} {hm()}</p>
      </>
    );
  }
  if (sec === "zone") body = <Panel title={t("Ma zone", "منطقتي")} sub={t("Les lieux et filleuls à voir en priorité.", "الأماكن والمُحالون ذوو الأولوية.")}><ZoneRanking zoneIds={zones.map((z) => z.id)} /></Panel>;
  if (sec === "retraits") {
    const H: [number, string, string, "warn" | "ok" | "bad"][] = [[1500, "En attente", "قيد الانتظار", "warn"], [2000, "Payé", "مدفوع", "ok"], [500, "Refusé", "مرفوض", "bad"]];
    body = (
      <div className="es-grid-2">
        <Panel title={t("Code et QR de retrait", "رمز السحب")} tag={<DemoTag />} sub={t("Présentez ce code dans un point relais pour retirer vos gains.", "قدّم هذا الرمز في نقطة ارتكاز لسحب أرباحك.")}>
          <div className="es-qrbox"><QrArt value={"retrait-" + code} size={132} /><div><p className="es-code">R-{code.slice(0, 4)}</p><p className="es-note">{t("Valable 15 minutes", "صالح 15 دقيقة")}</p></div></div>
          <button type="button" className="es-btn is-mint is-sm" onClick={() => toast.show(t("Demande de retrait créée (démo)", "أنشئ طلب سحب (تجريبي)"))}><QrCode size={14} /> {t("Demander un nouveau retrait", "طلب سحب جديد")}</button>
        </Panel>
        <Panel title={t("Historique des retraits", "سجل السحوبات")} tag={<DemoTag />}>
          <ul className="es-list">{H.map(([n, f, a, tone], i) => <li key={i}><div><b>{da(n)}</b><small>{dateFr(Date.now() - (i + 1) * 6 * 86400000, isAr)}</small></div><Badge tone={tone}>{t(f, a)}</Badge></li>)}</ul>
        </Panel>
      </div>
    );
  }
  if (sec === "confies") body = <ProspectsConfies />;
  if (sec === "tickets") body = <Tickets base={base} />;

  return (
    <>
      {sec !== "tickets" && <TourBar />}
      {body}
      {toast.node}
    </>
  );
};

export const sectorZones = zonesOf;
export { Send };
