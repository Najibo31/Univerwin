import React, { useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Settings,
  Sparkles,
  LifeBuoy,
  LogOut,
  Store,
  Crown,
  Gift,
  Copy,
  Share2,
  Users,
  MessageCircle,
  UserPlus,
  Check,
  Sprout,
  Hand,
  Award,
  CheckCircle2,
  Package,
  Wallet,
} from "lucide-react";
import { useDemo, orderState } from "../../lib/demoStore";
import { useApp } from "../../context/AppContext";
import { acctKey } from "../../data/accounts";
import { CONTRIBUTOR_LEVELS, PERSONAS, MOCK_POSTS, INFLUENCER_POSTS, type Post } from "../../data/mockData";
import { Play, BarChart3, CalendarDays, Ticket, Star, TriangleAlert, Heart } from "lucide-react";
import { CoffeeModal } from "../common/CoffeeModal";
import { LevelBadge } from "../common/LevelBadge";
import { Emo } from "../common/Emo";
import { FileSignature } from "lucide-react";
import { mandatsFor } from "../../data/mandats";

type Tab = "posts" | "avis" | "stats";

const REVIEWS = [
  { id: "r1", shop: "Sandwicherie El Forno", rating: 5, text: "Chawarma XL généreux, le bon -30% fonctionne bien au comptoir.", date: "Il y a 3 j" },
  { id: "r2", shop: "Café des Frères", rating: 4, text: "Ambiance de quartier, bon café. Un peu de monde le soir.", date: "Il y a 1 sem" },
];

