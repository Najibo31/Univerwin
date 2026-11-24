import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Send, ArrowLeft, CheckCheck, Phone, Video, Search, SquarePen, Sparkles, UserPlus, Clock, Users, ShieldCheck, Lock, PhoneOff, Mic, MicOff, Volume2, Plus, Smile, Image as ImageIcon } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { MOCK_CONVERSATIONS, Conversation } from "../../data/mockData";
import { PEOPLE } from "../../data/people";
import { useSocial, social } from "../../hooks/useSocial";
import { PersonAvatar } from "../common/PersonAvatar";
import { CkModal } from "../common/CkModal";
import { EmojiText } from "../common/EmojiText";
import { EmojiPicker } from "../common/EmojiPicker";
import { CUSTOM_EMOJIS, customSrc } from "../../data/emojiSet";

/** Jour d'un message (séparateurs de dates) et heure seule. */
const dayOf = (t: string) => (/^Hier/i.test(t) ? "hier" : /^(Lun|Mar|Mer|Jeu|Ven|Sam|Dim)/.test(t) ? t.split(" ")[0] : "auj");
const hourOf = (t: string) => t.replace(/^(Hier|Lun\.?|Mar\.?|Mer\.?|Jeu\.?|Ven\.?|Sam\.?|Dim\.?)\s+/i, "");


type Box = "principal" | "demandes" | "groupes";
type Conv = Conversation & { box: Box };

const EXTRA: Conv[] = [
  {
    id: "conv-req-1",
    participantId: "p-yacine",
    participantName: "Yacine Ferhat",
    participantRole: "Blida · Jar",
    participantAvatar: "YF",
    lastMessage: "Salam, tu vends toujours le casque ?",
    lastMessageTime: "09:12",
    unreadCount: 1,
    box: "demandes",
    messages: [{ id: "r1", senderId: "p-yacine", text: "Salam, tu vends toujours le casque ?", time: "09:12", isMine: false }],
  },
  {
    id: "conv-grp-1",
    participantId: "grp-houma",
    participantName: "Houma Bab Ezzouar",
    participantRole: "Groupe · 128 membres",
    participantAvatar: "HB",
    lastMessage: "Ines : Le match de vendredi est décalé à 17h ⚽",
    lastMessageTime: "Hier",
    unreadCount: 3,
    box: "groupes",
    messages: [
      { id: "g1", senderId: "p-samy", text: "Qui vient au match vendredi ?", time: "Hier 18:02", isMine: false },
      { id: "g2", senderId: "p-ines", text: "Le match de vendredi est décalé à 17h ⚽", time: "Hier 19:40", isMine: false },
    ],
  },
];

const QUICK_REPLIES = ["Saha 👍", "Rani jay !", "C'est noté, merci", "On se voit au café ?"];

