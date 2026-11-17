import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  Wallet, History, Receipt, Download, Crown, Store, ShieldCheck, Coins, ArrowDownLeft, ArrowUpRight,
  Plus, FileDown, ChevronRight, Repeat, ArrowDownToLine,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { Emo } from "../common/Emo";
import { CkModal } from "../common/CkModal";
import { useCkToast } from "../common/CkToast";
import {
  useDemo, setDemo, addTx, fmtDA, pointsToDA, POINT_RATE_DA, MIN_CONVERSION_PTS, MONTHLY_CAP_DA,
  RECHARGE_MIN, RECHARGE_MAX, WITHDRAW_MIN, type TxKind,
} from "../../lib/demoStore";

/**
 * Portefeuille : solde (relief 3D, plafond de retrait du mois), cagnotte de points avec
 * conversion au curseur, gains de la semaine, recharger / retirer avec leurs règles,
 * historique filtrable, factures et sécurité.
 */
type Tab = "wallet" | "historique" | "factures";

const TRANSACTIONS: { id: string; label: string; labelAr: string; detail: string; amount: number; kind: TxKind }[] = [
  { id: "tx-1", label: "Commission bon Sandwicherie El Forno", labelAr: "عمولة بون مطعم الفرنو", detail: "Aujourd'hui · 14:20 · 3 scans", amount: 360, kind: "gain" },
  { id: "tx-2", label: "9ahwa Tal3a reçue de Karim B.", labelAr: "قهوة من كريم ب.", detail: "Hier · 18:45", amount: 100, kind: "gain" },
  { id: "tx-7", label: "Achat Marketplace — Huile d'olive", labelAr: "شراء من السوق — زيت الزيتون", detail: "Hier · 11:40", amount: -1200, kind: "depense" },
  { id: "tx-3", label: "Conversion de points (Wilaya 16)", labelAr: "تحويل النقاط (ولاية 16)", detail: "01 Nov · 480 pts", amount: 720, kind: "conversion" },
  { id: "tx-4", label: "Retrait vers carte Edahabia", labelAr: "سحب نحو البطاقة الذهبية", detail: "28 Oct · validé", amount: -2000, kind: "retrait" },
  { id: "tx-5", label: "Abonnement Gasra Pro — Octobre", labelAr: "اشتراك برو — أكتوبر", detail: "01 Oct · 08:00", amount: -490, kind: "depense" },
  { id: "tx-6", label: "Commission bon Café des Frères", labelAr: "عمولة بون مقهى الإخوة", detail: "27 Sep · 17:30", amount: 240, kind: "gain" },
];
const TX_FILTERS: { id: "tout" | TxKind; fr: string; ar: string }[] = [
  { id: "tout", fr: "Tout", ar: "الكل" },
  { id: "gain", fr: "Gains", ar: "الأرباح" },
  { id: "depense", fr: "Dépenses", ar: "المصروفات" },
  { id: "retrait", fr: "Retraits", ar: "السحوبات" },
  { id: "conversion", fr: "Conversions", ar: "التحويلات" },
];
const WEEK = [
  { d: "Lun", ar: "إث", da: 180 }, { d: "Mar", ar: "ثل", da: 420 }, { d: "Mer", ar: "أر", da: 260 },
  { d: "Jeu", ar: "خم", da: 610 }, { d: "Ven", ar: "جم", da: 340 }, { d: "Sam", ar: "سب", da: 880 }, { d: "Dim", ar: "أح", da: 360 },
];
const INVOICES = [
  { id: "F-2026-011", label: "Abonnement Gasra Pro", date: "01 Nov 2026", amountDA: 490, status: "Payée" },
  { id: "F-2026-010", label: "Abonnement Gasra Pro", date: "01 Oct 2026", amountDA: 490, status: "Payée" },
  { id: "F-2026-009", label: "Boost annonce Marketplace (7 jours)", date: "14 Sep 2026", amountDA: 300, status: "Payée" },
];
const METHODS = [
  { id: "cib", name: "Carte CIB", sub: "Cartes bancaires algériennes via SATIM", emoji: "💳" },
  { id: "edahabia", name: "Carte Edahabia", sub: "Algérie Poste — la plus utilisée", emoji: "🟡" },
  { id: "baridimob", name: "BaridiMob", sub: "Paiement mobile Algérie Poste", emoji: "📱" },
  { id: "mobile", name: "Paiement mobile", sub: "Flexy et opérateurs mobiles", emoji: "📲" },
  { id: "agence", name: "Agence partenaire", sub: "Paiement dans une agence locale", emoji: "🏢" },
  { id: "cash", name: "Espèces", sub: "Cash validé en agence partenaire", emoji: "💵" },
];
const SECURITY = [
  "Chiffrement SSL/TLS sur toutes les transactions",
  "Jetons sécurisés — aucune donnée de carte stockée",
  "Paiements Marketplace protégés par séquestre",
  `Plafond de retrait : ${MONTHLY_CAP_DA.toLocaleString("fr-FR")} DA par mois`,
  "Détection automatique des fraudes",
];

