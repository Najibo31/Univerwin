import { useEffect, useState } from "react";
import { REPORTS, RULES, citizenPoints, type CivicReport } from "../data/civic";

/**
 * Participation citoyenne de l'utilisateur (démo, gardée dans le navigateur).
 * Alimente Smart City (signalements, confirmations, actions, annonces relayées).
 * Le Classement ne compte que les points des SIGNALEMENTS (publiés, confirmés, résolus) ;
 * l'historique n'enregistre donc que ces événements-là.
 */
interface CivicState {
  myReports: CivicReport[];
  confirmed: Record<string, true>;
  joined: Record<string, true>;
  shared: Record<string, true>;
  history: { id: string; t: number; fr: string; ar: string; pts: number }[];
}
const KEY = "ck.civic.v2";
const EVT = "ck-civic";
// ce que l'utilisateur avait déjà fait avant (démo)
const BASE = { confirmsGiven: 12, actions: 1, shares: 1, days: 4 };

const empty: CivicState = {
  myReports: [],
  confirmed: {},
  joined: {},
  shared: {},
  history: [
    { id: "h0", t: Date.now() - 1 * 864e5, fr: "23 confirmations reçues : lampadaires éteints", ar: "23 تأكيدا : أعمدة إنارة مطفأة", pts: 23 * RULES.perConfirm },
    { id: "h1", t: Date.now() - 2 * 864e5, fr: "Signalement publié : lampadaires éteints", ar: "بلاغ منشور : أعمدة إنارة مطفأة", pts: RULES.report },
  ],
};

function load(): CivicState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    return s ? { ...empty, ...s } : empty;
  } catch {
    return empty;
  }
}
function save(s: CivicState) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
  window.dispatchEvent(new Event(EVT));
}
const log = (s: CivicState, fr: string, ar: string, pts: number): CivicState => ({
  ...s,
  history: [{ id: `h${Date.now()}`, t: Date.now(), fr, ar, pts }, ...s.history].slice(0, 40),
});

export function useCivic() {
  const [s, setS] = useState<CivicState>(load);
  useEffect(() => {
    const on = () => setS(load());
    window.addEventListener(EVT, on);
    window.addEventListener("storage", on);
    return () => { window.removeEventListener(EVT, on); window.removeEventListener("storage", on); };
  }, []);
  const set = (fn: (p: CivicState) => CivicState) => { const n = fn(load()); save(n); setS(n); };

  const allReports = [...s.myReports, ...REPORTS];
  const confirmsOf = (r: CivicReport) => r.confirmations + (s.confirmed[r.id] ? 1 : 0);
  const mine = allReports.filter((r) => r.mine);

  const stats = {
    reports: mine.length,
    confirmsReceived: mine.reduce((n, r) => n + confirmsOf(r), 0),
    confirmsGiven: BASE.confirmsGiven + Object.keys(s.confirmed).length,
    actions: BASE.actions + Object.keys(s.joined).length,
    resolved: mine.filter((r) => r.status === "resolu").length,
    shares: BASE.shares + Object.keys(s.shared).length,
    days: BASE.days,
  };
  const points = citizenPoints(stats);

  return {
    state: s,
    allReports,
    confirmsOf,
    isConfirmed: (id: string) => !!s.confirmed[id],
    isJoined: (id: string) => !!s.joined[id],
    isShared: (id: string) => !!s.shared[id],
    stats,
    points,
    addReport: (r: CivicReport) =>
      set((p) => log({ ...p, myReports: [r, ...p.myReports] }, `Signalement publié : ${r.titleFr}`, `بلاغ منشور : ${r.titleAr}`, RULES.report)),
    toggleConfirm: (r: CivicReport) =>
      set((p) => {
        const on = !p.confirmed[r.id];
        const confirmed = { ...p.confirmed };
        if (on) confirmed[r.id] = true; else delete confirmed[r.id];
        return { ...p, confirmed };
      }),
    toggleJoin: (id: string, titleFr: string, titleAr: string) =>
      set((p) => {
        const on = !p.joined[id];
        const joined = { ...p.joined };
        if (on) joined[id] = true; else delete joined[id];
        void titleFr; void titleAr;
        return { ...p, joined };
      }),
    share: (id: string, titleFr: string, titleAr: string) =>
      set((p) => { void titleFr; void titleAr; return p.shared[id] ? p : { ...p, shared: { ...p.shared, [id]: true } }; }),
  };
}