export const ScreenProfile: React.FC = () => {
  const { userId } = useParams<{ userId?: string }>();
  const navigate = useNavigate();
  const { user, language, signOut } = useApp();
  const isAr = language === "ar";
  const [tab, setTab] = useState<Tab>("posts");
  const [coffeeOpen, setCoffeeOpen] = useState(false);
  const [following, setFollowing] = useState(false);
  const [copied, setCopied] = useState(false);
  const ordersOpen = useDemo((st) => st.orders.filter((o) => { const x = orderState(o, Date.now()); return x === "en-cours" || x === "a-confirmer"; }).length);

  const isOther = !!userId && userId !== "me" && userId !== user.accountId && !(user.accountId === "amine" && userId === "user-amine");
  const persona = isOther ? PERSONAS.find((p) => p.id === userId) || PERSONAS[2] : null;

  const name = persona ? persona.name : user.name;
  const initials = persona ? persona.avatarInitials : user.avatarInitials;
  const levelNumber = persona ? persona.levelNumber : user.levelNumber;
  const location = persona ? persona.location : `${user.commune}, ${user.originWilayaName}`;
  const slug = (t: string) => t.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");
  const handle = "@" + (persona ? slug(name) : user.handle || slug(name));
  const certified = persona ? true : !!user.certified;
  const isNewUser = !persona && !!user.isNew;
  const points = persona ? 1200 : user.points;

  const level = CONTRIBUTOR_LEVELS.find((l) => l.levelNumber === levelNumber) || CONTRIBUTOR_LEVELS[1];
  const next = CONTRIBUTOR_LEVELS.find((l) => l.levelNumber === levelNumber + 1);
  const progress = next ? Math.min(100, Math.max(4, Math.round(((points - level.minPoints) / (next.minPoints - level.minPoints)) * 100))) : 100;
  const influence = Math.min(100, Math.round(points / 25));

  const myPosts = useMemo(() => [...MOCK_POSTS, ...INFLUENCER_POSTS].filter((p) => p.authorName === name), [name]);
  const posts = isNewUser ? [] : myPosts.length ? myPosts : MOCK_POSTS.slice(0, 2);

  const myShop = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem(acctKey("myShop")) || "null")?.shop?.name as string | undefined;
    } catch {
      return undefined;
    }
  }, []);

  const code = "GASRA-" + initials + "16";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const stats = [
    { label: isAr ? "منشورات" : "Posts", value: persona ? 24 : user.postsCount ?? 0 },
    { label: isAr ? "متابِعون" : "Abonnés", value: (persona ? 348 : user.followers ?? 0) + (following ? 1 : 0) },
    { label: isAr ? "متابَعون" : "Abonnements", value: persona ? 127 : user.following ?? 0 },
    { label: "pts", value: points, accent: true },
  ];

  const journey = [
    { n: 1, icon: Sprout, fr: CONTRIBUTOR_LEVELS[0]?.titleFrM || "Jar" },
    { n: 2, icon: Hand, fr: CONTRIBUTOR_LEVELS[1]?.titleFrM || "Weld el Houma" },
    { n: 3, icon: Award, fr: CONTRIBUTOR_LEVELS[2]?.titleFrM || "Sahb el Kelma" },
    { n: 4, icon: Crown, fr: CONTRIBUTOR_LEVELS[3]?.titleFrM || "Kbir el Houma" },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto p-3 sm:p-5 space-y-4">
      {isOther && (
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-gasra-text-secondary hover:text-gasra-text">
          <ArrowLeft size={16} /> {isAr ? "رجوع" : "Retour"}
        </button>
      )}

      {/* ---------- En-tête : bannière, avatar à cheval, chiffres ---------- */}
      <section className="pf-hero">
      <div className="pf-banner" aria-hidden="true" />
      <div className="pf-head flex items-end gap-4">
        <span className="story-ring-animated p-[3px] rounded-full shrink-0">
          <span className="profile-avatar w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center text-2xl sm:text-3xl font-black">{initials}</span>
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-gasra-text tracking-tight">{name}</h1>
            {certified ? (
              <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gasra-accent/12 text-gasra-accent">
                <ShieldCheck size={12} /> {isAr ? "موثق" : "Influenceur certifié"}
              </span>
            ) : isNewUser ? (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gasra-surface-subtle text-gasra-text-secondary">✨ Nouveau</span>
            ) : null}
          </div>
          <div className="text-sm text-gasra-text-muted">{handle}</div>
          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-gasra-text-secondary">
            <span className="flex items-center gap-1">
              <MapPin size={12} /> {location}
            </span>
            <LevelBadge levelNumber={levelNumber} size="sm" />
          </div>
        </div>
      </div>

      {/* ---------- Chiffres ---------- */}
      <div className="pf-stats grid grid-cols-4 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="py-3 rounded-2xl border border-gasra-surface-border bg-gasra-surface text-center">
            <div className={`text-lg sm:text-xl font-black font-mono ${s.accent ? "text-gasra-accent" : "text-gasra-text"}`}>{s.value.toLocaleString("fr-FR")}</div>
            <div className="text-[11px] text-gasra-text-muted">{s.label}</div>
          </div>
        ))}
      </div>

      </section>

      {/* ---------- Score d'influence ---------- */}
      <div className="p-4 rounded-2xl border border-gasra-surface-border bg-gasra-surface">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span className="text-gasra-text-secondary">{isAr ? "درجة التأثير" : "Score d'influence"}</span>
          <span className="text-gasra-accent font-mono">{influence}/100</span>
        </div>
        <div className="relative h-2 rounded-full bg-gasra-surface-subtle overflow-hidden">
          <motion.div className="influence-bar absolute inset-y-0 left-0 rounded-full" initial={{ width: 0 }} animate={{ width: `${influence}%` }} transition={{ duration: 1, ease: "easeOut" }} />
        </div>
        <div className="flex justify-between text-xs mt-1.5">
          <Emo e="🌱" />
          <Emo e="✨" />
          <Emo e="🔥" />
          <Emo e="👑" />
        </div>
      </div>

      {/* ---------- Parcours citoyen ---------- */}
      <div className="p-4 rounded-2xl border border-gasra-surface-border bg-gasra-surface space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-gasra-text-secondary">{isAr ? "المسار المواطن في قصرة" : "Parcours citoyen Gasra"}</span>
          <span className="text-gasra-accent">{level.titleFrM}</span>
        </div>
        <div className="relative h-1.5 rounded-full bg-gasra-surface-subtle overflow-hidden">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-gasra-accent"
            initial={{ width: 0 }}
            animate={{ width: `${((levelNumber - 1) / (journey.length - 1)) * 100 + (progress / 100) * (100 / (journey.length - 1))}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        <div className="grid grid-cols-4 gap-2">
          {journey.map((j) => {
            const Icon = j.icon;
            const state = j.n < levelNumber ? "done" : j.n === levelNumber ? "current" : "todo";
            return (
              <div key={j.n} className={`journey-step flex flex-col items-center gap-1 py-2.5 rounded-xl text-center ${state}`}>
                <Icon size={17} />
                <span className="text-[10px] sm:text-[11px] font-semibold leading-tight">{j.fr}</span>
              </div>
            );
          })}
        </div>
        <p className="text-[11px] text-gasra-text-muted text-center">
          {next ? `${next.minPoints - points > 0 ? next.minPoints - points : 0} pts avant ${next.titleFrM} · multiplicateur ${level.multiplier}` : "Niveau maximum atteint"}
        </p>
      </div>

      {/* ---------- Actions ---------- */}
      {isOther ? (
        <div className="grid grid-cols-3 gap-2">
          <button onClick={() => setFollowing((f) => !f)} className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold ${following ? "bg-gasra-surface-subtle text-gasra-text" : "btn-gasra-primary"}`}>
            {following ? <Check size={16} /> : <UserPlus size={16} />} {following ? "Abonné" : "Suivre"}
          </button>
          <Link to="/messages" className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-gasra-surface-border bg-gasra-surface text-sm font-semibold text-gasra-text">
            <MessageCircle size={16} /> Message
          </Link>
          <button onClick={() => setCoffeeOpen(true)} className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-amber-500/15 text-amber-400 text-sm font-semibold">
            <Emo e="☕" /> 9ahwa Tal3a
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Link to="/profil/modifier" className="profile-action flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-gasra-surface-border bg-gasra-surface text-sm font-semibold text-gasra-text">
              <Settings size={16} /> {isAr ? "تعديل" : "Modifier"}
            </Link>
            <Link to="/influenceur" className="profile-action flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-gasra-accent/40 bg-gasra-accent/10 text-sm font-semibold text-gasra-accent">
              <Sparkles size={16} /> {isAr ? "فضاء المؤثر" : "Espace influenceur"}
            </Link>
            <Link to="/parametres" className="profile-action flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-gasra-surface-border bg-gasra-surface text-sm font-semibold text-gasra-text">
              <LifeBuoy size={16} /> {isAr ? "المساعدة" : "Aide et support"}
            </Link>
            <button onClick={signOut} className="profile-logout flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10">
              <LogOut size={16} /> {isAr ? "خروج" : "Déconnexion"}
            </button>
          </div>

          {/* Réputation par wilaya + Mon espace (repris du projet UniverWin) */}
          <div className="pf-duo">
            <section className="ck-panel">
              <div className="ck-panel-h"><h2>{isAr ? "السمعة حسب الولاية" : "Réputation par wilaya"}</h2><MapPin size={16} className="text-gasra-text-muted" /></div>
              <ul className="pf-rep">
                {user.wilayaReputations.map((rep) => {
                  const max = Math.max(...user.wilayaReputations.map((r) => r.pointsInWilaya), 1);
                  return (
                    <li key={rep.wilayaCode} className={rep.isBerrani ? "is-berrani" : ""}>
                      <span className="pf-rep-code">{rep.wilayaCode}</span>
                      <span className="flex-1 min-w-0">
                        <span className="pf-rep-top"><b className="truncate">{rep.wilayaName}</b><em>{rep.pointsInWilaya} pts</em></span>
                        <span className="pf-rep-sub">{isAr ? rep.levelTitleAr : rep.levelTitleFr}{rep.primeBerraniActive && <i>{isAr ? "منحة البراني +50%" : "Prime Berrani +50 %"}</i>}</span>
                        <span className="pf-rep-bar"><span style={{ width: `${Math.max(6, (rep.pointsInWilaya / max) * 100)}%` }} /></span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="pf-rep-note">{isAr ? "مكانتك تعيش في ولايتك. في السفر تصبح « براني » مع منحة +50%." : "Ton statut vaut dans ta wilaya d'origine. En voyage, tu deviens « Berrani » : +50 % de points."}</p>
            </section>
            <section className="ck-panel">
              <div className="ck-panel-h"><h2>{isAr ? "مساحتي" : "Mon espace"}</h2></div>
              <div className="pf-space">
                {!persona && mandatsFor(user.name).length > 0 && (
                  <Link to="/mandats">
                    <span className="pf-sp-ico is-warm"><FileSignature size={17} /></span>
                    <span className="min-w-0 flex-1"><b>{isAr ? "تفويضاتي" : "Mes mandats"}</b><small>{isAr ? `${mandatsFor(user.name).length} تفويضات موقّعة · القواعد وفضائي` : `${mandatsFor(user.name).length} mandats signés · règles et mon espace`}</small></span>
                    <span className="pf-sp-badge">{mandatsFor(user.name).length}</span>
                  </Link>
                )}
                <Link to={myShop ? "/boutique/gestion" : "/marketplace"}>
                  <span className="pf-sp-ico"><Store size={17} /></span>
                  <span className="min-w-0 flex-1"><b>{isAr ? "متاجري" : "Mes boutiques"}</b><small>{myShop ? myShop : isAr ? "أنشئ متجرك للبيع" : "Crée ta boutique pour vendre"}</small></span>
                </Link>
                <Link to="/commandes">
                  <span className="pf-sp-ico is-ok"><Package size={17} /></span>
                  <span className="min-w-0 flex-1"><b>{isAr ? "طلباتي" : "Mes commandes"}</b><small>{ordersOpen > 0 ? (isAr ? `${ordersOpen} قيد المتابعة` : `${ordersOpen} en cours · paiement protégé`) : isAr ? "تتبّع التوصيل · دفع محمي" : "Suivi de livraison · paiement protégé"}</small></span>
                  {ordersOpen > 0 && <span className="pf-sp-badge">{ordersOpen}</span>}
                </Link>
                <Link to="/abonnements">
                  <span className="pf-sp-ico is-warm"><Crown size={17} /></span>
                  <span className="min-w-0 flex-1"><b>{isAr ? "اشتراكي" : "Mon abonnement"}</b><small>{user.plan === "influenceur" ? "Influenceur certifié · 3 000 DA / mois" : user.plan === "premium" ? "Premium · 800 DA / mois" : isAr ? "مجاني · اكتشف بريميوم" : "Gratuit · découvre Premium"}</small></span>
                </Link>
                <Link to="/portefeuille">
                  <span className="pf-sp-ico"><Wallet size={17} /></span>
                  <span className="min-w-0 flex-1"><b>{isAr ? "المحفظة" : "Portefeuille"}</b><small>{user.walletBalanceDA.toLocaleString("fr-FR")} DA</small></span>
                </Link>
              </div>
            </section>
          </div>

          {/* Parrainage */}
          <div className="gasra-card-glass rounded-3xl p-4 space-y-3">
            <div className="flex items-center gap-2 font-bold text-gasra-text">
              <Gift size={18} /> {isAr ? "ادعُ أصدقاءك" : "Invite tes amis"}
            </div>
            <p className="text-sm text-gasra-text-secondary">
              Gagne <b className="text-gasra-accent">100 pts</b> pour chaque ami qui rejoint Gasra avec ton code !
            </p>
            <div className="flex gap-2">
              <div className="flex-1 py-3 rounded-2xl bg-gasra-surface-subtle text-center font-mono font-bold tracking-[0.2em] text-gasra-accent">{code}</div>
              <button onClick={copy} className="px-3.5 rounded-2xl border border-gasra-surface-border bg-gasra-surface" aria-label="Copier">
                {copied ? <CheckCircle2 size={17} /> : <Copy size={17} />}
              </button>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1 text-gasra-text-muted">
                <Users size={13} /> {isNewUser ? 0 : 3} amis invités
              </span>
              <span className="font-semibold text-gasra-accent">+{isNewUser ? 0 : 300} pts gagnés</span>
            </div>
            <button
              onClick={() => (navigator as any).share?.({ title: "Gasra", text: `Rejoins-moi sur Gasra avec mon code ${code}` }) ?? copy()}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl btn-gasra-primary text-sm"
            >
              <Share2 size={16} /> {isAr ? "شارك رابطي" : "Partager mon lien"}
            </button>
          </div>
        </>
      )}

      {/* ---------- Onglets ---------- */}
      <div className="grid grid-cols-3 p-1 rounded-2xl bg-gasra-surface border border-gasra-surface-border">
        {(["posts", "avis", "stats"] as Tab[]).map((t) => {
          const active = tab === t;
          return (
            <button key={t} onClick={() => setTab(t)} className={`relative z-10 py-2 text-sm font-semibold transition-colors ${active ? "text-gasra-text" : "text-gasra-text-muted hover:text-gasra-text"}`}>
              {active && <motion.span layoutId="profile-tab" className="explore-tab-pill absolute inset-0 rounded-xl -z-10" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
              {t === "posts" ? "Posts" : t === "avis" ? "Avis" : "Stats"}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="space-y-2.5">
          {tab === "posts" && posts.length === 0 && (
            <div className="rounded-3xl border border-dashed border-gasra-surface-border py-12 flex flex-col items-center gap-3 text-center">
              <Sparkles size={26} />
              <p className="text-sm text-gasra-text-secondary">{isAr ? "لم تنشر بعد" : "Tu n'as encore rien publié."}</p>
              <Link to="/creer" className="px-4 py-2 rounded-xl btn-gasra-primary text-sm">{isAr ? "انشر أول منشور" : "Créer ma première publication"}</Link>
            </div>
          )}
          {tab === "posts" && (
            <div className="pf-feed">
              {posts.map((p) => <ProfilePostCard key={p.id} p={p} isAr={isAr} />)}
            </div>
          )}

          {tab === "avis" && isNewUser && (
            <div className="rounded-3xl border border-dashed border-gasra-surface-border py-12 text-center text-sm text-gasra-text-muted">
              {isAr ? "لا توجد آراء بعد" : "Aucun avis pour l'instant. Note un commerce de ta houma !"}
            </div>
          )}
          {tab === "avis" &&
            !isNewUser &&
            REVIEWS.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl border border-gasra-surface-border bg-gasra-surface">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-gasra-text">{r.shop}</span>
                  <span className="text-amber-400 text-sm">{"★".repeat(r.rating)}<span className="text-gasra-text-muted">{"★".repeat(5 - r.rating)}</span></span>
                </div>
                <p className="text-sm text-gasra-text-secondary mt-1">{r.text}</p>
                <div className="text-[11px] text-gasra-text-muted mt-1.5">{r.date}</div>
              </div>
            ))}

          {tab === "stats" && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-4 rounded-2xl border border-gasra-surface-border bg-gasra-surface">
                  <div className="text-[11px] text-gasra-text-muted">Gains créateur</div>
                  <div className="font-mono font-bold text-lg text-emerald-400">+{isNewUser ? 0 : "12 000"} DA</div>
                  <div className="text-[11px] text-gasra-text-muted">{isNewUser ? "Promeus un bon pour gagner" : "186 scans de bons ce mois"}</div>
                </div>
                <div className="p-4 rounded-2xl border border-gasra-surface-border bg-gasra-surface">
                  <div className="text-[11px] text-gasra-text-muted">{isAr ? "رصيد المحفظة" : "Solde portefeuille"}</div>
                  <div className="font-mono font-bold text-lg text-gasra-text">{user.walletBalanceDA.toLocaleString("fr-FR")} DA</div>
                  <div className="text-[11px] text-gasra-text-muted">Multiplicateur {level.multiplier}</div>
                </div>
              </div>

            </>
          )}
        </motion.div>
      </AnimatePresence>

      {coffeeOpen && <CoffeeModal isOpen={coffeeOpen} onClose={() => setCoffeeOpen(false)} recipientName={name} postId="profile" />}
    </div>
  );
};


/* ---------- Carte de publication du profil (fil de l'influenceur) ----------
   Version compacte du fil : média, type de publication, extrait, et un résumé
   (sondage, événement, bon plan, avis) avec les réactions. */
const ProfilePostCard: React.FC<{ p: Post; isAr: boolean }> = ({ p, isAr }) => {
  const kind = p.dealRef ? "deal" : p.type === "alert" ? "alert" : p.type === "review" ? "review" : p.poll ? "poll" : p.event ? "event" : p.video ? "video" : p.images?.length ? "photo" : "text";
  const label: Record<string, [string, string]> = {
    deal: ["Bon plan", "عرض"], alert: ["Info", "تنبيه"], review: ["Avis", "رأي"], poll: ["Sondage", "سبر آراء"],
    event: ["Événement", "حدث"], video: ["Vidéo", "فيديو"], photo: ["Photos", "صور"], text: ["Publication", "منشور"],
  };
  const reacts = Object.values(p.reactions || {}).reduce((n, v) => n + v, 0);
  const totalVotes = p.poll ? p.poll.options.reduce((n, o) => n + o.votes, 0) : 0;
  const lead = p.poll ? [...p.poll.options].sort((x, y) => y.votes - x.votes)[0] : null;
  return (
    <Link to={`/post/${p.id}`} className={`pf-post k-${kind}`} data-kind={kind}>
      {(p.video || (p.images && p.images.length > 0)) && (
        <div className={`pf-media n-${p.video ? 1 : Math.min(p.images!.length, 3)}`}>
          {p.video ? (
            <>
              <img src={p.video.poster} alt="" loading="lazy" />
              <span className="pf-play"><Play size={18} /></span>
              <span className="pf-dur">{p.video.duration}</span>
            </>
          ) : (
            p.images!.slice(0, 3).map((src, k) => <img key={k} src={src} alt="" loading="lazy" />)
          )}
        </div>
      )}
      <div className="pf-pbody">
        <div className="pf-pmeta">
          <span className="pf-kind">
            {kind === "poll" ? <BarChart3 size={12} /> : kind === "event" ? <CalendarDays size={12} /> : kind === "deal" ? <Ticket size={12} /> : kind === "review" ? <Star size={12} /> : kind === "alert" ? <TriangleAlert size={12} /> : kind === "video" ? <Play size={12} /> : null}
            {isAr ? label[kind][1] : label[kind][0]}
          </span>
          <span>{p.timeAgo}</span>
        </div>
        <p className="pf-ptext">{isAr ? p.contentAr : p.contentFr}</p>

        {p.poll && lead && (
          <div className="pf-psum">
            <span className="pf-pbar"><i style={{ width: `${Math.round((lead.votes / totalVotes) * 100)}%` }} /></span>
            <small><b>{isAr ? lead.ar : lead.fr}</b> {isAr ? "في المقدمة" : "en tête"} · {Math.round((lead.votes / totalVotes) * 100)} % · {totalVotes.toLocaleString("fr-FR")} votes</small>
          </div>
        )}
        {p.event && (
          <div className="pf-psum pf-pev">
            <span className="pf-date"><b>{p.event.day}</b>{p.event.month}</span>
            <small><b>{isAr ? p.event.titleAr : p.event.titleFr}</b><br />{p.event.whenFr} · {p.event.going} {isAr ? "رايحين" : "y vont"}</small>
          </div>
        )}
        {p.dealRef && (
          <div className="pf-psum pf-pdeal">
            <span className="pf-off">{p.dealRef.discount}</span>
            <small><b>{p.dealRef.businessName}</b> · {p.dealRef.dealPrice} DA <s>{p.dealRef.originalPrice} DA</s></small>
          </div>
        )}
        {p.type === "review" && p.reviewRating && (
          <div className="pf-stars" aria-label={`${p.reviewRating}/5`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={13} className={i < p.reviewRating! ? "is-on" : ""} />)}</div>
        )}

        <div className="pf-pfoot">
          <span><Heart size={13} /> {reacts}</span>
          <span><MessageCircle size={13} /> {p.commentsCount}</span>
          <span><Share2 size={13} /> {p.sharesCount}</span>
          {p.coffeeTipsDA > 0 && <span className="pf-tip"><Emo e="☕" /> {p.coffeeTipsDA} DA</span>}
        </div>
      </div>
    </Link>
  );
};
