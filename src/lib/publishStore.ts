import { useSyncExternalStore } from "react";
import type { DraftKind } from "./postDraft";

/** Ouverture du studio « Publier » depuis n'importe où (menu, bouton +, zone de publication du fil). */
interface PublishState { open: boolean; kind?: DraftKind; text?: string; seq: number }
let st: PublishState = { open: false, seq: 0 };
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export function openPublish(kind?: DraftKind, text?: string) { st = { open: true, kind, text, seq: st.seq + 1 }; emit(); }
export function closePublish() { st = { ...st, open: false }; emit(); }
export function usePublishState() {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => st, () => st);
}
