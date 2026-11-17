import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Check, Star, AlertTriangle, ShieldCheck, ShoppingBag, Truck, Clock } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { CkModal } from "../common/CkModal";
import { useCkToast } from "../common/CkToast";
import { useDemo, setDemo, orderStage, orderState, ORDER_STEPS, DISPUTE_REASONS, fmtDA, type Order, type OrderState } from "../../lib/demoStore";

/**
 * Mes commandes (repris du projet UniverWin) : suivi de livraison en 4 étapes,
 * « Confirmer la réception » (le vendeur est alors payé), note du vendeur,
 * litige avec médiation sous 48 h. Démo accélérée : quelques secondes par étape.
 */
const FILTERS: { id: "tout" | OrderState; fr: string; ar: string }[] = [
  { id: "tout", fr: "Toutes", ar: "الكل" },
  { id: "en-cours", fr: "En cours", ar: "قيد التنفيذ" },
  { id: "a-confirmer", fr: "À confirmer", ar: "للتأكيد" },
  { id: "litige", fr: "Litiges", ar: "النزاعات" },
  { id: "terminee", fr: "Terminées", ar: "المكتملة" },
];

export const ScreenOrders: React.FC = () => {
  const { language, user, updateUser } = useApp();
  const isAr = language === "ar";
  const L = (fr: string, ar: string) => (isAr ? ar : fr);
  const orders = useDemo((s) => s.orders);
  const toast = useCkToast();
  const [now, setNow] = useState(Date.now());
  const [filter, setFilter] = useState<"tout" | OrderState>("tout");
  const [rateFor, setRateFor] = useState<Order | null>(null);
  const [stars, setStars] = useState(5);
  const [disputeFor, setDisputeFor] = useState<Order | null>(null);
  const [reason, setReason] = useState(DISPUTE_REASONS[0].id);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const list = orders.filter((o) => filter === "tout" || orderState(o, now) === filter);

  const confirm = () => {
    if (!rateFor) return;
    setDemo((s) => ({ orders: s.orders.map((o) => (o.id === rateFor.id ? { ...o, confirmedAt: Date.now(), rating: stars } : o)) }));
    updateUser({ points: (user.points ?? 0) + 5 });
    toast.show(L("Réception confirmée · vendeur payé · +5 points", "تم تأكيد الاستلام · +5 نقاط"));
    setRateFor(null);
  };
  const openDispute = () => {
    if (!disputeFor) return;
    if (text.trim().length < 10 || text.trim().length > 500) return setErr(L("Décris le problème en 10 à 500 caractères.", "صف المشكلة في 10 إلى 500 حرف."));
    setDemo((s) => ({ orders: s.orders.map((o) => (o.id === disputeFor.id ? { ...o, dispute: { reason, text: text.trim(), at: Date.now() } } : o)) }));
    toast.show(L("Litige ouvert · un médiateur te répond sous 48 h", "تم فتح النزاع · يرد الوسيط خلال 48 ساعة"));
    setDisputeFor(null); setText(""); setErr("");
  };

  return (
    <div className="w-full max-w-2xl mx-auto ck-page-pad space-y-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-gasra-text tracking-tight">{L("Mes commandes", "طلباتي")}</h1>
        <p className="text-sm text-gasra-text-muted flex items-center gap-1.5 mt-1"><ShieldCheck size={15} /> {L("Paiement protégé : le vendeur est payé quand tu confirmes la réception.", "دفع محمي: يُدفع للبائع عند تأكيد الاستلام.")}</p>
      </div>

      <div className="ck-chips" role="group" aria-label={L("Filtrer les commandes", "تصفية الطلبات")}>
        {FILTERS.map((f) => (
          <button key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className="ck-chip">{L(f.fr, f.ar)}</button>
        ))}
      </div>

      {list.length === 0 ? (
        <section className="ck-panel">
          <div className="ck-empty">
            <span className="ck-emo-big"><ShoppingBag size={24} /></span>
            <b>{orders.length ? L("Rien dans cette catégorie", "لا شيء هنا") : L("Aucune commande pour l'instant", "لا توجد طلبات بعد")}</b>
            {L("Les produits locaux t'attendent sur la Marketplace.", "المنتجات المحلية في انتظارك في السوق.")}
            <Link to="/marketplace" className="ck-btn mt-2">{L("Voir la Marketplace", "تصفح السوق")}</Link>
          </div>
        </section>
      ) : (
        list.map((o) => {
          const st = orderState(o, now);
          const stage = o.confirmedAt ? 3 : orderStage(o, now);
          return (
            <article key={o.id} className="ck-panel od-card">
              <header className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <b className="text-gasra-text font-mono">{L("Commande", "طلب")} {o.id}</b>
                  <p className="text-xs text-gasra-text-muted">{new Date(o.at).toLocaleDateString(isAr ? "ar-DZ" : "fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</p>
                </div>
                <span className={`od-state is-${st}`}>
                  {st === "en-cours" && <><Truck size={13} /> {L("En cours", "قيد التنفيذ")}</>}
                  {st === "a-confirmer" && <><Clock size={13} /> {L("À confirmer", "للتأكيد")}</>}
                  {st === "litige" && <><AlertTriangle size={13} /> {L("Litige ouvert", "نزاع مفتوح")}</>}
                  {st === "terminee" && <><Check size={13} /> {L("Terminée", "مكتملة")}</>}
                </span>
              </header>

              <ul className="space-y-2">
                {o.lines.map((l) => (
                  <li key={l.productId} className="mk-line">
                    <span className="mk-line-ph">{l.img ? <img src={l.img} alt="" /> : <Package size={20} />}</span>
                    <span className="min-w-0 flex-1">
                      <b className="block text-sm text-gasra-text truncate">{l.name}</b>
                      <small className="block text-[11.5px] text-gasra-text-muted">{l.shop} · {l.qty} × {fmtDA(l.price)}</small>
                    </span>
                  </li>
                ))}
              </ul>

              {/* Suivi de livraison */}
              <ol className="od-steps" aria-label={L("Suivi de livraison", "تتبع التوصيل")}>
                {ORDER_STEPS.map((s, i) => (
                  <li key={s.id} className={i <= stage ? "is-done" : ""}>
                    <span className="od-dot">{i <= stage ? <Check size={12} /> : i + 1}</span>
                    <small>{L(s.fr, s.ar)}</small>
                  </li>
                ))}
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                <span className="text-sm text-gasra-text-muted">Total <b className="font-mono text-gasra-text">{fmtDA(o.total)}</b></span>
                {o.rating && <span className="od-rating" aria-label={`${o.rating}/5`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={14} className={n <= (o.rating || 0) ? "is-on" : ""} />)}</span>}
              </div>

              {st === "a-confirmer" && (
                <div className="ck-soft mt-3">
                  <p className="text-sm text-gasra-text">{L("Colis livré. Tout est conforme ? Confirme pour payer le vendeur.", "تم التسليم. هل كل شيء مطابق؟ أكّد لدفع البائع.")}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button className="ck-btn" onClick={() => { setRateFor(o); setStars(5); }}><Check size={16} /> {L("Confirmer la réception", "تأكيد الاستلام")}</button>
                    <button className="ck-btn is-ghost" onClick={() => setDisputeFor(o)}><AlertTriangle size={16} /> {L("Signaler un problème", "الإبلاغ عن مشكلة")}</button>
                  </div>
                </div>
              )}
              {st === "en-cours" && (
                <button className="mt-3 text-xs font-semibold text-gasra-text-muted hover:text-gasra-text" onClick={() => setDisputeFor(o)}>{L("Un souci ? Signaler un problème", "مشكلة؟ أبلغ عنها")}</button>
              )}
              {st === "litige" && (
                <p className="ck-alert">{L("Litige ouvert · un médiateur chakayen? te répond sous 48 h.", "نزاع مفتوح · يرد عليك وسيط خلال 48 ساعة.")}</p>
              )}
            </article>
          );
        })
      )}

      {/* Note du vendeur + confirmation */}
      <CkModal open={!!rateFor} onClose={() => setRateFor(null)} title={L("Note du vendeur", "تقييم البائع")} sub={L("Ta note aide les voisins à choisir. Le vendeur sera payé.", "تقييمك يساعد الجيران. سيتم الدفع للبائع.")}>
        <div className="od-stars" role="radiogroup" aria-label={L("Ta note", "تقييمك")}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={stars === n} onClick={() => setStars(n)} className={n <= stars ? "is-on" : ""} aria-label={`${n}/5`}><Star size={28} /></button>
          ))}
        </div>
        <button className="ck-btn is-block mt-4" onClick={confirm}><Check size={16} /> {L("Confirmer la réception", "تأكيد الاستلام")}</button>
      </CkModal>

      {/* Litige */}
      <CkModal open={!!disputeFor} onClose={() => { setDisputeFor(null); setErr(""); }} title={L("Signaler un problème", "الإبلاغ عن مشكلة")} sub={L("Médiation chakayen? sous 48 h. Le paiement reste bloqué.", "وساطة خلال 48 ساعة. يبقى المبلغ محجوزا.")}>
        <span className="ck-label">{L("Motif", "السبب")}</span>
        <div className="grid gap-2">
          {DISPUTE_REASONS.map((r) => (
            <button key={r.id} type="button" aria-pressed={reason === r.id} onClick={() => setReason(r.id)} className="ck-chip !rounded-xl !justify-start text-start">{L(r.fr, r.ar)}</button>
          ))}
        </div>
        <label className="ck-label" htmlFor="od-text">{L("Décris ce qui s'est passé", "صف ما حدث")}</label>
        <div className="ck-field"><textarea id="od-text" value={text} onChange={(e) => { setText(e.target.value); setErr(""); }} placeholder={L("Ex. : le carton est arrivé ouvert, deux boîtes manquent.", "مثال: وصل الطرد مفتوحا.")} /></div>
        {err && <p className="ck-alert">{err}</p>}
        <button className="ck-btn is-block mt-4" onClick={openDispute}>{L("Ouvrir le litige", "فتح النزاع")}</button>
      </CkModal>
      {toast.node}
    </div>
  );
};

export default ScreenOrders;
