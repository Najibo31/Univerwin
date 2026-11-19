import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { Search, X, ArrowRight, Users, UsersRound, Landmark, ChevronRight } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { usePresence } from "../../hooks/usePresence";
import { CkHalo } from "./CkHalo";
import { PEOPLE } from "../../data/people";
import { COMMUNITIES } from "../../data/communities";
import { PAGES } from "../screens/ScreenPages";

/** Ouvre la fenêtre de recherche depuis n'importe où (barre du bas, bouton, raccourci ⌘K / Ctrl K). */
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

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(".0", "")}k` : `${n}`);

/**
 * Recherche (19/11) : elle englobe aussi Amis, Communautés et Pages.
 * Vide → trois portes d'entrée + un aperçu de chacune ; en tapant → résultats filtrés
 * dans les trois, et « chercher partout » envoie vers Explorer.
 */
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
  useEffect(() => { if (open) setTimeout(() => inRef.current?.focus({ preventScroll: true }), 60); }, [open]);

  const t = norm(q.trim());
  const res = useMemo(() => {
    const has = (...xs: string[]) => !t || xs.some((x) => norm(x).includes(t));
    return {
      people: PEOPLE.filter((p) => has(p.name, p.wilaya, p.bio)),
      groups: COMMUNITIES.filter((c) => has(c.name, c.nameAr, c.place)),
      pages: PAGES.filter((p) => has(p.name, p.place)),
    };
  }, [t]);

  if (!pres.mounted) return null;

  const close = () => setOpen(false);
  const goAll = () => {
    if (!q.trim()) return;
    navigate(`/explorer?q=${encodeURIComponent(q.trim())}`);
    close();
    setQ("");
  };
  const nothing = !!t && !res.people.length && !res.groups.length && !res.pages.length;

  return createPortal(
    <div className="ck-srch-ov" data-anim={pres.state} onClick={close}>
      <CkHalo state={pres.state} className="is-all" />
      <div className="ck-srch" data-float role="dialog" aria-modal="true" aria-label={isAr ? "بحث" : "Rechercher"} onClick={(e) => e.stopPropagation()}>
        <form className="ck-srch-f" onSubmit={(e) => { e.preventDefault(); goAll(); }}>
          <Search size={18} />
          <input ref={inRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder={isAr ? "أصدقاء، مجتمعات، صفحات…" : "Amis, communautés, pages…"} aria-label="Rechercher" enterKeyHint="search" />
          <button type="button" className="ck-srch-x" onClick={close} aria-label={isAr ? "إغلاق" : "Fermer"}><X size={17} /></button>
        </form>

        <div className="ck-srch-body">
          {/* Trois portes d'entrée */}
          {!t && (
            <div className="ck-hub">
              <Link to="/amis" onClick={close} className="ck-hub-t k-friends">
                <span className="ck-hub-ic"><Users size={20} /></span>
                <b>{isAr ? "الأصدقاء" : "Amis"}</b>
                <small>{PEOPLE.filter((p) => p.online).length} {isAr ? "متصلين" : "en ligne"}</small>
              </Link>
              <Link to="/groupes" onClick={close} className="ck-hub-t k-groups">
                <span className="ck-hub-ic"><UsersRound size={20} /></span>
                <b>{isAr ? "المجتمعات" : "Communautés"}</b>
                <small>{COMMUNITIES.length} {isAr ? "مجموعة" : "groupes"}</small>
              </Link>
              <Link to="/pages" onClick={close} className="ck-hub-t k-pages">
                <span className="ck-hub-ic"><Landmark size={20} /></span>
                <b>{isAr ? "الصفحات" : "Pages"}</b>
                <small>{PAGES.length} {isAr ? "رسمية" : "officielles"}</small>
              </Link>
            </div>
          )}

          {/* Amis */}
          {res.people.length > 0 && (
            <section className="ck-sres">
              <header><span>{isAr ? "الأصدقاء" : "Amis"}</span><Link to="/amis" onClick={close}>{isAr ? "الكل" : "Tout voir"} <ChevronRight size={14} className="ck-flip" /></Link></header>
              {!t ? (
                <div className="ck-sfriends">
                  {res.people.slice(0, 8).map((p) => (
                    <Link key={p.id} to={`/profil/${p.id}`} onClick={close} className="ck-sfr">
                      <span className="ck-sav" style={{ background: p.hue }}>{p.initials}{p.online && <i />}</span>
                      <small>{p.name.split(" ")[0]}</small>
                    </Link>
                  ))}
                </div>
              ) : (
                res.people.slice(0, 4).map((p) => (
                  <Link key={p.id} to={`/profil/${p.id}`} onClick={close} className="ck-srow">
                    <span className="ck-sav" style={{ background: p.hue }}>{p.initials}{p.online && <i />}</span>
                    <span className="ck-srow-t"><b>{p.name}</b><small>{p.wilaya} · {p.mutual} {isAr ? "مشترك" : "en commun"}</small></span>
                  </Link>
                ))
              )}
            </section>
          )}

          {/* Communautés */}
          {res.groups.length > 0 && (
            <section className="ck-sres">
              <header><span>{isAr ? "المجتمعات" : "Communautés"}</span><Link to="/groupes" onClick={close}>{isAr ? "الكل" : "Tout voir"} <ChevronRight size={14} className="ck-flip" /></Link></header>
              {res.groups.slice(0, t ? 4 : 3).map((g) => (
                <Link key={g.id} to={`/groupe/${g.id}`} onClick={close} className="ck-srow">
                  <span className="ck-sav is-sq k-groups">{g.cover ? <img src={g.cover} alt="" /> : <UsersRound size={17} />}</span>
                  <span className="ck-srow-t"><b>{isAr ? g.nameAr : g.name}</b><small>{fmt(g.members)} {isAr ? "عضو" : "membres"} · {g.place}</small></span>
                </Link>
              ))}
            </section>
          )}

          {/* Pages */}
          {res.pages.length > 0 && (
            <section className="ck-sres">
              <header><span>{isAr ? "الصفحات" : "Pages"}</span><Link to="/pages" onClick={close}>{isAr ? "الكل" : "Tout voir"} <ChevronRight size={14} className="ck-flip" /></Link></header>
              {res.pages.slice(0, t ? 4 : 3).map((p) => (
                <Link key={p.id} to={p.link || `/pages/${p.id}`} onClick={close} className="ck-srow">
                  <span className="ck-sav is-sq" style={{ background: `linear-gradient(135deg, ${p.cover[0]}, ${p.cover[1]})` }}>{p.emoji}</span>
                  <span className="ck-srow-t"><b>{p.name}</b><small>{p.place} · {fmt(p.followers)} {isAr ? "متابع" : "abonnés"}</small></span>
                </Link>
              ))}
            </section>
          )}

          {nothing && <p className="ck-snone">{isAr ? "لا نتيجة هنا — جرّب البحث في كل مكان." : "Rien ici — essaie de chercher partout."}</p>}
        </div>

        {!!t && (
          <button type="button" className="ck-srch-go" onClick={goAll}>
            {isAr ? `ابحث عن « ${q.trim()} » في كل مكان` : `Chercher « ${q.trim()} » partout`} <ArrowRight size={16} className="ck-flip" />
          </button>
        )}
      </div>
    </div>,
    document.body
  );
};

export default SearchOverlay;
