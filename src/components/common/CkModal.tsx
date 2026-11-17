import React, { useEffect } from "react";
import { CkHalo } from "./CkHalo";
import { X } from "lucide-react";
import { usePresence } from "../../hooks/usePresence";

/** Fenêtre modale commune : fond qui s'estompe, fenêtre qui « pop » (volet sur téléphone), Échap pour fermer. */
export const CkModal: React.FC<{ open: boolean; onClose: () => void; title: string; sub?: string; children: React.ReactNode; wide?: boolean }> = ({ open, onClose, title, sub, children, wide }) => {
  const pres = usePresence(open, 200);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!pres.mounted) return null;
  return (
    <div data-anim={pres.state} className="ck-modal ck-hov fixed inset-0 z-[80] flex items-center justify-center p-3 bg-black/55 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <CkHalo state={pres.state} />
      <div data-float className={`ck-dialog relative w-full ${wide ? "max-w-xl" : "max-w-md"}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="ck-dialog-t">{title}</h3>
            {sub && <p className="ck-dialog-s">{sub}</p>}
          </div>
          <button type="button" onClick={onClose} className="sm-x" aria-label="Fermer"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
};
export default CkModal;
