import React, { useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, MapPin, Plus, Check, Pin, Heart, MessageCircle, CalendarDays, ShieldCheck, Users, Send, Lock, Share2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useDemo, setDemo } from "../../lib/demoStore";
import { useCkToast } from "../common/CkToast";
import { COMMUNITIES, GROUP_DETAILS, GROUP_PEOPLE, THREAD_REPLIES } from "../../data/communities";
import { toneColor } from "./ScreenGroupsList";

/**
 * Détail d'une communauté : sections (Discussions, Événements, Membres, Règles),
 * messages épinglés, réponses en fil, rejoindre / quitter, « J'y vais ».
 * Il faut être membre pour publier ou répondre (2 à 500 caractères).
 */
type Tab = "discussions" | "evenements" | "membres" | "regles";
const ago = (at: number, isAr: boolean) => {
  const m = Math.max(0, Math.round((Date.now() - at) / 60000));
  if (m < 1) return isAr ? "الآن" : "à l'instant";
  if (m < 60) return isAr ? `منذ ${m} د` : `il y a ${m} min`;
  return isAr ? `منذ ${Math.round(m / 60)} س` : `il y a ${Math.round(m / 60)} h`;
};

const Av: React.FC<{ id: string; me?: string }> = ({ id, me }) => {
  const p = GROUP_PEOPLE[id];
  const ini = id === "moi" ? (me || "Moi").split(" ").map((w) => w[0]).join("").slice(0, 2) : p?.initials || "?";
  return <span className="gd-av" style={{ background: id === "moi" ? "var(--p-btn)" : p?.hue }} aria-hidden>{ini}</span>;
};

