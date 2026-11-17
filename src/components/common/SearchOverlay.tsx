import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Search, X, ArrowRight, MapPin, Tag, Users, Store } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { usePresence } from "../../hooks/usePresence";
import { CkHalo } from "./CkHalo";

/** Ouvre la fenêtre de recherche depuis n'importe où (bouton du haut, raccourci ⌘K / Ctrl K). */
const EVT = "ck-search-open";
export function openSearch() {
  window.dispatchEvent(new Event(EVT));
}

/** Bouton loupe coloré (accent chaud de la palette) qui ouvre la recherche. */
export const SearchButton: React.FC<{ className?: string }> = ({ className = "" }) => {
  const { language } = useApp();
  const isAr = language === "ar";
  return (
    <button type="button" className={`ck-sbtn ck-emb ${className}`} onClick={openSearch} aria-label={isAr ? "بحث" : "Rechercher"} title={isAr ? "بحث" : "Rechercher (Ctrl K)"} aria-haspopup="dialog">
      <Search size={18} strokeWidth={2.4} />
    </button>
  );
};

/** Fenêtre flottante de recherche (une seule instance, montée dans la mise en page). */
export const SearchOverlay: React.FC = () => {
  const { language } = useApp();
  const isAr = language === "ar";
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const pres = usePresence(open, 200);
  const inRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const on = () => setOpen(true);
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(true); }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener(EVT, on);
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener(EVT, on); window.removeEventListener("keydown", key); };
  }, []);
  useEffect(() => { if (open) setTimeout(() => inRef.current?.focus(), 40); }, [open]);

  if (!pres.mounted) return null;

  const go = (term: string) => {
    const t = term.trim();
    if (!t) return;
    navigate(`/explorer?q=${encodeURIComponent(t)}`);
    setOpen(false);
    setQ("");
  };
  const quick = [
    { icon: Tag, fr: "Bons plans", ar: "عروض" },
    { icon: Store, fr: "Boulangerie", ar: "مخبزة" },
    { icon: MapPin, fr: "Bab Ezzouar", ar: "باب الزوار" },
    { icon: Users, fr: "Comité de quartier", ar: "لجنة الحي" },
  ];

  return createPortal(
    <div className="ck-srch-ov" data-anim={pres.state} onClick={() => setOpen(false)}>
      <CkHalo state={pres.state} className="is-all" />
      <div className="ck-srch" data-float role="dialog" aria-modal="true" aria-label={isAr ? "بحث" : "Rechercher"} onClick={(e) => e.stopPropagation()}>
        <form className="ck-srch-f" onSubmit={(e) => { e.preventDefault(); go(q); }}>
          <Search size={18} />
          <input ref={inRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder={isAr ? "ابحث في شاكاين؟" : "Rechercher dans chakayen?"} aria-label="Rechercher" enterKeyHint="search" />
          <button type="button" className="ck-srch-x" onClick={() => setOpen(false)} aria-label={isAr ? "إغلاق" : "Fermer"}><X size={17} /></button>
        </form>
        <p className="ck-srch-l">{isAr ? "اقتراحات" : "Suggestions"}</p>
        <div className="ck-srch-q">
          {quick.map(({ icon: I, fr, ar }) => (
            <button key={fr} type="button" onClick={() => go(isAr ? ar : fr)}>
              <I size={15} /> {isAr ? ar : fr}
            </button>
          ))}
        </div>
        <button type="button" className="ck-srch-go" onClick={() => go(q)} disabled={!q.trim()}>
          {isAr ? "بحث" : "Rechercher"} <ArrowRight size={16} className="ck-flip" />
        </button>
      </div>
    </div>,
    document.body
  );
};

export default SearchOverlay;
