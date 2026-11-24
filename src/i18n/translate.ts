import EN from "./en.json";

/**
 * Anglais : le site est écrit en français (et en arabe). En mode anglais, on traduit
 * à l'affichage les textes français de toute la page grâce au dictionnaire en.json
 * (texte français → texte anglais). Les dates et quelques formules courantes
 * (« Il y a 3 h », « Secteur Oran »…) sont traduites par des règles.
 */
const dict = new Map<string, string>(Object.entries(EN as Record<string, string>));
const lower = new Map<string, string>();
dict.forEach((v, k) => lower.set(k.toLowerCase(), v));

// clés avec « # » (parties variables : nombres, noms…)
const patterns: [RegExp, string][] = [];
dict.forEach((v, k) => {
  if (!k.includes("#")) return;
  const re = "^" + k.split("#").map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)") + "$";
  patterns.push([new RegExp(re, "i"), v]);
});

const MONTHS: [RegExp, string][] = [
  [/\bjanv(?:ier|\.)?/gi, "Jan"], [/\bfévr(?:ier|\.)?/gi, "Feb"], [/\bmars\b/gi, "Mar"], [/\bavr(?:il|\.)?/gi, "Apr"],
  [/\bmai\b/gi, "May"], [/\bjuin\b/gi, "Jun"], [/\bjuil(?:let|\.)?/gi, "Jul"], [/\baoût\b/gi, "Aug"],
  [/\bsept(?:embre|\.)?/gi, "Sep"], [/\boct(?:obre|\.)?/gi, "Oct"], [/\bnov(?:embre|\.)?/gi, "Nov"], [/\bdéc(?:embre|\.)?/gi, "Dec"],
];
const DAYS: [RegExp, string][] = [
  [/\blundi\b/gi, "Monday"], [/\bmardi\b/gi, "Tuesday"], [/\bmercredi\b/gi, "Wednesday"], [/\bjeudi\b/gi, "Thursday"],
  [/\bvendredi\b/gi, "Friday"], [/\bsamedi\b/gi, "Saturday"], [/\bdimanche\b/gi, "Sunday"],
];
const looksLikeDate = /\d{1,2}\s+(janv|févr|mars|avr|mai|juin|juil|août|sept|oct|nov|déc)|(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\s+\d/i;

const RULES: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^secteur (.+)$/i, (m) => `${m[1]} sector`],
  [/^il y a (\d+)\s*(min|h|j|sem)$/i, (m) => `${m[1]} ${({ min: "min", h: "h", j: "d", sem: "wk" } as Record<string, string>)[m[2].toLowerCase()]} ago`],
  [/^dans (\d+) jours?$/i, (m) => `In ${m[1]} days`],
  [/^n°\s?(\d+) sur (\d+)$/i, (m) => `No. ${m[1]} of ${m[2]}`],
  [/^(\d+) (lieux|quartiers|institutions|prospects|pages|recrues|échéances|commerces|abonnés|membres)$/i, (m) => `${m[1]} ${({ lieux: "places", quartiers: "neighbourhoods", institutions: "institutions", prospects: "prospects", pages: "pages", recrues: "recruits", "échéances": "deadlines", commerces: "shops", "abonnés": "followers", membres: "members" } as Record<string, string>)[m[2].toLowerCase()]}`],
];

const memo = new Map<string, string>();
const isUpper = (s: string) => s === s.toUpperCase() && s !== s.toLowerCase();