export const ScreenGroupDetail: React.FC = () => {
  const { id = "g1" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { language, user } = useApp();
  const isAr = language === "ar";
  const L = (fr: string, ar: string) => (isAr ? ar : fr);
  const toast = useCkToast();

  const group = COMMUNITIES.find((g) => g.id === id) || COMMUNITIES[0];
  const det = GROUP_DETAILS[group.id];
  const joined = useDemo((s) => !!s.joinedGroups[group.id]);
  const posts = useDemo((s) => s.groupPosts[group.id]);
  const replies = useDemo((s) => s.threadReplies);
  const liked = useDemo((s) => s.likedThreads);
  const going = useDemo((s) => s.going);

  const [tab, setTab] = useState<Tab>("discussions");
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [rdraft, setRdraft] = useState("");
  const [rerr, setRerr] = useState("");

  const myName = user?.name || "Moi";
  const threads = useMemo(() => {
    const mine = (posts || []).map((p) => ({ id: p.id, author: "moi", text: p.text, time: ago(p.at, isAr), replies: 0, likes: 0, pinned: false, tag: L("Moi", "أنا") }));
    const seed = [...det.threads].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
    const pinned = seed.filter((t) => t.pinned);
    return [...pinned, ...mine, ...seed.filter((t) => !t.pinned)];
  }, [posts, det, isAr]);

  const toggleJoin = () => {
    const on = !joined;
    setDemo((s) => ({ joinedGroups: { ...s.joinedGroups, [group.id]: on } }));
    toast.show(on ? L("Bienvenue dans la communauté !", "مرحبًا بك في المجتمع!") : L("Tu as quitté la communauté", "غادرت المجتمع"));
  };
  const publish = (e: React.FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (t.length < 2 || t.length > 500) return setErr(L("Ton message doit faire entre 2 et 500 caractères.", "يجب أن تكون الرسالة بين 2 و500 حرف."));
    setDemo((s) => ({ groupPosts: { ...s.groupPosts, [group.id]: [{ id: `p${Date.now()}`, author: "moi", text: t, at: Date.now(), replies: [] }, ...(s.groupPosts[group.id] || [])] } }));
    setDraft(""); setErr("");
    toast.show(L("Message publié dans le groupe", "تم نشر الرسالة"));
  };
  const reply = (tid: string) => {
    const t = rdraft.trim();
    if (t.length < 2 || t.length > 500) return setRerr(L("Entre 2 et 500 caractères.", "بين 2 و500 حرف."));
    setDemo((s) => ({ threadReplies: { ...s.threadReplies, [tid]: [...(s.threadReplies[tid] || []), { id: `r${Date.now()}`, author: "moi", text: t, at: Date.now() }] } }));
    setRdraft(""); setRerr("");
  };
  const like = (tid: string) => setDemo((s) => ({ likedThreads: { ...s.likedThreads, [tid]: !s.likedThreads[tid] } }));
  const toggleGoing = (eid: string) => {
    const on = !going[eid];
    setDemo((s) => ({ going: { ...s.going, [eid]: on } }));
    if (on) toast.show(L("C'est noté, à bientôt !", "تم التسجيل، نراك قريبًا!"));
  };

  const tabs: [Tab, string, string, number?][] = [
    ["discussions", "Discussions", "النقاشات", threads.length],
    ["evenements", "Événements", "الفعاليات", det.events.length],
    ["membres", "Membres", "الأعضاء"],
    ["regles", "Règles", "القواعد"],
  ];

  return (
    <div className="w-full max-w-2xl mx-auto ck-page-pad space-y-4" style={{ ["--gt" as string]: toneColor(group.tone) }}>
      <div className="flex items-center justify-between gap-2">
        <button onClick={() => navigate(-1)} className="ck-btn is-ghost !min-h-[38px] !px-3" aria-label={L("Retour", "رجوع")}>
          {isAr ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
        </button>
        <Link to="/groupes" className="text-xs font-semibold text-gasra-text-muted">{L("Toutes les communautés", "كل المجتمعات")}</Link>
        <button onClick={() => { navigator.clipboard?.writeText(location.href).catch(() => {}); toast.show(L("Lien copié", "تم نسخ الرابط")); }} className="ck-btn is-ghost !min-h-[38px] !px-3" aria-label={L("Partager", "مشاركة")}>
          <Share2 size={16} />
        </button>
      </div>

      <section className={"ck-panel gd-hero" + (joined ? " is-member" : "")}>
        <div className="gd-cover">
          {group.cover ? <img src={group.cover} alt="" /> : <span className="gr-cover-ph">{group.name.slice(0, 1)}</span>}
        </div>
        <div className="gd-head">
          <p className="ck-eyebrow" lang={isAr ? "fr" : "ar"} dir={isAr ? "ltr" : "rtl"}>{isAr ? group.name : group.nameAr}</p>
          <h1 className="gd-title">{isAr ? group.nameAr : group.name}</h1>
          <p className="gr-desc">{group.description}</p>
          <div className="gr-meta">
            <span><MapPin size={13} /> {group.place}</span>
            <span><Users size={13} /> {group.members.toLocaleString("fr-FR")} {L("membres", "عضو")}</span>
          </div>
          <button onClick={toggleJoin} aria-pressed={joined} className={"ck-btn mt-3 " + (joined ? "is-ghost" : "")}>
            {joined ? <><Check size={16} /> {L("Membre · Quitter", "عضو · مغادرة")}</> : <><Plus size={16} /> {L("Rejoindre le groupe", "الانضمام إلى المجموعة")}</>}
          </button>
        </div>
      </section>

      <div className="ck-chips gd-tabs" role="tablist" aria-label={L("Sections du groupe", "أقسام المجموعة")}>
        {tabs.map(([t, fr, ar, n]) => (
          <button key={t} role="tab" aria-selected={tab === t} aria-pressed={tab === t} onClick={() => setTab(t)} className="ck-chip">
            {L(fr, ar)}{n != null && <span className="gd-n">{n}</span>}
          </button>
        ))}
      </div>

      {tab === "discussions" && (
        <div className="space-y-3">
          {joined ? (
            <form onSubmit={publish} className="ck-panel space-y-2">
              <label className="ck-field">
                <textarea value={draft} maxLength={500} onChange={(e) => { setDraft(e.target.value); setErr(""); }} placeholder={L("Partage une info, une question, un coup de main…", "شارك معلومة، سؤالًا أو طلب مساعدة…")} aria-label={L("Nouveau message", "رسالة جديدة")} />
              </label>
              <div className="flex items-center justify-between gap-2">
                <small className={err ? "text-[color:var(--uw-bad)] text-xs" : "text-xs text-gasra-text-muted"}>{err || `${draft.trim().length}/500`}</small>
                <button className="ck-btn" disabled={!draft.trim()}><Send size={15} /> {L("Publier", "نشر")}</button>
              </div>
            </form>
          ) : (
            <div className="ck-panel gd-lock">
              <Lock size={16} /> <span>{L("Rejoins le groupe pour publier et répondre.", "انضم إلى المجموعة للنشر والرد.")}</span>
              <button onClick={toggleJoin} className="ck-btn !min-h-[36px]"><Plus size={15} /> {L("Rejoindre", "انضمام")}</button>
            </div>
          )}

          {threads.map((t) => {
            const seedR = THREAD_REPLIES[t.id] || [];
            const myR = replies[t.id] || [];
            const nR = t.replies + myR.length;
            const isLiked = !!liked[t.id];
            const isOpen = open === t.id;
            return (
              <article key={t.id} className={"uw-box gd-thread" + (t.pinned ? " is-pinned" : "")}>
                {t.pinned && <p className="gd-pin"><Pin size={12} /> {L("Épinglé par les modérateurs", "مثبت من المشرفين")}</p>}
                <header className="gd-th">
                  <Av id={t.author} me={myName} />
                  <div className="min-w-0 flex-1">
                    <b className="block truncate">{t.author === "moi" ? myName : GROUP_PEOPLE[t.author]?.name}</b>
                    <small>{t.time}</small>
                  </div>
                  {t.tag && <span className="gd-tag">{t.tag}</span>}
                </header>
                <p className="gd-text">{t.text}</p>
                <div className="gd-acts">
                  <button onClick={() => like(t.id)} aria-pressed={isLiked} className={isLiked ? "is-on" : ""}>
                    <Heart size={15} fill={isLiked ? "currentColor" : "none"} /> {t.likes + (isLiked ? 1 : 0)}
                  </button>
                  <button onClick={() => { setOpen(isOpen ? null : t.id); setRdraft(""); setRerr(""); }} aria-expanded={isOpen} aria-controls={`rep-${t.id}`}>
                    <MessageCircle size={15} /> {nR} {L(nR > 1 ? "réponses" : "réponse", "ردود")}
                  </button>
                </div>
                {isOpen && (
                  <div id={`rep-${t.id}`} className="gd-replies">
                    {nR > seedR.length + myR.length && <p className="gd-more">{L(`${nR - seedR.length - myR.length} réponses plus anciennes`, "ردود أقدم")}</p>}
                    {seedR.map((r, i) => (
                      <div key={i} className="gd-reply"><Av id={r.author} /><div><b>{GROUP_PEOPLE[r.author]?.name}</b> <small>{r.time}</small><p>{r.text}</p></div></div>
                    ))}
                    {myR.map((r) => (
                      <div key={r.id} className="gd-reply"><Av id="moi" me={myName} /><div><b>{myName}</b> <small>{ago(r.at, isAr)}</small><p>{r.text}</p></div></div>
                    ))}
                    {joined ? (
                      <form onSubmit={(e) => { e.preventDefault(); reply(t.id); }} className="gd-rform">
                        <label className="ck-field flex-1">
                          <input value={rdraft} maxLength={500} onChange={(e) => { setRdraft(e.target.value); setRerr(""); }} placeholder={L("Répondre…", "رد…")} aria-label={L("Ta réponse", "ردك")} />
                        </label>
                        <button className="ck-btn !min-h-[40px] !px-3" aria-label={L("Envoyer", "إرسال")} disabled={!rdraft.trim()}><Send size={15} /></button>
                      </form>
                    ) : (
                      <p className="gd-more"><Lock size={12} /> {L("Rejoins le groupe pour répondre.", "انضم للرد.")}</p>
                    )}
                    {rerr && <small className="text-xs text-[color:var(--uw-bad)]">{rerr}</small>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {tab === "evenements" && (
        <div className="space-y-3">
          {det.events.map((e) => {
            const on = !!going[e.id];
            return (
              <article key={e.id} className="uw-box gd-event">
                <span className="gd-cal"><CalendarDays size={20} /></span>
                <div className="min-w-0 flex-1">
                  <b className="block">{e.title}</b>
                  <small className="block">{e.when}</small>
                  <small className="block"><MapPin size={11} className="inline" /> {e.place}</small>
                  <small className="block gd-going">{e.going + (on ? 1 : 0)} {L("participants", "مشارك")}</small>
                </div>
                <button onClick={() => toggleGoing(e.id)} aria-pressed={on} className={"ck-btn !min-h-[38px] " + (on ? "" : "is-ghost")}>
                  {on ? <><Check size={15} /> {L("J'y vais", "سأحضر")}</> : L("Je participe", "أشارك")}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {tab === "membres" && (
        <section className="ck-panel">
          <div className="ck-panel-h"><h2>{L("Membres actifs", "الأعضاء النشطون")}</h2><span className="text-xs text-gasra-text-muted">{group.members.toLocaleString("fr-FR")}</span></div>
          <ul className="gd-members">
            {joined && <li><Av id="moi" me={myName} /><span><b>{myName}</b><small>{L("Toi", "أنت")}</small></span></li>}
            {det.members.map((m, i) => (
              <li key={m}><Av id={m} /><span><b>{GROUP_PEOPLE[m]?.name}</b><small>{i === 0 ? L("Modérateur", "مشرف") : L("Membre", "عضو")}</small></span></li>
            ))}
          </ul>
        </section>
      )}

      {tab === "regles" && (
        <section className="ck-panel">
          <div className="ck-panel-h"><h2>{L("Règles du groupe", "قواعد المجموعة")}</h2><ShieldCheck size={17} className="text-[color:var(--k-learn)]" /></div>
          <ol className="gd-rules">
            {det.rules.map((r, i) => <li key={i}><span>{i + 1}</span>{r}</li>)}
          </ol>
        </section>
      )}
      {toast.node}
    </div>
  );
};

export default ScreenGroupDetail;
