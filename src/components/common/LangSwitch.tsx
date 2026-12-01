import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";
import { useApp, type Language } from "../../context/AppContext";

/**
 * Choix de la langue : Français, العربية, English (menu au clic).
 * (01/12) Le menu est posé au-dessus de toute la page (portail + position fixe), recadré dans l'écran :
 * il n'est plus coupé par le menu latéral ou la colonne qui le contient.
 */
const LANGS: [Language, string, string][] = [
  ["fr", "FR", "Français"],
  ["ar", "ع", "العربية"],
  ["en", "EN", "English"],
];
const MENU_W = 176;

export const LangSwitch: React.FC<{ className?: string; up?: boolean }> = ({ className = "", up = true }) => {
  const { language, setLanguage } = useApp();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<React.CSSProperties>({});
  const ref = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLSpanElement>(null);

  const place = () => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - MENU_W - 8));
    setPos(up
      ? { position: "fixed", left, bottom: Math.max(8, window.innerHeight - r.top + 6), minWidth: MENU_W }
      : { position: "fixed", left, top: r.bottom + 6, minWidth: MENU_W });
  };
  useLayoutEffect(() => { if (open) place(); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const follow = () => place();
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", esc);
    window.addEventListener("resize", follow);
    window.addEventListener("scroll", follow, true);
    return () => {
      window.removeEventListener("mousedown", close); window.removeEventListener("keydown", esc);
      window.removeEventListener("resize", follow); window.removeEventListener("scroll", follow, true);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const cur = LANGS.find((l) => l[0] === language) ?? LANGS[0];
  return (
    <span ref={ref} className={`ck-langw ${className}`} data-no-tr>
      <button type="button" className="ck-lang" aria-haspopup="menu" aria-expanded={open} aria-label="Langue · Language · اللغة" title="Langue · Language · اللغة" onClick={() => setOpen((v) => !v)}>
        {cur[1]}
      </button>
      {open && createPortal(
        <span ref={menuRef} className="ck-langm is-fixed" role="menu" style={pos} data-no-tr>
          {LANGS.map(([k, short, name]) => (
            <button key={k} type="button" role="menuitemradio" aria-checked={language === k} lang={k} onClick={() => { setLanguage(k); setOpen(false); }}>
              <em>{short}</em><span>{name}</span>{language === k && <Check size={14} />}
            </button>
          ))}
        </span>,
        document.body,
      )}
    </span>
  );
};
export default LangSwitch;
