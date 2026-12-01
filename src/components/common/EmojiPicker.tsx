import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, Clock, X } from "lucide-react";
import { BASE_EMOJIS, CUSTOM_EMOJIS, EMOJI_CATS, baseSrc, customSrc } from "../../data/emojiSet";

/**
 * Palette d'emojis de la messagerie.
 * Nos emojis algériens passent toujours en premier, puis les récents et les catégories.
 * Sur téléphone, la palette prend la place du clavier (panneau en bas) ; sur ordinateur, c'est une fenêtre flottante.
 * Un emoji maison est inséré sous la forme « :code: », un emoji courant sous sa forme Unicode.
 */
const RECENT_KEY = "ck.emoji.recent";
type Pick = { insert: string; src: string; label: string };
const readRecent = (): Pick[] => { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch { return []; } };

export const EmojiPicker: React.FC<{ open: boolean; onClose: () => void; onPick: (insert: string) => void; isAr?: boolean }> = ({ open, onClose, onPick, isAr }) => {
  const L = (fr: string, ar: string) => (isAr ? ar : fr);
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState<Pick[]>(readRecent);
  const [tab, setTab] = useState("dz");
  const bodyRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const out = (e: MouseEvent) => { if (boxRef.current && !boxRef.current.contains(e.target as Node) && !(e.target as HTMLElement).closest?.("[data-emoji-toggle]")) onClose(); };
    window.addEventListener("keydown", k);
    window.addEventListener("mousedown", out);
    return () => { window.removeEventListener("keydown", k); window.removeEventListener("mousedown", out); };
  }, [open, onClose]);

  const pick = (p: Pick) => {
    onPick(p.insert);
    const next = [p, ...recent.filter((r) => r.insert !== p.insert)].slice(0, 16);
    setRecent(next);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch {}
  };

  const needle = q.trim().toLowerCase();
  const custom = CUSTOM_EMOJIS.filter((e) => !needle || (e.fr + " " + e.ar + " " + e.keys + " " + e.code).toLowerCase().includes(needle));
  const base = BASE_EMOJIS.filter((e) => !needle || (e.fr + " " + (e.en || "")).toLowerCase().includes(needle));
  const byCat = useMemo(() => EMOJI_CATS.map((c) => ({ ...c, list: base.filter((e) => e.cat === c.id) })).filter((c) => c.list.length), [base]);

  const go = (id: string) => {
    setTab(id);
    const el = bodyRef.current?.querySelector<HTMLElement>(`[data-sec="${CSS.escape(id)}"]`);
    if (el && bodyRef.current) bodyRef.current.scrollTo({ top: el.offsetTop - 8, behavior: "smooth" });
  };

  if (!open) return null;
  return (
    <div ref={boxRef} className="ck-ep" role="dialog" aria-label={L("Emojis", "الرموز التعبيرية")}>
      <div className="ck-ep-top">
        <label className="ck-ep-search">
          <Search size={15} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L("Chercher un emoji", "ابحث عن رمز")} aria-label={L("Chercher un emoji", "ابحث عن رمز")} />
        </label>
        <button type="button" className="ck-ep-x" onClick={onClose} aria-label={L("Fermer", "إغلاق")}><X size={17} /></button>
      </div>
      <div className="ck-ep-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "dz"} onClick={() => go("dz")} title="chakayen?"><img src={customSrc("dz")} alt="" /></button>
        {recent.length > 0 && <button type="button" role="tab" aria-selected={tab === "recent"} onClick={() => go("recent")} title={L("Récents", "الأخيرة")}><Clock size={17} /></button>}
        {EMOJI_CATS.map((c) => {
          const first = BASE_EMOJIS.find((e) => e.cat === c.id);
          return <button key={c.id} type="button" role="tab" aria-selected={tab === c.id} onClick={() => go(c.id)} title={L(c.fr, c.ar)}>{first && <img src={baseSrc(first.file)} alt="" />}</button>;
        })}
      </div>
      <div ref={bodyRef} className="ck-ep-body">
        {custom.length > 0 && (
          <section data-sec="dz">
            <h4>{L("Nos emojis DZ", "رموزنا الجزائرية")}</h4>
            <div className="ck-ep-grid is-dz">
              {custom.map((e) => (
                <button key={e.code} type="button" onClick={() => pick({ insert: `:${e.code}:`, src: customSrc(e.code), label: e.fr })} title={`${e.fr} · ${e.ar}`}>
                  <img src={customSrc(e.code)} alt={e.fr} />
                  <span>{isAr ? e.ar : e.fr}</span>
                </button>
              ))}
            </div>
          </section>
        )}
        {!needle && recent.length > 0 && (
          <section data-sec="recent">
            <h4>{L("Récents", "الأخيرة")}</h4>
            <div className="ck-ep-grid">{recent.map((r) => <button key={r.insert} type="button" onClick={() => pick(r)} title={r.label}><img src={r.src} alt={r.label} /></button>)}</div>
          </section>
        )}
        {byCat.map((c) => (
          <section key={c.id} data-sec={c.id}>
            <h4>{L(c.fr, c.ar)}</h4>
            <div className="ck-ep-grid">
              {c.list.map((e) => <button key={e.file} type="button" onClick={() => pick({ insert: e.ch, src: baseSrc(e.file), label: e.fr })} title={e.fr}><img src={baseSrc(e.file)} alt={e.fr} loading="lazy" /></button>)}
            </div>
          </section>
        ))}
        {custom.length === 0 && base.length === 0 && <p className="ck-ep-empty">{L("Aucun emoji trouvé", "لا يوجد رمز")}</p>}
      </div>
    </div>
  );
};
export default EmojiPicker;
