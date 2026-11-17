import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Image, Video, BarChart3, CalendarDays } from "lucide-react";
import { openPublish } from "../../lib/publishStore";
import type { DraftKind } from "../../lib/postDraft";
import { Tag } from "lucide-react";
import { useApp } from "../../context/AppContext";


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
  const { user } = useApp();
  const navigate = useNavigate();
  const [scope, setScope] = useState<"quartier" | "ville">("quartier");
  const [txt, setTxt] = useState("");
  const [err, setErr] = useState(false);
  const [open, setOpen] = useState(false);
  const firstName = user.name.split(" ")[0];
  const hints = [
    `Quoi de neuf dans ta houma, ${firstName} ?`,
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
  const go = (k?: DraftKind) => { openPublish(k, txt.trim() || undefined); setTxt(""); setOpen(false); };

  return (
    <section
      className={`uw-comp gasra-card-glass rounded-3xl ${open ? "is-open" : "is-folded"}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node) && !txt.trim()) { setOpen(false); setErr(false); }
      }}
    >
      <div className="uw-ctop">
        <span className="uw-av">{user.avatarInitials}</span>
        <textarea
          value={txt}
          onChange={(e) => { setTxt(e.target.value); if (err) setErr(false); }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          rows={open ? 3 : 1}
          placeholder={hints[hint]}
          aria-label="Écrire une publication"
        />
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
          className="uw-btn"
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