export const ScreenMessages: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const { language } = useApp();
  const isAr = language === "ar";
  const social$ = useSocial();

  const { user } = useApp();
  // Nouveau compte : aucune conversation, seulement des suggestions
  const [convs, setConvs] = useState<Conv[]>(() => (user.isNew ? [] : [...MOCK_CONVERSATIONS.map((c) => ({ ...c, box: "principal" as Box })), ...EXTRA]));
  const [box, setBox] = useState<Box>("principal");
  const [q, setQ] = useState("");
  const [activeId, setActiveId] = useState<string | null>(id || null);
  const [input, setInput] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [call, setCall] = useState(false);
  const [callSec, setCallSec] = useState(0);
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    if (!call) return;
    setCallSec(0);
    const t = window.setInterval(() => setCallSec((x) => x + 1), 1000);
    return () => window.clearInterval(t);
  }, [call]);
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  /** Insère un emoji à l'endroit du curseur (un emoji maison s'écrit « :code: »). */
  const insertEmoji = (ins: string) => {
    const t = taRef.current;
    const start = t ? t.selectionStart ?? input.length : input.length;
    const end = t ? t.selectionEnd ?? input.length : input.length;
    const needSpace = ins.startsWith(":") && start > 0 && !/\s$/.test(input.slice(0, start));
    const piece = (needSpace ? " " : "") + ins + (ins.startsWith(":") ? " " : "");
    const next = input.slice(0, start) + piece + input.slice(end);
    setInput(next);
    requestAnimationFrame(() => { if (t && window.matchMedia("(min-width: 641px)").matches) { t.focus(); t.setSelectionRange(start + piece.length, start + piece.length); } });
  };

  const active = convs.find((c) => c.id === activeId) || null;
  // Téléphone : la conversation ouverte prend tout l'écran (on masque en-tête, barre du bas, boutons flottants)
  useEffect(() => {
    document.body.classList.toggle("ck-chat-open", !!active);
    return () => document.body.classList.remove("ck-chat-open");
  }, [!!active]); // eslint-disable-line react-hooks/exhaustive-deps
  // la zone de saisie grandit avec le texte (jusqu'à 5 lignes)
  useEffect(() => {
    const t = taRef.current;
    if (!t) return;
    t.style.height = "auto";
    t.style.height = `${Math.min(t.scrollHeight, 120)}px`;
  }, [input]);
  const list = convs.filter((c) => c.box === box && (!q.trim() || c.participantName.toLowerCase().includes(q.trim().toLowerCase())));
  const unread = (b: Box) => convs.filter((c) => c.box === b).reduce((n, c) => n + c.unreadCount, 0);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [active?.messages.length, typing]);

  const open = (cid: string) => {
    setActiveId(cid);
    setConvs((cs) => cs.map((c) => (c.id === cid ? { ...c, unreadCount: 0 } : c)));
  };

  const send = (text: string) => {
    if (!active || !text.trim()) return;
    const msg = { id: `m-${Date.now()}`, senderId: "me", text: text.trim(), time: "À l'instant", isMine: true };
    const cid = active.id;
    setConvs((cs) => cs.map((c) => (c.id === cid ? { ...c, box: c.box === "demandes" ? "principal" : c.box, lastMessage: msg.text, lastMessageTime: "À l'instant", messages: [...c.messages, msg] } : c)));
    setInput("");
    // petite réponse simulée pour la démo
    setTimeout(() => setTyping(true), 600);
    setTimeout(() => {
      setTyping(false);
      const reply = { id: `r-${Date.now()}`, senderId: "them", text: "Saha khoya, je te tiens au courant 👍", time: "À l'instant", isMine: false };
      setConvs((cs) => cs.map((c) => (c.id === cid ? { ...c, lastMessage: reply.text, messages: [...c.messages, reply] } : c)));
    }, 2200);
  };

  const startWith = (pid: string) => {
    const p = PEOPLE.find((x) => x.id === pid)!;
    const existing = convs.find((c) => c.participantId === pid);
    if (existing) return open(existing.id);
    const conv: Conv = { id: `conv-${pid}`, participantId: pid, participantName: p.name, participantRole: `${p.wilaya}`, participantAvatar: p.initials, lastMessage: "", lastMessageTime: "", unreadCount: 0, box: "principal", messages: [] };
    setConvs((cs) => [conv, ...cs]);
    setBox("principal");
    setActiveId(conv.id);
  };

  const suggestions = PEOPLE.filter((p) => !social$.friends.includes(p.id)).slice(0, 6);
  const online = PEOPLE.filter((p) => p.online).slice(0, 10);
  const personFor = (c: Conv) => PEOPLE.find((p) => p.id === c.participantId);

  const Avatar = ({ c, size = 44 }: { c: Conv; size?: number }) => {
    const p = personFor(c);
    if (p) return <PersonAvatar p={p} size={size} />;
    return (
      <span className="shrink-0 rounded-full flex items-center justify-center font-bold text-xs msg-avatar" style={{ width: size, height: size }}>
        {c.box === "groupes" ? <Users size={size * 0.4} /> : c.participantAvatar}
      </span>
    );
  };

  return (
    <div className="msg-page w-full p-3 sm:p-5">
      <div className="msg-shell gasra-card-glass rounded-3xl overflow-hidden grid lg:grid-cols-[360px_minmax(0,1fr)] min-h-[calc(100vh-11rem)]">
        {/* ---------------- Colonne gauche ---------------- */}
        <aside className={`msg-list ${active ? "hidden lg:flex" : "flex"} flex-col border-e border-gasra-surface-border min-w-0`}>
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-black text-gasra-text tracking-tight">Messages</h1>
              <button className="p-2 rounded-xl hover:bg-gasra-surface-subtle transition-colors" aria-label="Nouvelle conversation" onClick={() => setBox("principal")}>
                <SquarePen size={18} />
              </button>
            </div>
            <div className="relative">
              <Search size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-gasra-text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={isAr ? "ابحث عن محادثة..." : "Rechercher une conversation..."} className="w-full ps-9 pe-3 py-2.5 rounded-2xl bg-gasra-surface border border-gasra-surface-border text-sm text-gasra-text placeholder:text-gasra-text-muted outline-none focus:ring-2 focus:ring-gasra-accent/30" />
            </div>
            <div className="grid grid-cols-3 p-1 rounded-2xl bg-gasra-surface border border-gasra-surface-border">
              {(["principal", "demandes", "groupes"] as Box[]).map((b) => {
                const activeB = box === b;
                const n = unread(b);
                return (
                  <button key={b} onClick={() => setBox(b)} className={`relative z-10 flex items-center justify-center gap-1 py-1.5 text-xs font-semibold transition-colors ${activeB ? "text-gasra-text" : "text-gasra-text-muted hover:text-gasra-text"}`}>
                    {activeB && <motion.span layoutId="msg-box" className="explore-tab-pill absolute inset-0 rounded-xl -z-10" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
                    {b === "principal" ? (isAr ? "الرئيسية" : "Principal") : b === "demandes" ? (isAr ? "الطلبات" : "Demandes") : isAr ? "المجموعات" : "Groupes"}
                    {n > 0 && <span className="min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">{n}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* En ligne maintenant : on démarre une conversation d'un geste */}
          {online.length > 0 && box === "principal" && !q.trim() && (
            <div className="msg-online">
              {online.map((p) => (
                <button key={p.id} type="button" onClick={() => startWith(p.id)} className="msg-on-it" title={p.name}>
                  <span className="msg-avwrap"><PersonAvatar p={p} size={52} /><i className="msg-dot" aria-hidden /></span>
                  <small>{p.name.split(" ")[0]}</small>
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-2 pb-2">
            {list.length ? (
              list.map((c) => {
                const sel = c.id === activeId;
                return (
                  <button key={c.id} onClick={() => open(c.id)} className={`msg-row w-full text-start flex items-center gap-3 p-3 rounded-2xl transition-colors ${sel ? "is-active" : ""}`}>
                    <span className="msg-avwrap"><Avatar c={c} size={50} />{personFor(c)?.online && <i className="msg-dot" aria-hidden />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className={`truncate text-sm ${c.unreadCount ? "font-bold text-gasra-text" : "font-semibold text-gasra-text"}`}>{c.participantName}</span>
                        <span className="shrink-0 text-[10px] text-gasra-text-muted">{c.lastMessageTime}</span>
                      </span>
                      <span className="flex items-center justify-between gap-2">
                        <span className={`truncate text-xs ${c.unreadCount ? "text-gasra-text" : "text-gasra-text-muted"}`}>{c.lastMessage ? <EmojiText text={c.lastMessage} bigAlone={false} /> : (isAr ? "محادثة جديدة" : "Nouvelle conversation")}</span>
                        {c.unreadCount > 0 && <span className="shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-gasra-accent text-gasra-on-accent text-[10px] font-bold flex items-center justify-center">{c.unreadCount}</span>}
                      </span>
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="py-10 flex flex-col items-center gap-2 text-center">
                <MessageCircle size={32} />
                <span className="text-sm text-gasra-text-muted">{isAr ? "لا توجد رسائل" : "Aucun message"}</span>
              </div>
            )}

            {/* Suggestions */}
            {box === "principal" && suggestions.length > 0 && (
              <div className="mt-3 px-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gasra-text mb-2">
                  <Sparkles size={13} /> {isAr ? "أشخاص قد تعرفهم" : "Personnes que tu pourrais connaître"}
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                  {suggestions.map((p) => {
                    const sent = social$.sent.includes(p.id);
                    return (
                      <div key={p.id} className="shrink-0 w-36 p-3 rounded-2xl border border-gasra-surface-border bg-gasra-surface flex flex-col items-center text-center gap-1.5">
                        <PersonAvatar p={p} size={44} />
                        <span className="w-full truncate text-xs font-bold text-gasra-text">{p.name}</span>
                        <span className="text-[10px] text-gasra-text-muted -mt-1">{p.mutual} en commun</span>
                        <button onClick={() => (sent ? social.cancelRequest(p.id) : social.sendRequest(p.id))} className={`w-full flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-semibold ${sent ? "bg-gasra-surface-subtle text-gasra-text-secondary" : "btn-gasra-primary"}`}>
                          {sent ? <Clock size={12} /> : <UserPlus size={12} />} {sent ? "Envoyée" : "Ajouter"}
                        </button>
                        <button onClick={() => startWith(p.id)} className="w-full flex items-center justify-center gap-1 py-1.5 rounded-lg bg-gasra-surface-subtle text-[11px] font-semibold text-gasra-text">
                          <MessageCircle size={12} /> Message
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* ---------------- Colonne droite ---------------- */}
        <section className={`msg-chat ${active ? "flex is-open" : "hidden lg:flex"} flex-col min-w-0`}>
          {active ? (
            <>
              <header className="msg-chead flex items-center gap-3 p-4 border-b border-gasra-surface-border">
                <button onClick={() => setActiveId(null)} className="lg:hidden p-1.5 rounded-xl hover:bg-gasra-surface-subtle" aria-label="Retour">
                  <ArrowLeft size={18} />
                </button>
                <span className="msg-avwrap"><Avatar c={active} size={40} />{personFor(active)?.online && <i className="msg-dot" aria-hidden />}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-gasra-text truncate">{active.participantName}</div>
                  <div className="text-[11px] text-gasra-text-muted truncate">{typing ? <span className="msg-typing">{isAr ? "يكتب الآن…" : "en train d'écrire…"}</span> : active.box === "groupes" ? active.participantRole : personFor(active)?.online ? <span className="msg-on">{isAr ? "متصل الآن" : "En ligne"}</span> : (isAr ? "شوهد منذ ساعتين" : "Vu il y a 2 h")}</div>
                </div>
                <span className="msg-e2e" title={isAr ? "مشفرة من طرف إلى طرف" : "Chiffré de bout en bout"}><Lock size={11} /> {isAr ? "مشفرة" : "Chiffré"}</span>
                <button onClick={() => setCall(true)} className="msg-callbtn" aria-label={isAr ? "اتصال صوتي" : "Appel vocal"}>
                  <Phone size={17} />
                </button>
                <button onClick={() => setCall(true)} className="msg-callbtn msg-vid lg:hidden" aria-label={isAr ? "مكالمة فيديو" : "Appel vidéo"}>
                  <Video size={18} />
                </button>
              </header>

              {active.box === "demandes" && (
                <div className="mx-4 mt-3 p-3 rounded-2xl bg-gasra-surface-subtle text-xs text-gasra-text-secondary flex items-center gap-2">
                  <ShieldCheck size={15} /> {isAr ? "شخص لا تعرفه. ردّك ينقل المحادثة إلى الرئيسية." : "Cette personne ne fait pas partie de tes amis. Répondre déplace la conversation dans Principal."}
                </div>
              )}

              <div className="msg-scroll flex-1 overflow-y-auto p-4 space-y-2.5">
                <p className="msg-e2e-note"><Lock size={12} /> {isAr ? "الرسائل مشفرة من طرف إلى طرف. لا أحد غيركما يمكنه قراءتها." : "Messages chiffrés de bout en bout. Personne d'autre que vous deux ne peut les lire."}</p>
                <AnimatePresence initial={false}>
                  {active.messages.map((m, i) => (
                    <React.Fragment key={m.id}>
                    {(i === 0 || dayOf(active.messages[i - 1].time) !== dayOf(m.time)) && (
                      <div className="msg-day" role="separator"><span>{dayOf(m.time) === "auj" ? (isAr ? "اليوم" : "Aujourd'hui") : dayOf(m.time) === "hier" ? (isAr ? "أمس" : "Hier") : m.time.split(" ")[0]}</span></div>
                    )}
                    {(() => {
                      const nx = active.messages[i + 1];
                      const last = !nx || nx.isMine !== m.isMine;
                      return (
                        <motion.div initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`msg-b flex flex-col ${m.isMine ? "items-end is-mine" : "items-start"} ${last ? "is-last" : "is-run"}`}>
                          <div className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${m.isMine ? "msg-mine rounded-br-md" : "msg-theirs rounded-bl-md"}`}><EmojiText text={m.text} /></div>
                          {last && (
                            <span className="msg-time text-[10px] text-gasra-text-muted mt-1 px-1 flex items-center gap-1">
                              {hourOf(m.time)}
                              {m.isMine && <CheckCheck size={13} className="msg-read" />}
                            </span>
                          )}
                        </motion.div>
                      );
                    })()}
                    </React.Fragment>
                  ))}
                </AnimatePresence>
                {active.messages.length === 0 && (
                  <p className="text-center text-xs text-gasra-text-muted py-10">{isAr ? "قل سلام 👋" : "Dis salam 👋"}</p>
                )}
                {typing && (
                  <div className="flex">
                    <div className="msg-theirs rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <motion.span key={i} className="w-1.5 h-1.5 rounded-full bg-gasra-text-muted" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />
                      ))}
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              <div className="msg-quick px-4 pb-2 flex gap-1.5 overflow-x-auto scrollbar-none">
                {QUICK_REPLIES.map((r) => (
                  <button key={r} onClick={() => send(r)} className="shrink-0 px-3 py-1.5 rounded-full bg-gasra-surface-subtle text-xs text-gasra-text-secondary hover:text-gasra-text transition-colors">
                    <EmojiText text={r} bigAlone={false} />
                  </button>
                ))}
              </div>
              {/* nos emojis algériens, toujours à portée de main au-dessus de la saisie */}
              <div className="ck-dzbar" aria-label={isAr ? "رموزنا الجزائرية" : "Nos emojis DZ"}>
                {CUSTOM_EMOJIS.map((e) => (
                  <button key={e.code} type="button" onClick={() => insertEmoji(`:${e.code}:`)} title={`${e.fr} · ${e.ar}`} aria-label={e.fr}><img src={customSrc(e.code)} alt="" /></button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setEmojiOpen(false);
                  send(input);
                }}
                className="msg-composer relative flex items-end gap-2 p-4 pt-2"
              >
                <EmojiPicker open={emojiOpen} onClose={() => setEmojiOpen(false)} onPick={insertEmoji} isAr={isAr} />
                <button type="button" className="msg-cb msg-plus" aria-label={isAr ? "إرفاق" : "Joindre"}><Plus size={20} /></button>
                <div className="msg-field">
                  <textarea
                    ref={taRef}
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                    placeholder={isAr ? "اكتب رسالة..." : "Message…"}
                    aria-label={isAr ? "اكتب رسالة" : "Écrire un message"}
                  />
                  <button type="button" data-emoji-toggle className={`msg-fi ${emojiOpen ? "is-on" : ""}`} aria-label="Emoji" aria-expanded={emojiOpen} onClick={() => { setEmojiOpen((o) => !o); if (window.matchMedia("(max-width: 640px)").matches) taRef.current?.blur(); }}><Smile size={19} /></button>
                  {!input.trim() && <button type="button" className="msg-fi" aria-label={isAr ? "صورة" : "Photo"}><ImageIcon size={19} /></button>}
                </div>
                {input.trim() ? (
                  <button type="submit" className="msg-cb msg-send" aria-label={isAr ? "إرسال" : "Envoyer"}><Send size={18} /></button>
                ) : (
                  <button type="button" className="msg-cb msg-mic" aria-label={isAr ? "رسالة صوتية" : "Message vocal"}><Mic size={19} /></button>
                )}
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 p-8">
              <span className="w-14 h-14 rounded-2xl bg-gasra-accent/12 flex items-center justify-center">
                <MessageCircle size={26} />
              </span>
              <h2 className="text-lg font-bold text-gasra-text">{isAr ? "محادثاتك" : "Tes conversations"}</h2>
              <p className="text-sm text-gasra-text-muted max-w-xs">
                {isAr ? "اختر محادثة على اليسار أو ابدأ واحدة جديدة." : "Sélectionne une conversation à gauche, ou démarre-en une nouvelle avec un voisin ou un commerce."}
              </p>
              <button onClick={() => suggestions[0] && startWith(suggestions[0].id)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl btn-gasra-primary text-sm">
                <Users size={16} /> {isAr ? "محادثة جديدة" : "Nouvelle conversation"}
              </button>
            </div>
          )}
        </section>
      </div>
      <CkModal open={call && !!active} onClose={() => setCall(false)} title={isAr ? "مكالمة صوتية" : "Appel vocal"} sub={isAr ? "مشفرة من طرف إلى طرف" : "Chiffré de bout en bout"}>
        {active && (
          <div className="msg-call">
            <span className="msg-call-av"><Avatar c={active} size={84} /></span>
            <b>{active.participantName}</b>
            <small>{callSec < 3 ? (isAr ? "جارٍ الاتصال…" : "Appel en cours…") : `${String(Math.floor(callSec / 60)).padStart(2, "0")}:${String(callSec % 60).padStart(2, "0")}`}</small>
            <div className="msg-call-acts">
              <button onClick={() => setMuted((m) => !m)} aria-pressed={muted} className="ck-btn is-ghost" aria-label={isAr ? "كتم" : "Micro"}>{muted ? <MicOff size={18} /> : <Mic size={18} />}</button>
              <button className="ck-btn is-ghost" aria-label={isAr ? "مكبر الصوت" : "Haut-parleur"}><Volume2 size={18} /></button>
              <button onClick={() => setCall(false)} className="ck-btn msg-hang" aria-label={isAr ? "إنهاء المكالمة" : "Raccrocher"}><PhoneOff size={18} /></button>
            </div>
          </div>
        )}
      </CkModal>
    </div>
  );
};