/** Traduction exacte, règles et motifs (sans découpage). */
function direct(s: string): string | null {
  const hit = dict.get(s);
  if (hit !== undefined) return hit;
  const lo = lower.get(s.toLowerCase());
  if (lo !== undefined) return isUpper(s) ? lo.toUpperCase() : lo;
  for (const [re, fn] of RULES) {
    const m = s.match(re);
    if (m) { const r = fn(m); return isUpper(s) ? r.toUpperCase() : r; }
  }
  if (s.length < 220) {
    for (const [re, v] of patterns) {
      const m = s.match(re);
      if (m) { let i = 1; return v.replace(/#/g, () => { const g = m[i++] ?? ""; return dict.get(g) ?? g; }); }
    }
  }
  // « 4 quartiers à couvrir » : nombre en tête + texte connu
  const num = s.match(/^([\d\s.,]*\d)\s+(.+)$/);
  if (num) { const rest = dict.get(num[2]) ?? lower.get(num[2].toLowerCase()); if (rest !== undefined) return `${num[1]} ${rest}`; }
  return null;
}

function core(s: string): string {
  const d = direct(s);
  if (d !== null) return d;
  // « A · B · C » : on traduit les morceaux, en regroupant le plus long morceau connu
  if (s.includes(" · ")) {
    const seg = s.split(" · ");
    const out: string[] = [];
    let i = 0;
    while (i < seg.length) {
      let done = false;
      for (let j = seg.length; j > i; j--) {
        const cand = seg.slice(i, j).join(" · ");
        const t = direct(cand);
        if (t !== null) { out.push(t); i = j; done = true; break; }
      }
      if (!done) { out.push(dateish(seg[i])); i++; }
    }
    return out.join(" · ");
  }
  return dateish(s);
}

function dateish(s: string): string {
  if (looksLikeDate.test(s)) {
    let r = s;
    for (const [re, v] of MONTHS) r = r.replace(re, v);
    for (const [re, v] of DAYS) r = r.replace(re, v);
    return r.replace(/\sà\s/g, " at ");
  }
  return s;
}

/** Traduit un texte français en anglais (inchangé si inconnu). */
export function toEnglish(text: string): string {
  if (!text || !/[A-Za-zÀ-ÿ]/.test(text)) return text;
  const cached = memo.get(text);
  if (cached !== undefined) return cached;
  const lead = text.match(/^\s*/)![0];
  const trail = text.match(/\s*$/)![0];
  const body = text.trim().replace(/\s+/g, " ");
  const out = lead + core(body) + trail;
  if (memo.size > 20000) memo.clear();
  memo.set(text, out);
  return out;
}

/* ------------------------------------------------------------------ */
/* Traduction en direct du DOM                                          */
/* ------------------------------------------------------------------ */
const ATTRS = ["placeholder", "title", "aria-label", "alt"];
const SKIP = "script,style,code,pre,textarea,[contenteditable=''],[contenteditable='true'],[data-no-tr],.notranslate";
const textOrig = new Map<Text, string>();
const textMine = new WeakMap<Text, string>();
const attrOrig = new Map<Element, Record<string, string>>();
const attrMine = new WeakMap<Element, Record<string, string>>();
let observer: MutationObserver | null = null;

const skipped = (el: Element | null) => !el || !!el.closest(SKIP);

function doText(n: Text) {
  const v = n.nodeValue;
  if (!v || !v.trim() || textMine.get(n) === v) return;
  if (skipped(n.parentElement)) return;
  const t = toEnglish(v);
  if (t === v) { textOrig.delete(n); return; }
  textOrig.set(n, v);
  textMine.set(n, t);
  n.nodeValue = t;
}
function doAttrs(el: Element) {
  if (skipped(el)) return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (!v) continue;
    const mine = attrMine.get(el);
    if (mine && mine[a] === v) continue;
    const t = toEnglish(v);
    if (t === v) continue;
    const orig = attrOrig.get(el) || {};
    orig[a] = v; attrOrig.set(el, orig);
    const m = mine || {}; m[a] = t; attrMine.set(el, m);
    el.setAttribute(a, t);
  }
}
function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) { doText(root as Text); return; }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (skipped(el)) return;
  doAttrs(el);
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n: Node | null = tw.nextNode();
  while (n) {
    if (n.nodeType === Node.TEXT_NODE) doText(n as Text);
    else doAttrs(n as Element);
    n = tw.nextNode();
  }
}
function prune() {
  if (textOrig.size > 30000) textOrig.forEach((_, n) => { if (!n.isConnected) textOrig.delete(n); });
  if (attrOrig.size > 10000) attrOrig.forEach((_, el) => { if (!el.isConnected) attrOrig.delete(el); });
}

export function startEnglish() {
  if (observer) return;
  walk(document.body);
  observer = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "characterData") doText(r.target as Text);
      else if (r.type === "attributes") doAttrs(r.target as Element);
      else r.addedNodes.forEach(walk);
    }
    prune();
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

export function stopEnglish() {
  if (!observer) return;
  observer.disconnect();
  observer = null;
  textOrig.forEach((orig, n) => { if (n.isConnected && textMine.get(n) === n.nodeValue) n.nodeValue = orig; });
  attrOrig.forEach((orig, el) => {
    if (!el.isConnected) return;
    const mine = attrMine.get(el) || {};
    for (const a in orig) if (el.getAttribute(a) === mine[a]) el.setAttribute(a, orig[a]);
  });
  textOrig.clear();
  attrOrig.clear();
}
