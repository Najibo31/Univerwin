import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Image, Video, BarChart3, CalendarDays } from "lucide-react";
import { openPublish } from "../../lib/publishStore";
import type { DraftKind } from "../../lib/postDraft";
import { Tag } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { Emo } from "../common/Emo";


/**
 * Salutation selon l'heure (greet) et zone de publication du fil (UWComposer) :
 * repliée en une ligne, s'ouvre au clic, texte d'invitation qui change.
 */
export function greet() {
  const h = new Date().getHours();
  return h < 12 ? "Sbah el khir" : h < 18 ? "Salam" : "Msa el khir";
}
/** La même salutation en arabe (accroche au-dessus de la salutation). */
export function greetAr() {
  const h = new Date().getHours();
  return h < 12 ? "صباح الخير" : h < 18 ? "السلام عليكم" : "مساء الخير";
}

export const UWComposer: React.FC = () => {
  const { user, language } = useApp();
  const isAr = language === "ar";
  const navigate = useNavigate();
  const [scope, setScope] = useState<"quartier" | "ville">("quartier");
  const [txt, setTxt] = useState("");
  const [err, setErr] = useState(false);
  const [open, setOpen] = useState(false);
  const taRef = React.useRef<HTMLTextAreaElement | null>(null);
  const firstName = user.name.split(" ")[0];
  const hints = [
    "Quoi de neuf dans ta houma ?",
    "Un bon plan à partager ?",
    "Une question pour tes voisins ?",
    "Raconte-nous ta journée…",
    "Un événement près de chez toi ?",
  ];
  const [hint, setHint] = useState(0);
  React.useEffect(() => {
    if (open || txt) return;
    const t = setInterval(() => setHint((i) => (i + 1) % hints.length), 3800);
    return () => clearInterval(t);
  }, [open, txt]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => { if (open) taRef.current?.focus(); }, [open]);
  const go = (k?: DraftKind) => { openPublish(k, txt.trim() || undefined); setTxt(""); setOpen(false); };
  const today = new Date().toLocaleDateString(isAr ? "ar-DZ" : "fr-FR", { weekday: "long", day: "numeric", month: "long" });
  void navigate;

  /* salutation du moment fusionnée avec la zone de publication (une seule ligne repliée) */
  const greeting = (
    <span className="ck-cg-t" title={today}>
      <span className="ck-cg-ar" lang={isAr ? "fr" : "ar"} dir={isAr ? "ltr" : "rtl"}>{isAr ? greet() : greetAr()}</span>
      <span className="ck-cg-sep" aria-hidden="true">·</span>
      {isAr ? "مرحبا" : greet()}, <b>{firstName}</b>
      <span className="ck-wave" aria-hidden="true"><Emo e="👋" /></span>
    </span>
  );

  return (
    <section
      className={`uw-comp ck-comp gasra-card-glass rounded-3xl ${open ? "is-open" : "is-folded"}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node) && !txt.trim()) { setOpen(false); setErr(false); }
      }}
    >
      <div className="uw-ctop">
        <span className="uw-av">{user.avatarInitials}</span>
        {open ? (
          <div className="ck-cg-open">
            <span className="ck-cg-line">{greeting}</span>
            <textarea
              ref={taRef}
              value={txt}
              onChange={(e) => { setTxt(e.target.value); if (err) setErr(false); }}
              rows={3}
              placeholder={hints[hint]}
              aria-label="Écrire une publication"
            />
          </div>
        ) : (
          <button type="button" className="ck-cg-fold" onClick={() => setOpen(true)} onFocus={() => setOpen(true)} aria-label="Écrire une publication">
            <span className="ck-cg-line">{greeting}</span>
            <span key={hint} className="ck-cg-hint">{txt || hints[hint]}</span>
          </button>
        )}
        {!open && (
          <Link to="/portefeuille" className="ck-cg-pts xl:hidden" title={today}>
            {(user.points ?? 0).toLocaleString("fr-FR")}<small>pts</small>
          </Link>
        )}
      </div>
      {err && <p className="uw-err">Écris quelque chose avant de publier.</p>}
      {open && (
      <div className="uw-cbar">
        <button type="button" className="uw-tool" onClick={() => go("photo")}><Image size={16} /> Photo</button>
        <button type="button" className="uw-tool" onClick={() => go("deal")}><Tag size={16} /> Bon plan</button>
        <button type="button" className="uw-tool" onClick={() => go("poll")}><BarChart3 size={16} /> Sondage</button>
        <button type="button" className="uw-tool" onClick={() => go("event")}><CalendarDays size={16} /> Événement</button>
        <div className="uw-scope" role="group" aria-label="Audience">
          <button type="button" aria-pressed={scope === "quartier"} onClick={() => setScope("quartier")}>Mon quartier</button>
          <button type="button" aria-pressed={scope === "ville"} onClick={() => setScope("ville")}>Toute la ville</button>
        </div>
        <button
          type="button"
          className="uw-btn ck-emb"
          onClick={() => (txt.trim() ? go("text") : setErr(true))}
        >
          Publier
        </button>
      </div>
      )}
    </section>
  );
};

export default UWComposer;
