import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Image, Video, BarChart3, CalendarDays } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { ORAN_SCENE } from "../../assets/oranScene";

/**
 * Bandeau d'accueil UniverWin (« crest ») : velours + scène de ville, rosace brodée
 * qui se dessine, date grégorienne et hégirienne, salutation selon l'heure, proverbe,
 * trois statistiques cliquables. Suivi de la zone de publication (« composer »).
 */
const PROVERBS: [string, string][] = [
  ["El-jar qbel ed-dar.", "Choisis ton voisin avant ta maison."],
  ["Yed wahda ma tsaffaqch.", "Une seule main n’applaudit pas : ensemble, on avance."],
  ["Qatra qatra yhmal el-wad.", "Goutte à goutte, la rivière se remplit."],
  ["Kol t’akhira fiha khira.", "Chaque retard cache un bien."],
];

function greet() {
  const h = new Date().getHours();
  return h < 12 ? "Sbah el khir" : h < 18 ? "Salam" : "Msa el khir";
}
function hijri() {
  try {
    return new Intl.DateTimeFormat("fr-FR-u-ca-islamic", { day: "numeric", month: "long", year: "numeric" })
      .format(new Date())
      .replace(/ AH$/, "");
  } catch {
    return "";
  }
}

export const UWCrest: React.FC = () => {
  const { user } = useApp();
  const firstName = user.name.split(" ")[0];
  const prov = PROVERBS[new Date().getDate() % PROVERBS.length];
  const date = useMemo(() => new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }), []);
  const h = useMemo(hijri, []);

  return (
    <section className="uw-crest" aria-label="Ton accueil">
      <span className="uw-cbg" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ORAN_SCENE }} />
      <span className="uw-cgrad" aria-hidden="true" />
      <svg className="uw-rose" viewBox="0 0 200 200" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
          <circle cx="100" cy="100" r="94" pathLength={1} />
          <circle cx="100" cy="100" r="84" pathLength={1} strokeDasharray=".004 .012" />
          <path pathLength={1} d="M100 18 L118 64 L158 42 L136 82 L182 100 L136 118 L158 158 L118 136 L100 182 L82 136 L42 158 L64 118 L18 100 L64 82 L42 42 L82 64Z" />
          <path pathLength={1} d="M100 46 L111 76 L138 62 L124 89 L154 100 L124 111 L138 138 L111 124 L100 154 L89 124 L62 138 L76 111 L46 100 L76 89 L62 62 L89 76Z" />
          <circle cx="100" cy="100" r="22" pathLength={1} />
          <path pathLength={1} d="M100 82 L118 100 L100 118 L82 100Z" />
        </g>
      </svg>
      <div className="uw-cin">
        <span className="uw-cdate">
          {date}
          {h && (<><i />{h}</>)}
        </span>
        <h2>{greet()}, <em>{firstName}</em>.</h2>
        <figure className="uw-prov">
          <blockquote>« {prov[0]} »</blockquote>
          <figcaption>{prov[1]}</figcaption>
        </figure>
      </div>
      <div className="uw-cstats">
        <Link to="/explorer"><span className="uw-sv2">12</span><span className="uw-sl">Nouveautés dans ton quartier</span></Link>
        <Link to="/missions"><span className="uw-sv2">4</span><span className="uw-sl">Missions cette semaine</span></Link>
        <Link to="/portefeuille"><span className="uw-sv2">{(user.points ?? 0).toLocaleString("fr-FR")}</span><span className="uw-sl">Points d’engagement</span></Link>
      </div>
    </section>
  );
};

export const UWComposer: React.FC = () => {
  const { user } = useApp();
  const navigate = useNavigate();
  const [scope, setScope] = useState<"quartier" | "ville">("quartier");
  const [txt, setTxt] = useState("");
  const [err, setErr] = useState(false);
  const firstName = user.name.split(" ")[0];
  const go = () => navigate("/creer");

  return (
    <section className="uw-comp gasra-card-glass rounded-3xl">
      <div className="uw-ctop">
        <span className="uw-av">{user.avatarInitials}</span>
        <textarea
          value={txt}
          onChange={(e) => { setTxt(e.target.value); if (err) setErr(false); }}
          placeholder={`Quoi de neuf dans ta houma, ${firstName} ?`}
          aria-label="Écrire une publication"
        />
      </div>
      {err && <p className="uw-err">Écris quelque chose avant de publier.</p>}
      <div className="uw-cbar">
        <button type="button" className="uw-tool" onClick={go}><Image size={16} /> Photo</button>
        <button type="button" className="uw-tool" onClick={go}><Video size={16} /> Vidéo</button>
        <button type="button" className="uw-tool" onClick={go}><BarChart3 size={16} /> Sondage</button>
        <button type="button" className="uw-tool" onClick={go}><CalendarDays size={16} /> Événement</button>
        <div className="uw-scope" role="group" aria-label="Audience">
          <button type="button" aria-pressed={scope === "quartier"} onClick={() => setScope("quartier")}>Mon quartier</button>
          <button type="button" aria-pressed={scope === "ville"} onClick={() => setScope("ville")}>Toute la ville</button>
        </div>
        <button
          type="button"
          className="uw-btn"
          onClick={() => (txt.trim() ? navigate("/creer") : setErr(true))}
        >
          Publier
        </button>
      </div>
    </section>
  );
};

export default UWCrest;
