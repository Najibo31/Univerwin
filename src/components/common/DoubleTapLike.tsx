import React, { useRef, useState } from "react";
import { useApp } from "../../context/AppContext";
import { ReactionIcon } from "./ReactionIcon";

/**
 * Carte de publication : sur écran tactile, un double tap ajoute la réaction
 * « Ya3tik saha » (sans jamais la retirer, comme le « j'aime » d'Instagram)
 * et fait apparaître la réaction à l'endroit du tap.
 */
const LIKE_ID = "ya3tik_saha";
const DELAY = 300; // ms entre deux taps
const SLOP = 30; // px de tolérance entre deux taps

type Burst = { key: number; x: number; y: number };

interface Props extends React.HTMLAttributes<HTMLElement> {
  postId: string;
  userReaction?: string;
  as?: "article" | "div";
}

export const DoubleTapLike: React.FC<Props> = ({ postId, userReaction, as = "article", className = "", children, ...rest }) => {
  const { reactToPost } = useApp();
  const last = useRef<{ t: number; x: number; y: number } | null>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);

  const onTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    rest.onTouchEnd?.(e);
    if (e.changedTouches.length !== 1) return;
    // pas sur les boutons, liens, champs ou sondages
    if ((e.target as HTMLElement).closest("button, a, input, textarea, select, label, [role='button'], [data-no-dbltap]")) {
      last.current = null;
      return;
    }
    const tch = e.changedTouches[0];
    const now = Date.now();
    const prev = last.current;
    if (prev && now - prev.t < DELAY && Math.abs(tch.clientX - prev.x) < SLOP && Math.abs(tch.clientY - prev.y) < SLOP) {
      last.current = null;
      e.preventDefault(); // évite le zoom du double tap
      if (userReaction !== LIKE_ID) reactToPost(postId, LIKE_ID);
      const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const b = { key: now, x: tch.clientX - box.left, y: tch.clientY - box.top };
      setBursts((l) => [...l, b]);
      window.setTimeout(() => setBursts((l) => l.filter((o) => o.key !== b.key)), 800);
      if (navigator.vibrate) navigator.vibrate(12);
      return;
    }
    last.current = { t: now, x: tch.clientX, y: tch.clientY };
  };

  const Tag = as as any;
  return (
    <Tag {...rest} className={`dt-host ${className}`} onTouchEnd={onTouchEnd}>
      {children}
      {bursts.map((b) => (
        <span key={b.key} className="dt-burst" style={{ left: b.x, top: b.y }} aria-hidden="true">
          <ReactionIcon id={LIKE_ID} size={64} />
        </span>
      ))}
    </Tag>
  );
};
