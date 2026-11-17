import { useSyncExternalStore } from "react";

/**
 * Petit stockage de démonstration partagé entre les pages (gardé sur l'appareil) :
 * transactions ajoutées, retraits du mois, panier, commandes, signalements, votes,
 * groupes rejoints, missions suivies… Le solde et les points restent dans AppContext.
 */
export type TxKind = "gain" | "depense" | "retrait" | "conversion";
export interface DemoTx { id: string; label: string; labelAr: string; detail: string; amount: number; kind: TxKind }
export interface OrderLine { productId: string; name: string; shop: string; qty: number; price: number; img?: string }
export interface Order {
  id: string; at: number; lines: OrderLine[]; total: number;
  confirmedAt?: number; rating?: number; dispute?: { reason: string; text: string; at: number };
}
export interface Report { id: string; at: number; cat: string; text: string; place: string; step: number }
export interface GroupReply { id: string; author: string; text: string; at: number }

interface DemoState {
  withdrawnThisMonth: number;
  extraTx: DemoTx[];
  cart: Record<string, number>;
  orders: Order[];
  reports: Report[];
  budgetVotes: Record<string, boolean>;
  joinedGroups: Record<string, boolean>;
  groupPosts: Record<string, { id: string; author: string; text: string; at: number; replies: GroupReply[] }[]>;
  going: Record<string, boolean>;
  threadReplies: Record<string, GroupReply[]>;
  likedThreads: Record<string, boolean>;
  missions: Record<string, "rejointe" | "envoyee" | "validee">;
}

const KEY = "ck.demo.v1";
const DAY = 86400000;
const seed: DemoState = {
  withdrawnThisMonth: 5000,
  extraTx: [],
  cart: {},
  orders: [
    { id: "UW-7K2Q", at: Date.now() - 3 * DAY, total: 3500, lines: [{ productId: "miel", name: "Miel de jujubier 500 g", shop: "Souk Bio Mitidja", qty: 1, price: 3500 }] },
    { id: "UW-4R9A", at: Date.now() - 12 * DAY, total: 2400, confirmedAt: Date.now() - 9 * DAY, rating: 5, lines: [{ productId: "chargeur", name: "Chargeur rapide 33W", shop: "TechZone DZ", qty: 1, price: 2400 }] },
  ],
  reports: [
    { id: "R-1042", at: Date.now() - 4 * DAY, cat: "Éclairage", text: "Candélabre éteint au rond-point 8 Mai", place: "Rond-point 8 Mai", step: 2 },
  ],
  budgetVotes: {},
  joinedGroups: { g1: true },
  groupPosts: {},
  going: {},
  threadReplies: {},
  likedThreads: {},
  missions: {},
};

let state: DemoState = (() => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...seed, ...JSON.parse(raw) };
  } catch {}
  return seed;
})();
const subs = new Set<() => void>();
function emit() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  subs.forEach((f) => f());
}
export function setDemo(fn: (s: DemoState) => Partial<DemoState>) {
  state = { ...state, ...fn(state) };
  emit();
}
export function getDemo() { return state; }
export function useDemo<T>(sel: (s: DemoState) => T): T {
  return useSyncExternalStore(
    (cb) => { subs.add(cb); return () => subs.delete(cb); },
    () => sel(state),
    () => sel(state),
  );
}
export function addTx(t: Omit<DemoTx, "id">) {
  setDemo((s) => ({ extraTx: [{ ...t, id: "x" + Date.now() }, ...s.extraTx] }));
}

/* ---- règles du portefeuille (reprises du projet UniverWin) ---- */
export const POINT_RATE_DA = 1.5;
export const MIN_CONVERSION_PTS = 100;
export const MONTHLY_CAP_DA = 50000;
export const RECHARGE_MIN = 100;
export const RECHARGE_MAX = 50000;
export const WITHDRAW_MIN = 500;
export const pointsToDA = (p: number) => (p > 0 ? Math.floor(p * POINT_RATE_DA) : 0);

/* ---- commandes : étapes de livraison (démo accélérée) ---- */
export const ORDER_STEPS = [
  { id: "payee", fr: "Payée", ar: "مدفوعة" },
  { id: "preparee", fr: "Préparée", ar: "قيد التحضير" },
  { id: "expediee", fr: "Expédiée", ar: "تم الشحن" },
  { id: "livree", fr: "Livrée", ar: "تم التسليم" },
] as const;
const STEP_DELAYS_S = [0, 15, 45, 90];
export function orderStage(o: Order, now: number) {
  const el = (now - o.at) / 1000;
  let st = 0;
  STEP_DELAYS_S.forEach((d, i) => { if (el >= d) st = i; });
  return st;
}
export type OrderState = "en-cours" | "a-confirmer" | "litige" | "terminee";
export function orderState(o: Order, now: number): OrderState {
  if (o.confirmedAt) return "terminee";
  if (o.dispute) return "litige";
  return orderStage(o, now) >= 3 ? "a-confirmer" : "en-cours";
}
export const DISPUTE_REASONS = [
  { id: "non-recu", fr: "Colis non reçu", ar: "لم أستلم الطرد" },
  { id: "endommage", fr: "Article endommagé", ar: "منتج تالف" },
  { id: "non-conforme", fr: "Non conforme à la fiche", ar: "غير مطابق للوصف" },
];
export const newOrderId = () => `UW-${Date.now().toString(36).slice(-4).toUpperCase()}`;
export const fmtDA = (n: number) => `${Math.abs(Math.round(n)).toLocaleString("fr-FR")} DA`;
