import React from "react";
import { BASE_BY_KEY, CUSTOM_BY_CODE, baseSrc, customSrc, emojiKey, twemojiFile } from "../../data/emojiSet";

/**
 * Affiche un texte en remplaçant :
 *  - les codes « :code: » des emojis maison par leur dessin ;
 *  - tous les emojis Unicode par notre version (même rendu sur Android, iPhone et ordinateur),
 *    variantes de couleur de peau comprises ; si un fichier manque, l'emoji natif de l'appareil reprend la main.
 * Un message fait seulement de 1 à 3 emojis s'affiche en grand.
 */
const seg: { segment(s: string): Iterable<{ segment: string }> } | null =
  typeof Intl !== "undefined" && "Segmenter" in Intl ? new (Intl as any).Segmenter("fr", { granularity: "grapheme" }) : null;
const graphemes = (s: string) => (seg ? Array.from(seg.segment(s), (x) => x.segment) : Array.from(s));
const isEmojiLike = (g: string) => /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(g);

type Part = { t: "txt"; v: string } | { t: "img"; src: string; alt: string; native?: string };

export function parseEmojiText(text: string): Part[] {
  const out: Part[] = [];
  const push = (v: string) => { const last = out[out.length - 1]; if (last && last.t === "txt") last.v += v; else out.push({ t: "txt", v }); };
  const chunks = text.split(/(:[a-z0-9_]+:)/g);
  for (const c of chunks) {
    const m = /^:([a-z0-9_]+):$/.exec(c);
    if (m && CUSTOM_BY_CODE[m[1]]) { out.push({ t: "img", src: customSrc(m[1]), alt: CUSTOM_BY_CODE[m[1]].fr }); continue; }
    for (const g of graphemes(c)) {
      const hit = BASE_BY_KEY[emojiKey(g)];
      if (hit) out.push({ t: "img", src: baseSrc(hit.file), alt: g });
      else if (isEmojiLike(g)) out.push({ t: "img", src: baseSrc(twemojiFile(g)), alt: g, native: g });
      else push(g);
    }
  }
  return out;
}

export const EmojiText: React.FC<{ text: string; className?: string; bigAlone?: boolean }> = ({ text, className = "", bigAlone = true }) => {
  const parts = parseEmojiText(text);
  const onlyEmoji = parts.every((p) => p.t === "img" || !p.v.trim());
  const count = parts.filter((p) => p.t === "img").length;
  const big = bigAlone && onlyEmoji && count > 0 && count <= 3;
  return (
    <span className={`ck-etext ${big ? "is-big" : ""} ${className}`}>
      {parts.map((p, i) =>
        p.t === "txt" ? <React.Fragment key={i}>{p.v}</React.Fragment>
        : <img key={i} src={p.src} alt={p.alt} title={p.alt} className="ck-ei" draggable={false}
            onError={p.native ? (e) => { const s = document.createElement("span"); s.className = "ck-enative"; s.textContent = p.native!; e.currentTarget.replaceWith(s); } : undefined} />
      )}
    </span>
  );
};
export default EmojiText;
