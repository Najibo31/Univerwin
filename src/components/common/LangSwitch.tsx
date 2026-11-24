import React, { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { useApp, type Language } from "../../context/AppContext";

/** Choix de la langue : Français, العربية, English (menu au clic). */
const LANGS: [Language, string, string][] = [
  ["fr", "FR", "Français"],
  ["ar", "ع", "العربية"],
  ["en", "EN", "English"],
];

export const LangSwitch: React.FC<{ className?: string; up?: boolean }> = ({ className = "", up = true }) => {
  const { language, setLanguage } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("mousedown", close); window.removeEventListener("keydown", esc); };
  }, [open]);
  const cur = LANGS.find((l) => l[0] === language) ?? LANGS[0];
  return (
    <span ref={ref} className={`ck-langw ${className}`} data-no-tr>
      <button type="button" className="ck-lang" aria-haspopup="menu" aria-expanded={open} aria-label="Langue · Language · اللغة" title="Langue · Language · اللغة" onClick={() => setOpen((v) => !v)}>
        {cur[1]}
      </button>
      {open && (
        <span className={`ck-langm ${up ? "is-up" : ""}`} role="menu">
          {LANGS.map(([k, short, name]) => (
            <button key={k} type="button" role="menuitemradio" aria-checked={language === k} lang={k} onClick={() => { setLanguage(k); setOpen(false); }}>
              <em>{short}</em><span>{name}</span>{language === k && <Check size={14} />}
            </button>
          ))}
        </span>
      )}
    </span>
  );
};
export default LangSwitch;
