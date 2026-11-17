import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  MessageCircle,
  Share2,
  SlidersHorizontal,
  Search,
  Play,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { motion } from "motion/react";
import { Post } from "../../data/mockData";
import { LevelBadge } from "../common/LevelBadge";
import { ReactionsBar } from "../common/ReactionsBar";
import { CoffeeModal } from "../common/CoffeeModal";
import { EllamaLiveModal } from "../common/EllamaLiveModal";
import { WelcomeCard } from "../common/WelcomeCard";

import { UWComposer, greet, greetAr } from "../univerwin/UWCrest";
import { Emo } from "../common/Emo";

// Stories / Status data inspired by the user's screenshot
interface StoryItem {
  id: string;
  name: string;
  avatar: string;
  hasUnseen: boolean;
  isAdd?: boolean;
}

const STORIES: StoryItem[] = [
  { id: "add", name: "Ajouter une story", avatar: "", hasUnseen: false, isAdd: true },
  { id: "ines", name: "Ines", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80", hasUnseen: true },
  { id: "samy", name: "Samy (Bab Ezzouar)", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80", hasUnseen: true },
  { id: "leila", name: "Leïla (Oran)", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80", hasUnseen: false },
  { id: "karim", name: "Karim (Ghardaïa)", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80", hasUnseen: false },
];

export const ScreenFeed: React.FC = () => {
  const { posts, currentQuartier, language, triggerRaniJay, user } = useApp();
  const [ellamaOpen, setEllamaOpen] = useState(false);
  const isAr = language === "ar";

  const [activePrimaryFilter, setActivePrimaryFilter] = useState<"pour_toi" | "quartier" | "cercles" | "decouvertes">("pour_toi");
  const [activeSubFilter, setActiveSubFilter] = useState<string>("tous");
  const [coffeeModalTarget, setCoffeeModalTarget] = useState<Post | null>(null);
  const [claimedDealId, setClaimedDealId] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [going, setGoing] = useState<Record<string, boolean>>({});
  const [q, setQ] = useState("");
  const navigate = useNavigate();


  const filteredPosts = posts.filter((post) => {
    if (activeSubFilter === "commerces" && !post.dealRef) return false;
    if (activeSubFilter === "quartier" && !post.currentWilaya.includes("16")) return false;
    if (activeSubFilter === "missions" && !post.dealRef && !post.contentFr.toLowerCase().includes("bon")) return false;
    if (activePrimaryFilter === "quartier" && !post.currentWilaya.includes("16")) return false;
    if (activePrimaryFilter === "cercles" && post.isBerrani) return false;
    if (activePrimaryFilter === "decouvertes" && !post.isBerrani && !post.dealRef) return false;
    return true;
  });

  const displayPosts = filteredPosts.length > 0 ? filteredPosts : posts;

  return (
    <div className="w-full flex flex-col lg:flex-row gap-6 p-3 sm:p-5">
      {/* Center Feed Column */}
      <div className="flex-1 min-w-0 space-y-5">
        {/* Bienvenue (nouveau compte) */}
        {user.isNew && <WelcomeCard name={user.name.split(" ")[0]} />}

        {/* Structure UniverWin : le bandeau d'accueil passe au-dessus des histoires */}
        {/* sur grand écran, le bandeau est fusionné avec le wallet dans la colonne droite */}
        {/* salutation compacte : une ligne, discrète (remplace le grand bandeau) */}
        <p className="ck-eyebrow ck-eyebrow-feed" lang={isAr ? "fr" : "ar"} dir={isAr ? "ltr" : "rtl"}>{isAr ? greet() : greetAr()}</p>
        <div className="ck-hello">
          <span className="ck-hello-t">
            {isAr ? "مرحبا" : greet()}, <b>{user.name.split(" ")[0]}</b>
            <span className="ck-wave" aria-hidden="true"><Emo e="👋" /></span>
          </span>
          <span className="ck-hello-d">
            {new Date().toLocaleDateString(isAr ? "ar-DZ" : "fr-FR", { weekday: "long", day: "numeric", month: "long" })}
          </span>
          <Link to="/portefeuille" className="ck-hello-pts xl:hidden">{(user.points ?? 0).toLocaleString("fr-FR")} pts</Link>
        </div>

        {/* Recherche au-dessus des histoires (masquée sur tablette, où la barre du haut a déjà la sienne) */}
        <form
          className="uw-srch ck-fsrch md:hidden lg:flex"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) navigate(`/explorer?q=${encodeURIComponent(q.trim())}`);
          }}
        >
          <Search size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={isAr ? "ابحث في شاكاين؟" : "Rechercher dans chakayen?"} aria-label="Rechercher" />
        </form>

        {/* Top Header & Stories Bar (Matching User's Screenshot) */}
        <div className="feed-head gasra-card-glass rounded-3xl p-4 sm:p-5 shadow-sm">
          {/* Stories Horizontal Reel with cycling animated gradient rings */}
          <div className="feed-stories flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none">
            {/* Structure UniverWin : le live ELLAMA devient une histoire « LIVE » dans la rangée */}
            {(
              <button type="button" onClick={() => setEllamaOpen(true)} className="gasra-story uw-live-story flex flex-col items-center gap-1.5 shrink-0 group order-1" title="ELLAMA">
                <span className="relative">
                  <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full story-ring-animated story-ring-glow p-[3px] flex items-center justify-center">
                    <span className="uw-live-av w-full h-full rounded-full flex items-center justify-center text-[11px] font-black tracking-[0.12em]">ELLAMA</span>
                  </span>
                  <span className="uw-live-badge">Live</span>
                </span>
                <span className="text-[11px] font-semibold text-gasra-text truncate max-w-[70px] text-center">{isAr ? "مباشر" : "En direct"}</span>
              </button>
            )}
            {(user.isNew ? STORIES.filter((st) => st.isAdd) : STORIES).map((story) => (
              <div
                key={story.id}
                className={`gasra-story flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group ${story.isAdd ? "order-0" : "order-2"}`}
              >
                <div className="relative">
                  <div
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full transition-transform duration-200 group-hover:scale-105 flex items-center justify-center ${
                      story.isAdd
                        ? "border-2 border-dashed border-gasra-accent bg-gasra-accent/10 hover:bg-gasra-accent/20"
                        : story.hasUnseen
                        ? "story-ring-animated story-ring-glow p-[3px]"
                        : "story-ring-animated p-[2px]"
                    }`}
                  >
                    {story.isAdd ? (
                      <div className="w-full h-full rounded-full flex items-center justify-center text-gasra-accent icon-animated-gradient">
                        <Plus size={22} />
                      </div>
                    ) : (
                      <div className="w-full h-full rounded-full p-0.5 bg-gasra-surface overflow-hidden">
                        <img
                          src={story.avatar}
                          alt={story.name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  {/* Story badge indicator as in reference screenshot */}
                  {!story.isAdd && story.hasUnseen && (
                    <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-gasra-accent text-gasra-on-accent border-2 border-white dark:border-gasra-surface flex items-center justify-center text-[10px] font-black shadow-xs">
                      +
                    </div>
                  )}
                </div>

                <span className="text-[11px] font-semibold text-gasra-text truncate max-w-[70px] text-center">
                  {story.name}
                </span>
              </div>
            ))}
            {user.isNew && (
              <Link to="/amis" className="shrink-0 self-center flex items-center gap-2 px-4 py-3 rounded-2xl border border-dashed border-gasra-surface-border text-xs text-gasra-text-secondary hover:text-gasra-text">
                Ajoute des amis pour voir leurs stories ici →
              </Link>
            )}
          </div>
        </div>

        {/* Zone de publication juste sous les histoires */}
        <UWComposer />

        {/* ===== Nouveau fil « La Ligne » =====
            Les publications s'enchaînent comme les arrêts d'une ligne de quartier :
            l'auteur est l'arrêt, la couleur du tronçon dit de quoi il s'agit
            (houma, bon plan, d'ailleurs, alerte). Un seul bandeau de filtres. */}
        <div className="ln-bar">
          <div className="ln-row">
          <div className="ln-tabs" role="tablist" aria-label={isAr ? "الشريط" : "Fil"}>
            {[
              { id: "pour_toi", labelFr: "Pour toi", labelAr: "لك" },
              { id: "quartier", labelFr: "Mon quartier", labelAr: "حومتي" },
              { id: "cercles", labelFr: "Mes cercles", labelAr: "دوائري" },
              { id: "decouvertes", labelFr: "Découvertes", labelAr: "اكتشافات" },
            ].map((item) => (
              <button
                key={item.id}
                role="tab"
                aria-selected={activePrimaryFilter === item.id}
                onClick={() => setActivePrimaryFilter(item.id as typeof activePrimaryFilter)}
              >
                {activePrimaryFilter === item.id && (
                  <motion.span layoutId="ln-tab-pill" className="ln-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                <span className="ln-tl">{isAr ? item.labelAr : item.labelFr}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className={`ln-filter ${activeSubFilter !== "tous" ? "is-on" : ""}`}
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((v) => !v)}
            title={isAr ? "تصفية" : "Filtrer"}
          >
            <SlidersHorizontal size={15} />
            <span>{isAr ? "تصفية" : "Filtrer"}</span>
          </button>
          </div>
          {filtersOpen && (
          <div className="ln-kinds" role="group" aria-label={isAr ? "النوع" : "Type"}>
            {[
              { id: "tous", fr: "Tout", ar: "الكل", k: "all" },
              { id: "quartier", fr: "Houma", ar: "الحومة", k: "houma" },
              { id: "commerces", fr: "Bons plans", ar: "عروض", k: "deal" },
              { id: "missions", fr: "Missions", ar: "المهام", k: "mission" },
              { id: "apprentissage", fr: "Apprendre", ar: "التعليم", k: "learn" },
              { id: "institutions", fr: "Institutions", ar: "المؤسسات", k: "inst" },
            ].map((sub) => (
              <button
                key={sub.id}
                className={`ln-kind k-${sub.k}`}
                aria-pressed={activeSubFilter === sub.id}
                onClick={() => setActiveSubFilter(sub.id)}
              >
                <i aria-hidden="true" />
                {isAr ? sub.ar : sub.fr}
              </button>
            ))}
          </div>
          )}
        </div>

        <ol className="ln-line" key={activePrimaryFilter + activeSubFilter}>
          <li className="ln-term ln-start">
            <span className="ln-dot" aria-hidden="true" />
            <span>
              <b>{currentQuartier}</b> · {isAr ? "الآن" : "en ce moment"}
            </span>
          </li>

          {displayPosts.map((post) => {
            const kind = post.dealRef ? "deal" : post.type === "alert" ? "alert" : post.type === "review" ? "review" : post.isBerrani ? "away" : "houma";
            const kindLabel = {
              deal: isAr ? "عرض" : "Bon plan",
              alert: isAr ? "تنبيه" : "Alerte",
              review: isAr ? "رأي" : "Avis",
              away: isAr ? "من بعيد" : "D'ailleurs",
              houma: isAr ? "الحومة" : "Houma",
            }[kind];
            const initials = post.authorName.split(" ").filter((n) => /^[A-Za-zÀ-ÿ]/.test(n)).map((n) => n[0]).join("").slice(0, 2).toUpperCase();
            return (
              <li key={post.id} className={`ln-stop k-${kind}`}>
                <Link to={`/profil/${post.authorId}`} className="ln-node" title={post.authorName}>
                  {initials}
                </Link>

                <article className="ln-card">
                  <header className="ln-head">
                    <Link to={`/profil/${post.authorId}`} className="ln-who">
                      <span className="ln-mav" aria-hidden="true">{initials}</span>
                      <b>{post.authorName}</b>
                      <LevelBadge
                        levelNumber={post.authorLevel.levelNumber}
                        isBerrani={post.isBerrani}
                        hasPrimeBerrani={post.isBerrani}
                        size="sm"
                      />
                    </Link>
                    <span className="ln-meta">
                      <span className="ln-tag">{kindLabel}</span>
                      {post.currentWilaya} · {post.timeAgo}
                    </span>
                  </header>

                  <Link to={`/post/${post.id}`} className="ln-text">
                    {isAr ? post.contentAr : post.contentFr}
                  </Link>

                  {/* Photos : une grande, ou une galerie */}
                  {post.images && post.images.length > 0 && (
                    <div className={`ln-media n-${Math.min(post.images.length, 3)}`}>
                      {post.images.slice(0, 3).map((src, k) => (
                        <img key={k} src={src} alt="" loading="lazy" />
                      ))}
                    </div>
                  )}

                  {/* Vidéo courte */}
                  {post.video && (
                    <button type="button" className="ln-video" aria-label={isAr ? "تشغيل الفيديو" : "Lire la vidéo"}>
                      <img src={post.video.poster} alt="" loading="lazy" />
                      <span className="ln-play"><Play size={22} /></span>
                      <span className="ln-dur">{post.video.duration}</span>
                    </button>
                  )}

                  {/* Sondage : on vote une fois, les résultats s'affichent */}
                  {post.poll && (() => {
                    const mine = votes[post.id];
                    const voted = mine !== undefined;
                    const total = post.poll.options.reduce((n, o, k) => n + o.votes + (mine === k ? 1 : 0), 0);
                    return (
                      <div className="ln-poll">
                        {post.poll.options.map((o, k) => {
                          const v = o.votes + (mine === k ? 1 : 0);
                          const pct = Math.round((v / total) * 100);
                          return (
                            <button
                              key={k}
                              type="button"
                              className={`ln-opt ${voted ? "is-done" : ""} ${mine === k ? "is-mine" : ""}`}
                              onClick={() => !voted && setVotes((x) => ({ ...x, [post.id]: k }))}
                              disabled={voted}
                            >
                              {voted && <i style={{ width: `${pct}%` }} />}
                              <span>{isAr ? o.ar : o.fr}</span>
                              {voted && <b>{pct}%</b>}
                            </button>
                          );
                        })}
                        <small>{total.toLocaleString("fr-FR")} {isAr ? "صوت" : "votes"} · {post.poll.endsFr}</small>
                      </div>
                    );
                  })()}

                  {/* Événement */}
                  {post.event && (
                    <div className="ln-event">
                      <span className="ln-edate"><b>{post.event.day}</b>{post.event.month}</span>
                      <div className="ln-ebody">
                        <b>{isAr ? post.event.titleAr : post.event.titleFr}</b>
                        <small>{post.event.whenFr} · {post.event.placeFr}</small>
                        <small>{post.event.going + (going[post.id] ? 1 : 0)} {isAr ? "رايحين" : "y vont"}</small>
                      </div>
                      <button
                        type="button"
                        className={`ln-go ${going[post.id] ? "is-on" : ""}`}
                        onClick={() => setGoing((g) => ({ ...g, [post.id]: !g[post.id] }))}
                      >
                        {going[post.id] ? (isAr ? "راني جاي ✓" : "J'y vais ✓") : (isAr ? "راني جاي" : "J'y vais")}
                      </button>
                    </div>
                  )}

                  {/* Bon du quartier : un ticket détachable */}
                  {post.dealRef && (
                    <div className="ln-ticket">
                      <div className="ln-stub">
                        <b>{post.dealRef.discount}</b>
                        <small>{isAr ? "بون" : "le bon"}</small>
                      </div>
                      <div className="ln-tbody">
                        <Link to="/commerce/biz-1" className="ln-biz">{post.dealRef.businessName}</Link>
                        <div className="ln-price">
                          <span className="gasra-money">{post.dealRef.dealPrice} DA</span>
                          <s>{post.dealRef.originalPrice} DA</s>
                        </div>
                        <small className="ln-gain">
                          {isAr ? "ربح المنشئ" : "Gain créateur"} : <b>{post.dealRef.creatorCommissionDA} DA</b> / scan
                        </small>
                        <div className="ln-tact">
                          <button onClick={() => triggerRaniJay(post.id)} className="ln-ghost" title="Signaler votre visite prochaine">
                            {isAr ? "راني جاي" : "Rani jay"}
                          </button>
                          <button onClick={() => setClaimedDealId(post.dealRef!.id)} className="ln-take">
                            {claimedDealId === post.dealRef.id
                              ? isAr ? "تم ✓" : "Bon obtenu ✓"
                              : isAr ? "أخذ البون" : "Prendre le bon"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* une seule rangée d'actions : réactions à gauche, commentaires / partages à droite */}
                  <div className="ln-actions">
                  <ReactionsBar
                    postId={post.id}
                    reactions={post.reactions}
                    userReaction={post.userReaction}
                    allowRaniJay={true}
                    onCoffeeClick={() => setCoffeeModalTarget(post)}
                    className="ln-react"
                    compact
                  />

                  <footer className="ln-foot">
                    <Link to={`/post/${post.id}`}>
                      <MessageCircle size={14} />
                      {post.comments ? post.comments.length : post.commentsCount}
                    </Link>
                    <span><Share2 size={14} />{post.sharesCount}</span>
                  </footer>
                  </div>
                </article>
              </li>
            );
          })}

          <li className="ln-term ln-end">
            <span className="ln-dot" aria-hidden="true" />
            <span>{isAr ? "وصلت لآخر الخط · راك محدّث" : "Terminus — tu es à jour"}</span>
          </li>
        </ol>
      </div>

      {/* ELLAMA — démo de live */}
      <EllamaLiveModal isOpen={ellamaOpen} onClose={() => setEllamaOpen(false)} />

      {/* Coffee Tip Modal */}
      {coffeeModalTarget && (
        <CoffeeModal
          isOpen={!!coffeeModalTarget}
          onClose={() => setCoffeeModalTarget(null)}
          recipientName={coffeeModalTarget.authorName}
          postId={coffeeModalTarget.id}
        />
      )}
    </div>
  );
};
