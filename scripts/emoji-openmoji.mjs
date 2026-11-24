// Adapte le catalogue OpenMoji à la palette chakayen? (style des badges).
// Usage : node scripts/emoji-openmoji.mjs <dossier des SVG couleur> <chemin de openmoji.json>
// - recolore (contour noir → bleu nuit, plus épais ; jaunes, rouges, bleus… → nos teintes)
// - ne touche pas aux emojis déjà dessinés à la main (public/emoji/u)
// - écrit public/emoji/u/<codepoints>.svg et src/data/emojiExtra.json
import fs from "node:fs";
import path from "node:path";
const [, , svgDir, jsonPath] = process.argv;
if (!svgDir || !jsonPath) { console.error("Usage : node scripts/emoji-openmoji.mjs <dossier svg> <openmoji.json>"); process.exit(1); }
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const OUT = path.join(ROOT, "public", "emoji", "u");
const DRAWN = new Set(fs.readdirSync(OUT).map((f) => f.replace(/\.svg$/, "")));
const PAL = {
  "#000000": "#0D3A6C", "#000": "#0D3A6C", "#3F3F3F": "#1B2433",
  "#FCEA2B": "#F6CF6B", "#F1B31C": "#E9B44C", "#FFF": "#FFFFFF",
  "#EA5A47": "#D9412E", "#D22F27": "#C0392B", "#FFA7C0": "#FF8FA3", "#E67A94": "#E8607E",
  "#92D3F5": "#9CC9EE", "#61B2E4": "#5FA8F0", "#1E50A0": "#1559A0",
  "#B1CC33": "#8FCB5C", "#5C9E31": "#2E8C74", "#F4AA41": "#F9A43A", "#E27022": "#F47249",
  "#A57939": "#A0673A", "#6A462F": "#6B4428", "#B399C8": "#A78BFA", "#8967AA": "#8B5CF6",
};
const GROUP = {
  "smileys-emotion": "smileys", "people-body": "gestes", "animals-nature": "nature & nourriture", "food-drink": "nature & nourriture",
  "travel-places": "voyages", "activities": "activités", "objects": "fête & objets", "symbols": "symboles", "flags": "drapeaux",
};
const recolor = (svg) => svg
  .replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, (c) => PAL[c.toUpperCase()] ?? c)
  .replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${(parseFloat(w) * 1.35).toFixed(2)}"`);
const data = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
const list = [];
let n = 0;
for (const e of data) {
  if (!GROUP[e.group]) continue;                  // extras OpenMoji non standard : ignorés
  if (/1F3F[B-F]/.test(e.hexcode)) continue;       // variantes de couleur de peau : restent natives
  const file = e.hexcode.toLowerCase().split("-").filter((h) => h !== "fe0f").join("-");
  if (!DRAWN.has(file)) {
    const src = path.join(svgDir, `${e.hexcode}.svg`);
    if (!fs.existsSync(src)) continue;
    fs.writeFileSync(path.join(OUT, `${file}.svg`), recolor(fs.readFileSync(src, "utf8")));
    n++;
  }
  list.push({ ch: e.emoji, file, fr: e.annotation, cat: GROUP[e.group] });
}
fs.writeFileSync(path.join(ROOT, "src", "data", "emojiExtra.json"), JSON.stringify(list));
console.log(`${n} emojis adaptés, ${list.length} au catalogue.`);
