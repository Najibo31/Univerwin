import React, { useEffect } from "react";
import { CkHalo } from "./CkHalo";
import { X } from "lucide-react";
import { usePresence } from "../../hooks/usePresence";

/**
 * Volet latéral (repris du projet UniverWin) : glisse depuis le bord de l'écran,
 * prend tout l'écran sur téléphone. Échap ou clic sur le fond pour fermer.
 * `float` : fenêtre flottante centrée au lieu du volet latéral (fiche produit du Marketplace).
 */
export const CkSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  title?: string;
  sub?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  bare?: boolean;
  label?: string;
  float?: boolean;
}> = ({ open, onClose, title, sub, children, footer, bare, label, float }) => {
  const pres = usePresence(open, 260);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!pres.mounted) return null;
  return (
    <div data-anim={pres.state} className={"ck-sheet-ov ck-hov" + (float ? " is-float" : "")} onClick={onClose} role="dialog" aria-modal="true" aria-label={title || label}>
      <CkHalo state={pres.state} />
      <aside data-float className={"ck-sheet" + (bare ? " is-bare" : "")} onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} className="ck-sheet-x" aria-label="Fermer"><X size={18} /></button>
        {title && (
          <header className="ck-sheet-h">
            <h3>{title}</h3>
            {sub && <p>{sub}</p>}
          </header>
        )}
        <div className="ck-sheet-b">{children}</div>
        {footer && <footer className="ck-sheet-f">{footer}</footer>}
      </aside>
    </div>
  );
};
export default CkSheet;
