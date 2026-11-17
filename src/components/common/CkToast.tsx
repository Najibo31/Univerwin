import React, { useCallback, useState } from "react";
import { CheckCircle2 } from "lucide-react";

/** Petit message de confirmation en bas de l'écran. */
export function useCkToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const show = useCallback((m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg((cur) => (cur === m ? null : cur)), 2600);
  }, []);
  const node = msg ? (
    <div className="ck-toast" role="status">
      <CheckCircle2 size={17} /> {msg}
    </div>
  ) : null;
  return { show, node };
}
