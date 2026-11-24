import { useSyncExternalStore } from "react";

/**
 * Données de démonstration des espaces mandat (gardées sur l'appareil).
 * Le site est statique : tout ce qui est créé ici (tickets, arrêts, supports, comptes…)
 * reste dans le navigateur.
 */
export type PlaceStatus = "a_prospecter" | "en_cours" | "refus" | "a_rejoint";
export interface AddedPlace { id: string; name: string; cat: string; type: string; zone: string; sector: string; status: PlaceStatus; lng: number; lat: number; address?: string; contact?: string; phone?: string; note?: string }
export interface StatusChange { id: string; placeId: string; name: string; from: PlaceStatus; to: PlaceStatus; at: number }
export interface Ticket { id: string; mandat: string; cat: string; subject: string; msg: string; at: number; closed?: boolean; files: number }
export interface Stop { id: string; date: string; who: string; label: string; place: string; time?: string; note?: string; lat?: number; lng?: number; done?: boolean }
export type SupportStatus = "brouillon" | "revue" | "vise" | "publie" | "remplace" | "retire";
export interface Support { id: string; code: string; lang: "fr" | "ar"; title: string; summary: string; family: string; audiences: string[]; type: string; version: string; status: SupportStatus; author: string; at: number; files: number; shareable: boolean; fileNames?: Record<string, string>; review?: string; twin?: string; history: { at: number; fr: string; ar: string }[] }
export interface Account { id: string; name: string; kind: string; zone?: string; contact: string; phone?: string; at: number }
export interface Opportunity { id: string; account: string; title: string; amount: number; stage: number; at: number; won?: boolean }
export interface Proposal { id: string; opportunity?: string; account: string; title: string; amount: number; at: number; status: "brouillon" | "a_viser" | "envoyee" }
export interface Campaign { id: string; name: string; opportunity?: string; account: string; budget: number; start: string; end: string; status: "brouillon" | "en_cours" | "terminee" | "annulee" }
export interface Visit { id: string; zone: string; object: string; who: string; at: string; note: string; status: "prevue" | "faite" | "annulee" }
export interface Invitation { id: string; mandat: string; role: string; territory: string; email: string; at: number; status: "attente" | "utilisee" | "expiree" | "annulee"; link: string }
export interface Convention { id: string; institution: string; model: string; object: string; start: string; end: string; status: string; at: number }

interface EspaceState {
  placeStatus: Record<string, PlaceStatus>;
  added: AddedPlace[];
  changes: StatusChange[];
  tickets: Ticket[];
  stops: Stop[];
  supports: Support[];
  pinned: Record<string, boolean>;
  excluded: Record<string, boolean>;
  tourConsent: boolean;
  tourOn: boolean;
  accounts: Account[];
  opportunities: Opportunity[];
  proposals: Proposal[];
  campaigns: Campaign[];
  visits: Visit[];
  invitations: Invitation[];
  conventions: Convention[];
  notif: Record<string, boolean>;
}

const KEY = "ck.espace.v2";
const DAY = 86400000;
const today = () => new Date().toISOString().slice(0, 10);

const seed: EspaceState = {
  placeStatus: {},
  added: [],
  changes: [],
  tickets: [],
  stops: [
    { id: "s1", date: today(), who: "Amine Rezgui", label: "Pizzeria GAIA", place: "Aïn El Turk", time: "10:00" },
    { id: "s2", date: today(), who: "Amine Rezgui", label: "Boulangerie El Feth", place: "Aïn El Turk", time: "11:30" },
    { id: "s3", date: today(), who: "Amine Rezgui", label: "Hôtel Chems", place: "Aïn El Turk", time: "15:00" },
  ],
  supports: [
    { id: "sp1", code: "SUPP1", lang: "fr", title: "Support Test", summary: "Test", family: "Pilotage", audiences: ["Responsable régional", "Responsable secteur", "Commercial grands comptes", "Point relais", "Usager", "PME", "Sponsor", "Créateur"], type: "PDF", version: "1.0", status: "brouillon", author: "Admin", at: Date.UTC(2026, 10, 18), files: 0, shareable: false, history: [{ at: Date.UTC(2026, 10, 18), fr: "Version créée", ar: "تم إنشاء النسخة" }] },
    { id: "sp2", code: "TEST", lang: "fr", title: "Support", summary: "Kit de recrutement des ambassadeurs.", family: "Recrutement", audiences: ["Ambassadeur terrain"], type: "Vidéo courte", version: "1.0", status: "brouillon", author: "IbrahimElkhalil Benyahia", at: Date.UTC(2026, 9, 27), files: 0, shareable: true, history: [{ at: Date.UTC(2026, 9, 27), fr: "Version créée", ar: "تم إنشاء النسخة" }] },
    { id: "sp3", code: "AMN31", lang: "fr", title: "Test a", summary: "Argumentaire pour les commerçants.", family: "Commerce", audiences: ["Commercial proximité", "Commerçant"], type: "PowerPoint", version: "1.0", status: "brouillon", author: "Amina Ahbod", at: Date.UTC(2026, 10, 22), files: 0, shareable: false, history: [{ at: Date.UTC(2026, 10, 22), fr: "Version créée", ar: "تم إنشاء النسخة" }] },
  ],
  pinned: {},
  excluded: {},
  tourConsent: false,
  tourOn: false,
  accounts: [],
  opportunities: [],
  proposals: [],
  campaigns: [],
  visits: [],
  invitations: [],
  conventions: [],
  notif: { matin: true, invite: true },
};

let state: EspaceState = (() => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...seed, ...JSON.parse(raw) };
  } catch {}
  return seed;
})();
const subs = new Set<() => void>();
const emit = () => {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  subs.forEach((f) => f());
};
export function setEspace(fn: (s: EspaceState) => Partial<EspaceState>) {
  state = { ...state, ...fn(state) };
  emit();
}
export function useEspace(): EspaceState {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => state, () => state);
}
export const uid = (p = "") => p + Math.random().toString(36).slice(2, 8).toUpperCase();
export const DAY_MS = DAY;
