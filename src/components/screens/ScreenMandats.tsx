import React, { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ChevronRight, Check, LayoutDashboard, RefreshCw, ShieldCheck, History, FileSignature, ScrollText, Users } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { getMandat, mandatsFor, scopeLabel, COMMON_RULES, ROLE_RULES } from "../../data/mandats";
import { hm } from "../espace/ui";

/**
 * « Mes mandats » : accessible depuis le profil dès qu'un mandat est signé électroniquement.
 * Un seul modèle de dossier sert pour tous les mandats.
 */
export const ScreenMandats: React.FC = () => {
  const { id } = useParams();
  const { user, language } = useApp();
  const isAr = language === "ar";
  const t = (fr: string, ar: string) => (isAr ? ar : fr);
  const mine = mandatsFor(user.name);
  const [stamp, setStamp] = useState(hm());
  const [spin, setSpin] = useState(false);
  if (!mine.length) return <Navigate to="/profil" replace />;

  /* ---------- liste ---------- */
  if (!id) {
    return (
      <div className="md-page">
        <div className="md-top">
          <Link to="/profil" className="md-back" aria-label={t("Retour au profil", "العودة إلى الحساب")}><ArrowLeft size={18} className="es-flip" /></Link>
          <h1>{t("Mes mandats", "تفويضاتي")}</h1>
          <Link to={`/espace/${mine[0].id}`} className="es-btn is-mint is-sm"><LayoutDashboard size={15} /> {t("Mon espace", "فضائي")}</Link>
        </div>
        <p className="md-intro">{t("Vos invitations et dossiers de mandat : continuez le parcours, suivez l'avancement ou signez votre contrat.", "دعواتك وملفات تفويضك: واصل المسار، تابع التقدم أو وقّع عقدك.")}</p>
        <section className="ck-panel md-list">
          <div className="ck-panel-h"><h2>{t("En cours", "جارية")}</h2><span className="md-count">{mine.length}</span></div>
          <ul>
            {mine.map((m) => (
              <li key={m.id}>
                <Link to={`/mandats/${m.id}`}>
                  <i style={{ background: m.accent }} />
                  <span className="min-w-0 flex-1"><b>{isAr ? m.ar : m.fr}</b><small>{scopeLabel(m.scope, isAr)}</small></span>
                  <span className="es-badge is-ok">{t("Actif", "نشط")}</span>
                  <ChevronRight size={17} className="es-flip md-chev" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <p className="md-note"><ShieldCheck size={14} /> {t("Les liens de mandat sont envoyés uniquement par un administrateur du réseau.", "روابط التفويض يرسلها حصرياً مسؤول الشبكة.")}</p>
      </div>
    );
  }

  /* ---------- dossier (modèle unique) ---------- */
  const m = getMandat(id);
  if (!m || !mine.some((x) => x.id === m.id)) return <Navigate to="/mandats" replace />;
  const steps: [string, string][] = [["Invitation", "الدعوة"], ["Dossier", "الملف"], ["Vérification", "التحقق"], ["Contrat", "العقد"], ["Mandat actif", "تفويض نشط"]];
  const date = new Date(Date.UTC(2026, 10, 23)).toLocaleDateString(isAr ? "ar-DZ" : "fr-FR", { day: "numeric", month: "short", year: "numeric" });
  const refresh = () => { setSpin(true); window.setTimeout(() => { setStamp(hm()); setSpin(false); }, 600); };
  return (
    <div className="md-page" style={{ ["--es-ac" as any]: m.accent }}>
      <div className="md-top">
        <Link to="/mandats" className="md-back" aria-label={t("Mes mandats", "تفويضاتي")}><ArrowLeft size={18} className="es-flip" /></Link>
        <span className="md-crumb">{t("Mes mandats", "تفويضاتي")}</span>
      </div>
      <header className="md-head">
        <div className="min-w-0">
          <h1>{isAr ? m.ar : m.fr} <span className="es-badge is-ok">{t("Actif", "نشط")}</span></h1>
          <p>{t("Territoire :", "الإقليم:")} <b>{scopeLabel(m.scope, isAr)}</b></p>
          <p className="md-stamp">{t("Mis à jour à", "حُدّث على")} {stamp} · <button type="button" onClick={refresh}><RefreshCw size={12} className={spin ? "md-spin" : ""} /> {t("Actualiser", "تحديث")}</button></p>
        </div>
      </header>

      <ol className="md-steps">
        {steps.map(([f, a], i) => <li key={f} className="is-done"><span><Check size={14} /></span><small>{t(f, a)}</small>{i < steps.length - 1 && <em />}</li>)}
      </ol>

      <div className="md-grid">
        <div className="md-col">
          <section className="ck-panel md-active">
            <h2>{t("Votre mandat est actif", "تفويضك نشط")}</h2>
            <p>{t("Bienvenue dans le réseau chakayen?. Votre espace est prêt.", "مرحباً بك في شبكة شاكاين؟. فضاؤك جاهز.")}</p>
            <Link to={`/espace/${m.id}`} className="es-btn is-ac"><LayoutDashboard size={16} /> {t("Ouvrir mon espace", "فتح فضائي")}</Link>
          </section>

          <section className="ck-panel">
            <div className="ck-panel-h"><h2><ScrollText size={16} /> {t("Règles du mandat", "قواعد التفويض")}</h2></div>
            <p className="md-rules-t">{isAr ? m.shortAr : m.shortFr}</p>
            <ul className="md-rules">{ROLE_RULES[m.id].map(([f, a]) => <li key={f}>{t(f, a)}</li>)}</ul>
            <p className="md-rules-t">{t("Pour tous les mandats", "لكل التفويضات")}</p>
            <ul className="md-rules">{COMMON_RULES.map(([f, a]) => <li key={f}>{t(f, a)}</li>)}</ul>
          </section>
        </div>

        <div className="md-col">
          <section className="ck-panel">
            <div className="ck-panel-h"><h2><Users size={16} /> {t("Qui traite votre dossier", "من يعالج ملفك")}</h2></div>
            <p className="md-who">{t("L'équipe chakayen?", "فريق شاكاين؟")}</p>
          </section>
          <section className="ck-panel">
            <div className="ck-panel-h"><h2><FileSignature size={16} /> {t("Contrat", "العقد")}</h2></div>
            <p className="md-kv"><span>{t("Référence", "المرجع")}</span><b>{m.contract}</b></p>
            <p className="md-kv"><span>{t("Intitulé", "العنوان")}</span><b>{isAr ? m.contractAr : m.contractFr}</b></p>
            <p className="md-kv"><span>{t("Signé par", "وقّعه")}</span><b>{user.name}</b></p>
            <p className="md-kv"><span>{t("Signature", "التوقيع")}</span><b>{t("Électronique", "إلكتروني")} · {date}</b></p>
          </section>
          <section className="ck-panel">
            <div className="ck-panel-h"><h2><History size={16} /> {t("Historique", "السجل")}</h2></div>
            <ul className="es-timeline">
              <li><b>{t("Contrat à signer → Actif", "عقد للتوقيع ← نشط")}</b><small>{date} · 12:00</small></li>
              <li><b>{t("Ouverture → Contrat à signer", "الفتح ← عقد للتوقيع")}</b><small>{date} · 11:51</small></li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ScreenMandats;