export const ScreenWallet: React.FC = () => {
  const { language, user, updateUser } = useApp();
  const isAr = language === "ar";
  const L = (fr: string, ar: string) => (isAr ? ar : fr);
  const toast = useCkToast();
  const [tab, setTab] = useState<Tab>("wallet");
  const [filter, setFilter] = useState<"tout" | TxKind>("tout");
  const [convertOpen, setConvertOpen] = useState(false);
  const [money, setMoney] = useState<"retrait" | "recharge" | null>(null);
  const withdrawn = useDemo((s) => s.withdrawnThisMonth);
  const extra = useDemo((s) => s.extraTx);
  const balance = user.walletBalanceDA;
  const points = user.points ?? 0;
  const allTx = useMemo(() => (user.isNew ? extra : [...extra, ...TRANSACTIONS]), [extra, user.isNew]);
  const txs = allTx.filter((t) => filter === "tout" || t.kind === filter);
  const weekTotal = WEEK.reduce((a, b) => a + b.da, 0);
  const weekMax = Math.max(...WEEK.map((w) => w.da));

  /* ---- conversion ---- */
  const maxPts = Math.max(MIN_CONVERSION_PTS, Math.floor(points / 10) * 10);
  const [pts, setPts] = useState(Math.min(500, maxPts));
  const ptsVal = Math.min(Math.max(pts, MIN_CONVERSION_PTS), maxPts);
  const doConvert = () => {
    if (points < MIN_CONVERSION_PTS || ptsVal > points) return;
    const da = pointsToDA(ptsVal);
    updateUser({ points: points - ptsVal, walletBalanceDA: balance + da });
    addTx({ label: "Conversion de points", labelAr: "تحويل النقاط", detail: `À l'instant · ${ptsVal} pts`, amount: da, kind: "conversion" });
    setConvertOpen(false);
    toast.show(L(`${fmtDA(da)} ajoutés à ton portefeuille`, `تمت إضافة ${fmtDA(da)} إلى محفظتك`));
  };

  /* ---- recharger / retirer ---- */
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("BaridiMob");
  const [err, setErr] = useState("");
  const isW = money === "retrait";
  const submitMoney = () => {
    const n = Number(amount);
    if (!n) return;
    if (isW) {
      if (n < WITHDRAW_MIN) return setErr(L("Le retrait minimum est de 500 DA.", "الحد الأدنى للسحب هو 500 DA."));
      if (n > balance) return setErr(L("Solde insuffisant pour ce retrait.", "الرصيد غير كافٍ لهذا السحب."));
      if (withdrawn + n > MONTHLY_CAP_DA) return setErr(L(`Plafond mensuel de ${fmtDA(MONTHLY_CAP_DA)} atteint.`, `تم بلوغ سقف السحب الشهري ${fmtDA(MONTHLY_CAP_DA)}.`));
      updateUser({ walletBalanceDA: balance - n });
      setDemo((s) => ({ withdrawnThisMonth: s.withdrawnThisMonth + n }));
      addTx({ label: `Retrait vers ${method}`, labelAr: `سحب إلى ${method}`, detail: "À l'instant · en cours", amount: -n, kind: "retrait" });
      toast.show(L(`Retrait de ${fmtDA(n)} lancé · arrivée sous 24 h`, `تم بدء سحب ${fmtDA(n)} · يصل خلال 24 ساعة`));
    } else {
      if (n < RECHARGE_MIN) return setErr(L("La recharge minimum est de 100 DA.", "الحد الأدنى للشحن هو 100 DA."));
      if (n > RECHARGE_MAX) return setErr(L("Maximum 50 000 DA par recharge.", "الحد الأقصى 50 000 DA لكل عملية شحن."));
      updateUser({ walletBalanceDA: balance + n });
      addTx({ label: `Recharge via ${method}`, labelAr: `شحن عبر ${method}`, detail: "À l'instant", amount: n, kind: "gain" });
      toast.show(L(`${fmtDA(n)} rechargés via ${method}`, `تم شحن ${fmtDA(n)} عبر ${method}`));
    }
    setAmount(""); setErr(""); setMoney(null);
  };

  const TxRow = ({ t }: { t: (typeof allTx)[number] }) => {
    const plus = t.amount > 0;
    const Icon = t.kind === "conversion" ? Repeat : t.kind === "retrait" ? ArrowDownToLine : plus ? ArrowDownLeft : ArrowUpRight;
    return (
      <li className="wl-tx">
        <span className={`wl-txi ${plus ? "is-in" : "is-out"}`}><Icon size={17} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-gasra-text truncate">{isAr ? t.labelAr : t.label}</span>
          <span className="block text-[11.5px] text-gasra-text-muted truncate">{t.detail}</span>
        </span>
        <span className={`wl-txa ${plus ? "is-in" : ""}`}>{plus ? "+" : "−"}{fmtDA(t.amount)}</span>
      </li>
    );
  };

  const tabs: { id: Tab; fr: string; ar: string; icon: React.ComponentType<{ size?: number }> }[] = [
    { id: "wallet", fr: "Wallet", ar: "المحفظة", icon: Wallet },
    { id: "historique", fr: "Historique", ar: "السجل", icon: History },
    { id: "factures", fr: "Factures", ar: "الفواتير", icon: Receipt },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto ck-page-pad space-y-5">
      <div className="space-y-3">
        <h1 className="text-2xl sm:text-3xl font-black text-gasra-text tracking-tight">{L("Portefeuille", "محفظتي")}</h1>
        <div className="ck-chips" role="tablist">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.id} role="tab" aria-pressed={tab === t.id} onClick={() => setTab(t.id)} className="ck-chip flex items-center gap-1.5">
                <Icon size={14} /> {L(t.fr, t.ar)}
              </button>
            );
          })}
        </div>
      </div>

      {tab === "wallet" && (
        <>
          {/* Solde */}
          <div className="wallet-hero wl-card relative overflow-hidden rounded-[28px] p-5 sm:p-6">
            <span className="wl-crescent" aria-hidden="true" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="wl-eyebrow">{L("Portefeuille chakayen?", "محفظة شاكاين؟")}</p>
                <p className="wl-eyebrow-ar" lang="ar">المحفظة المواطنة</p>
              </div>
              <span className="uw-badge-ok">+{weekTotal.toLocaleString("fr-FR")} DA {L("cette semaine", "هذا الأسبوع")}</span>
            </div>
            <div className="relative mt-5 flex items-end gap-2">
              <motion.span key={balance} initial={{ scale: 1.06 }} animate={{ scale: 1 }} className="wl-bal">{balance.toLocaleString("fr-FR")}</motion.span>
              <span className="pb-2 text-lg font-semibold opacity-80">DA</span>
            </div>
            <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2 text-xs opacity-80">
              <span className="flex items-center gap-1.5"><ShieldCheck size={14} /> {L("Connecté à Edahabia & BaridiMob", "متصل بـ Edahabia وBaridiMob")}</span>
              <span className="font-mono">{L("Retraits du mois", "سحوبات الشهر")} : {withdrawn.toLocaleString("fr-FR")} / {MONTHLY_CAP_DA.toLocaleString("fr-FR")} DA</span>
            </div>
            <span className="wl-cap"><i style={{ width: `${Math.min(100, (withdrawn / MONTHLY_CAP_DA) * 100)}%` }} /></span>
            <div className="relative mt-5 grid grid-cols-3 gap-2">
              <button onClick={() => { setMoney("recharge"); setErr(""); }} className="wl-btn is-main"><Plus size={16} /> {L("Recharger", "شحن")}</button>
              <button onClick={() => { setMoney("retrait"); setErr(""); }} className="wl-btn"><ArrowDownToLine size={16} /> {L("Retirer", "سحب")}</button>
              <button onClick={() => setTab("historique")} className="wl-btn"><History size={16} /> {L("Historique", "السجل")}</button>
            </div>
          </div>

          {/* Cagnotte + gains de la semaine */}
          <div className="grid gap-4 sm:grid-cols-[1.05fr_1fr]">
            <section className="ck-panel flex flex-col">
              <div className="flex items-center gap-3">
                <span className="wl-ico"><Coins size={20} /></span>
                <div>
                  <p className="font-semibold text-gasra-text">{L("Cagnotte de points", "رصيد النقاط")}</p>
                  <p className="text-xs text-gasra-text-muted">{L(`Wilaya ${user.originWilayaCode} · 1 pt = ${String(POINT_RATE_DA).replace(".", ",")} DA`, `ولاية ${user.originWilayaCode} · نقطة = ${POINT_RATE_DA} DA`)}</p>
                </div>
              </div>
              <p className="mt-4 text-3xl font-bold font-mono text-gasra-text">{points.toLocaleString("fr-FR")} <span className="text-base font-medium text-gasra-text-muted">pts</span></p>
              <p className="text-sm text-gasra-text-muted">{L("soit ", "أي ")}<b className="ck-grad-win font-mono">{fmtDA(pointsToDA(points))}</b>{L(" convertibles", " قابلة للتحويل")}</p>
              <button onClick={() => setConvertOpen(true)} className="ck-btn is-warm mt-4 self-start"><Repeat size={16} /> {L("Convertir en DA", "تحويل إلى DA")}</button>
            </section>
            <section className="ck-panel">
              <div className="ck-panel-h">
                <h2>{L("Gains de la semaine", "أرباح الأسبوع")}</h2>
                <b className="ck-grad-win font-mono text-sm">{fmtDA(weekTotal)}</b>
              </div>
              <div className="wl-chart" role="img" aria-label={L("Gains par jour cette semaine", "الأرباح اليومية هذا الأسبوع")}>
                {WEEK.map((w, i) => (
                  <div key={w.d} className="wl-col" title={`${w.da} DA`}>
                    <span className="wl-bar" style={{ height: `${Math.round((w.da / weekMax) * 100)}%`, animationDelay: `${i * 60}ms` }}><em>{w.da}</em></span>
                    <small>{L(w.d, w.ar)}</small>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Accès rapides */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {[
              { label: L("Abonnement", "الاشتراك"), icon: Crown, to: "/abonnements" },
              { label: "Marketplace", icon: Store, to: "/marketplace" },
              { label: L("Commandes", "طلباتي"), icon: Receipt, to: "/commandes" },
              { label: L("Factures", "الفواتير"), icon: FileDown, onClick: () => setTab("factures") },
            ].map((a) => {
              const Icon = a.icon;
              const inner = (<><Icon size={20} /><span className="text-[11px] font-semibold text-gasra-text-secondary">{a.label}</span></>);
              const cls = "wallet-quick ck-panel !p-0 flex flex-col items-center justify-center gap-1.5 py-4 rounded-2xl";
              return a.to ? <Link key={a.label} to={a.to} className={cls} style={{ padding: "16px 0" }}>{inner}</Link> : <button key={a.label} onClick={a.onClick} className={cls} style={{ padding: "16px 0" }}>{inner}</button>;
            })}
          </div>

          {/* Moyens de paiement */}
          <section className="ck-panel">
            <div className="ck-panel-h"><h2>{L("Moyens de paiement acceptés", "وسائل الدفع المقبولة")}</h2></div>
            <div className="ck-grid">
              {METHODS.map((m) => (
                <div key={m.id} className="wl-method">
                  <span className="wl-ico"><Emo e={m.emoji} /></span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-gasra-text">{m.name}</span>
                    <span className="block text-[11px] text-gasra-text-muted">{m.sub}</span>
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Transactions récentes */}
          <section className="ck-panel">
            <div className="ck-panel-h">
              <h2>{L("Transactions récentes", "آخر العمليات")}</h2>
              <button onClick={() => setTab("historique")} className="flex items-center gap-0.5 text-sm font-semibold text-gasra-accent">{L("Tout voir", "عرض الكل")} <ChevronRight size={15} /></button>
            </div>
            {allTx.length ? <ul>{allTx.slice(0, 4).map((t) => <TxRow key={t.id} t={t} />)}</ul> : <div className="ck-empty"><span className="ck-emo-big"><History size={24} /></span><b>{L("Aucune transaction", "لا توجد عمليات")}</b>{L("Tes gains et retraits apparaîtront ici.", "ستظهر أرباحك وسحوباتك هنا.")}</div>}
          </section>

          {/* Sécurité */}
          <section className="ck-panel">
            <div className="ck-panel-h"><h2 className="flex items-center gap-2"><ShieldCheck size={18} /> {L("Sécurité des paiements", "أمان المدفوعات")}</h2></div>
            <ul className="space-y-2">
              {SECURITY.map((s) => (
                <li key={s} className="flex items-center gap-2.5 text-sm text-gasra-text-secondary"><span className="w-1.5 h-1.5 rounded-full bg-gasra-accent shrink-0" /> {s}</li>
              ))}
            </ul>
          </section>
        </>
      )}

      {tab === "historique" && (
        <section className="ck-panel">
          <div className="ck-chips mb-3">
            {TX_FILTERS.map((f) => (
              <button key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className="ck-chip">{L(f.fr, f.ar)}</button>
            ))}
          </div>
          {txs.length ? <ul>{txs.map((t) => <TxRow key={t.id} t={t} />)}</ul> : <div className="ck-empty"><span className="ck-emo-big"><History size={24} /></span><b>{L("Rien dans cette catégorie", "لا شيء في هذه الفئة")}</b>{L("Essaie un autre filtre.", "جرّب فئة أخرى.")}</div>}
          <p className="ck-soft mt-3 flex items-center gap-2 text-xs text-gasra-text-muted"><ShieldCheck size={15} /> {L(`Paiements chiffrés · plafond de retrait ${fmtDA(MONTHLY_CAP_DA)} / mois.`, `مدفوعات مشفّرة · سقف السحب ${fmtDA(MONTHLY_CAP_DA)} / شهر.`)}</p>
        </section>
      )}

      {tab === "factures" && (
        <>
          <section className="ck-panel flex items-center gap-3">
            <span className="wl-ico"><Crown size={20} /></span>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-sm text-gasra-text">{user.plan === "influenceur" ? "Influenceur Certifié" : user.plan === "premium" ? "Premium" : "Gratuit"}</div>
              <div className="text-xs text-gasra-text-muted">{user.plan === "influenceur" ? "3 000 DA / mois · prochain prélèvement le 01 Déc" : user.plan === "premium" ? "800 DA / mois" : "Passe à Premium pour débloquer plus d'avantages"}</div>
            </div>
            <Link to="/abonnements" className="ck-btn is-ghost !min-h-[34px] !text-xs">{user.plan === "gratuit" ? "Changer" : "Gérer"}</Link>
          </section>
          <section className="ck-panel">
            <ul>
              {(user.isNew ? [] : INVOICES).map((f) => (
                <li key={f.id} className="wl-tx">
                  <span className="wl-txi"><Receipt size={17} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-gasra-text truncate">{f.label}</span>
                    <span className="block text-[11px] text-gasra-text-muted">{f.id} · {f.date} · {f.status}</span>
                  </span>
                  <span className="wl-txa">{fmtDA(f.amountDA)}</span>
                  <button onClick={() => toast.show(`Facture ${f.id} téléchargée (démo)`)} className="sm-x" aria-label="Télécharger"><FileDown size={16} /></button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {/* Conversion des points */}
      <CkModal open={convertOpen} onClose={() => setConvertOpen(false)} title={L("Convertir mes points en dinars", "تحويل نقاطي إلى دنانير")} sub={L(`Barème : 1 point = ${String(POINT_RATE_DA).replace(".", ",")} DA · minimum ${MIN_CONVERSION_PTS} points.`, `نقطة = ${POINT_RATE_DA} DA · الحد الأدنى ${MIN_CONVERSION_PTS} نقطة.`)}>
        {points >= MIN_CONVERSION_PTS ? (
          <>
            <div className="ck-soft flex items-center justify-between">
              <div><p className="text-xs text-gasra-text-muted">{L("Je convertis", "أحوّل")}</p><p className="text-2xl font-bold font-mono text-gasra-text">{ptsVal.toLocaleString("fr-FR")} pts</p></div>
              <Repeat size={18} className="text-gasra-text-muted" />
              <div className="text-end"><p className="text-xs text-gasra-text-muted">{L("Je reçois", "أستلم")}</p><p className="text-2xl font-bold font-mono ck-grad-win">{fmtDA(pointsToDA(ptsVal))}</p></div>
            </div>
            <input type="range" className="ck-range mt-4" min={MIN_CONVERSION_PTS} max={maxPts} step={10} value={ptsVal} onChange={(e) => setPts(Number(e.target.value))} aria-label={L("Points à convertir", "النقاط المراد تحويلها")} />
            <div className="flex justify-between text-xs text-gasra-text-muted font-mono"><span>{MIN_CONVERSION_PTS} pts</span><span>{L("Disponible", "المتاح")} : {points.toLocaleString("fr-FR")} pts</span></div>
            <button onClick={doConvert} className="ck-btn is-block mt-4">{L(`Convertir ${ptsVal.toLocaleString("fr-FR")} points`, `تحويل ${ptsVal} نقطة`)}</button>
          </>
        ) : (
          <p className="ck-soft text-sm text-gasra-text-muted">{L(`Il te faut au moins ${MIN_CONVERSION_PTS} points. Participe à une mission pour en gagner vite.`, `تحتاج ${MIN_CONVERSION_PTS} نقطة على الأقل. شارك في مهمة.`)}</p>
        )}
      </CkModal>

      {/* Recharger / retirer */}
      <CkModal
        open={money !== null}
        onClose={() => { setMoney(null); setErr(""); }}
        title={isW ? L("Retirer vers mon compte", "سحب إلى حسابي") : L("Recharger mon portefeuille", "شحن محفظتي")}
        sub={isW ? L(`Solde disponible : ${fmtDA(balance)} · minimum ${WITHDRAW_MIN} DA.`, `الرصيد المتاح: ${fmtDA(balance)} · الحد الأدنى ${WITHDRAW_MIN} DA.`) : L("Minimum 100 DA, maximum 50 000 DA par recharge.", "الحد الأدنى 100 DA والأقصى 50 000 DA.")}
      >
        <label className="ck-label" htmlFor="wl-amount">{L("Montant", "المبلغ")}</label>
        <div className="ck-field">
          <input id="wl-amount" inputMode="numeric" value={amount} placeholder="0" onChange={(e) => { setAmount(e.target.value.replace(/[^\d]/g, "")); setErr(""); }} className="!text-2xl !font-bold font-mono" />
          <span className="text-gasra-text-muted">DA</span>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-2">
          {(isW ? [1000, 2000, 5000] : [500, 1000, 2000]).map((q) => (
            <button key={q} type="button" onClick={() => { setAmount(String(q)); setErr(""); }} className="ck-chip !rounded-xl font-mono">{q.toLocaleString("fr-FR")}</button>
          ))}
        </div>
        <span className="ck-label">{isW ? L("Vers", "إلى") : L("Depuis", "من")}</span>
        <div className="grid grid-cols-3 gap-2">
          {["BaridiMob", "Edahabia", "CIB"].map((m) => (
            <button key={m} type="button" aria-pressed={method === m} onClick={() => setMethod(m)} className="ck-chip !rounded-xl">{m}</button>
          ))}
        </div>
        {err && <p className="ck-alert" role="alert">{err}</p>}
        <button onClick={submitMoney} disabled={!amount} className="ck-btn is-block mt-4">{isW ? L("Confirmer le retrait", "تأكيد السحب") : L("Recharger", "شحن")}</button>
      </CkModal>

      {toast.node}
    </div>
  );
};

export default ScreenWallet;
