import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Users, MapPin, Search, Plus, Check, Sparkles } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useDemo, setDemo } from "../../lib/demoStore";
import { useCkToast } from "../common/CkToast";
import { COMMUNITIES, GROUP_DETAILS, GROUP_PEOPLE, type Community } from "../../data/communities";

/**
 * Communautés (reprises du projet UniverWin, dans la structure chakayen?) :
 * mes groupes, découverte, rejoindre / quitter en un geste, activité du jour.
 */
const fmtK = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(".", ",")} k` : String(n));
export const toneColor = (tone: string) =>
  ({ primary: "var(--p-btn)", warm: "var(--p-gold)", glow: "var(--k-away)", win: "var(--k-learn)", ember: "var(--k-alert)" } as Record<string, string>)[tone] || "var(--p-btn)";

export const ScreenGroupsList: React.FC = () => {
  const { language } = useApp();
  const isAr = language === "ar";
  const L = (fr: string, ar: string) => (isAr ? ar : fr);
  const joined = useDemo((s) => s.joinedGroups);
  const toast = useCkToast();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"tout" | "miens" | "national">("tout");

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return COMMUNITIES.filter((c) => {
      if (filter === "miens" && !joined[c.id]) return false;
      if (filter === "national" && c.place !== "National") return false;
      if (!t) return true;
      return (c.name + " " + c.nameAr + " " + c.description + " " + c.place).toLowerCase().includes(t);
    });
  }, [q, filter, joined]);

  const toggle = (c: Community) => {
    const on = !joined[c.id];
    setDemo((s) => ({ joinedGroups: { ...s.joinedGroups, [c.id]: on } }));
    toast.show(on ? L(`Tu as rejoint ${c.name}`, `انضممت إلى ${c.nameAr}`) : L(`Tu as quitté ${c.name}`, `غادرت ${c.nameAr}`));
  };

  const mine = COMMUNITIES.filter((c) => joined[c.id]);

  return (
    <div className="w-full max-w-3xl mx-auto ck-page-pad space-y-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-gasra-text tracking-tight">{L("Communautés", "المجتمعات")}</h1>
        <p className="text-sm text-gasra-text-muted mt-1">{L("Entraide, bons plans et projets, par quartier et par passion.", "تضامن وعروض ومشاريع، حسب الحي والاهتمام.")}</p>
      </div>

      {mine.length > 0 && (
        <section className="ck-panel" aria-label={L("Mes communautés", "مجتمعاتي")}>
          <div className="ck-panel-h"><h2>{L("Mes communautés", "مجتمعاتي")}</h2><span className="text-xs text-gasra-text-muted">{mine.length}</span></div>
          <div className="gr-mine">
            {mine.map((c) => (
              <Link key={c.id} to={`/groupe/${c.id}`} className="gr-minei" style={{ ["--gt" as string]: toneColor(c.tone) }}>
                <span className="gr-ico">{c.name.slice(0, 1)}</span>
                <span className="min-w-0">
                  <b className="block truncate">{isAr ? c.nameAr : c.name}</b>
                  <small className="block truncate"><Sparkles size={11} /> {c.activity}</small>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <label className="ck-field ck-fsrch">
        <Search size={16} className="text-gasra-text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L("Chercher une communauté, une ville…", "ابحث عن مجتمع أو مدينة…")} aria-label={L("Chercher une communauté", "ابحث عن مجتمع")} />
      </label>

      <div className="ck-chips" role="group" aria-label={L("Filtrer", "تصفية")}>
        {([
          ["tout", "Toutes", "الكل"],
          ["miens", "Mes groupes", "مجموعاتي"],
          ["national", "Nationales", "وطنية"],
        ] as const).map(([id, fr, ar]) => (
          <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)} className="ck-chip">{L(fr, ar)}</button>
        ))}
      </div>

      {list.length === 0 ? (
        <section className="ck-panel">
          <div className="ck-empty">
            <span className="ck-emo-big"><Users size={24} /></span>
            <b>{L("Aucune communauté trouvée", "لا يوجد مجتمع")}</b>
            {L("Essaie un autre mot ou une autre ville.", "جرّب كلمة أو مدينة أخرى.")}
          </div>
        </section>
      ) : (
        <div className="gr-grid">
          {list.map((c) => {
            const on = !!joined[c.id];
            const faces = (GROUP_DETAILS[c.id]?.members || []).slice(0, 4);
            return (
              <article key={c.id} className="uw-box gr-card" style={{ ["--gt" as string]: toneColor(c.tone) }}>
                <Link to={`/groupe/${c.id}`} className="gr-cover" aria-label={c.name}>
                  {c.cover ? <img src={c.cover} alt="" loading="lazy" /> : <span className="gr-cover-ph">{c.name.slice(0, 1)}</span>}
                  <span className="gr-place"><MapPin size={12} /> {c.place}</span>
                </Link>
                <div className="gr-body">
                  <Link to={`/groupe/${c.id}`} className="block">
                    <h3 className="gr-name">{isAr ? c.nameAr : c.name}</h3>
                    <p className="gr-desc">{c.description}</p>
                  </Link>
                  <div className="gr-meta">
                    <span className="gr-faces" aria-hidden>
                      {faces.map((p) => <i key={p} style={{ background: GROUP_PEOPLE[p]?.hue }}>{GROUP_PEOPLE[p]?.initials}</i>)}
                    </span>
                    <span>{fmtK(c.members)} {L("membres", "عضو")}</span>
                  </div>
                  <p className="gr-act"><Sparkles size={12} /> {c.activity}</p>
                  <button onClick={() => toggle(c)} className={"ck-btn is-block " + (on ? "is-ghost" : "")} aria-pressed={on}>
                    {on ? <><Check size={16} /> {L("Membre · Quitter", "عضو · مغادرة")}</> : <><Plus size={16} /> {L("Rejoindre", "انضمام")}</>}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {toast.node}
    </div>
  );
};

export default ScreenGroupsList;
