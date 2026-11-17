import type { Post } from "../data/mockData";

/**
 * Brouillon du studio « Publier » (repris du projet UniverWin) : un seul objet pour
 * les 5 formats, validé puis converti en publication de « La Ligne ».
 */
export type DraftKind = "text" | "photo" | "deal" | "poll" | "event";

export const DRAFT_KINDS: DraftKind[] = ["text", "photo", "deal", "poll", "event"];

export const AUDIENCES = ["Mon quartier", "Ma wilaya", "Toute l'Algérie"] as const;
export type Audience = (typeof AUDIENCES)[number];

export const LIMITS = {
  text: { min: 3, max: 600 },
  caption: 600,
  alt: 160,
  business: { min: 2, max: 60 },
  offer: { min: 3, max: 80 },
  price: { min: 10, max: 1_000_000 },
  maxClaims: { min: 1, max: 1000 },
  dealDays: { min: 1, max: 30 },
  question: { min: 5, max: 140 },
  option: { max: 60 },
  options: { min: 2, max: 4 },
  pollDays: [1, 3, 7] as const,
  eventTitle: { min: 3, max: 80 },
  eventPlace: { min: 2, max: 80 },
  eventHorizonDays: 365,
} as const;

export interface PostDraft {
  kind: DraftKind;
  text: string;
  audience: Audience;
  place: string;
  image: string | null;
  imageAlt: string;
  business: string;
  offer: string;
  price: string;
  oldPrice: string;
  maxClaims: string;
  dealDays: string;
  question: string;
  options: string[];
  pollDays: (typeof LIMITS.pollDays)[number];
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  eventPlace: string;
}

export function emptyDraft(kind: DraftKind = "text"): PostDraft {
  return {
    kind,
    text: "",
    audience: "Mon quartier",
    place: "",
    image: null,
    imageAlt: "",
    business: "",
    offer: "",
    price: "",
    oldPrice: "",
    maxClaims: "50",
    dealDays: "7",
    question: "",
    options: ["", ""],
    pollDays: 3,
    eventTitle: "",
    eventDate: "",
    eventTime: "19:00",
    eventPlace: "",
  };
}

/** Le brouillon contient-il quelque chose que l'on perdrait en le vidant ? */
export function draftHasContent(d: PostDraft): boolean {
  return Boolean(
    d.text.trim() || d.image || d.business.trim() || d.offer.trim() || d.price || d.oldPrice || d.question.trim() || d.options.some((o) => o.trim()) || d.eventTitle.trim() || d.eventDate || d.eventPlace.trim(),
  );
}

export type DraftField =
  | "text"
  | "image"
  | "business"
  | "offer"
  | "price"
  | "oldPrice"
  | "maxClaims"
  | "dealDays"
  | "question"
  | "options"
  | "eventTitle"
  | "eventDate"
  | "eventTime"
  | "eventPlace";

export interface DraftError {
  fr: string;
  ar: string;
}

export type DraftErrors = Partial<Record<DraftField, DraftError>>;

const num = (s: string) => (s.trim() === "" ? NaN : Number(s.replace(/\s/g, "").replace(",", ".")));
const len = (s: string) => s.trim().length;

/** Date locale « AAAA-MM-JJ » de `now`. */
export function isoDay(now: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

function dayDiff(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split("-").map(Number);
  const [ty, tm, td] = toIso.split("-").map(Number);
  return Math.round((Date.UTC(ty!, tm! - 1, td!) - Date.UTC(fy!, fm! - 1, fd!)) / 86_400_000);
}

export function validateDraft(d: PostDraft, now: Date = new Date()): DraftErrors {
  const e: DraftErrors = {};
  const textLen = len(d.text);

  if (d.kind === "text") {
    if (textLen < LIMITS.text.min) e.text = { fr: "Écrivez au moins 3 caractères.", ar: "اكتب 3 أحرف على الأقل." };
  }
  if (d.text.length > LIMITS.text.max) e.text = { fr: "600 caractères maximum.", ar: "600 حرف كحد أقصى." };

  if (d.kind === "photo" && !d.image) e.image = { fr: "Ajoutez une photo.", ar: "أضف صورة." };

  if (d.kind === "deal") {
    if (len(d.business) < LIMITS.business.min || len(d.business) > LIMITS.business.max)
      e.business = { fr: "Nom du commerce : 2 à 60 caractères.", ar: "اسم المحل: من حرفين إلى 60 حرفاً." };
    if (len(d.offer) < LIMITS.offer.min || len(d.offer) > LIMITS.offer.max)
      e.offer = { fr: "Décrivez l'offre en 3 à 80 caractères.", ar: "صف العرض في 3 إلى 80 حرفاً." };
    const price = num(d.price);
    const old = num(d.oldPrice);
    if (!Number.isFinite(price) || price < LIMITS.price.min || price > LIMITS.price.max)
      e.price = { fr: "Prix entre 10 et 1 000 000 DA.", ar: "السعر بين 10 و1000000 دج." };
    if (!Number.isFinite(old) || old > LIMITS.price.max) e.oldPrice = { fr: "Indiquez le prix habituel.", ar: "أدخل السعر المعتاد." };
    else if (Number.isFinite(price) && old <= price) e.oldPrice = { fr: "Le prix habituel doit être supérieur au prix du bon.", ar: "يجب أن يكون السعر المعتاد أعلى من سعر القسيمة." };
    const max = num(d.maxClaims);
    if (!Number.isInteger(max) || max < LIMITS.maxClaims.min || max > LIMITS.maxClaims.max)
      e.maxClaims = { fr: "Entre 1 et 1 000 bons.", ar: "بين 1 و1000 قسيمة." };
    const days = num(d.dealDays);
    if (!Number.isInteger(days) || days < LIMITS.dealDays.min || days > LIMITS.dealDays.max)
      e.dealDays = { fr: "Durée de 1 à 30 jours.", ar: "المدة من يوم إلى 30 يوماً." };
  }

  if (d.kind === "poll") {
    if (len(d.question) < LIMITS.question.min || len(d.question) > LIMITS.question.max)
      e.question = { fr: "Question de 5 à 140 caractères.", ar: "سؤال من 5 إلى 140 حرفاً." };
    const opts = d.options.map((o) => o.trim()).filter(Boolean);
    const unique = new Set(opts.map((o) => o.toLowerCase()));
    if (opts.length < LIMITS.options.min) e.options = { fr: "Proposez au moins 2 réponses.", ar: "اقترح إجابتين على الأقل." };
    else if (opts.length > LIMITS.options.max) e.options = { fr: "4 réponses maximum.", ar: "4 إجابات كحد أقصى." };
    else if (unique.size !== opts.length) e.options = { fr: "Deux réponses sont identiques.", ar: "هناك إجابتان متطابقتان." };
    else if (opts.some((o) => o.length > LIMITS.option.max)) e.options = { fr: "60 caractères maximum par réponse.", ar: "60 حرفاً كحد أقصى لكل إجابة." };
  }

  if (d.kind === "event") {
    if (len(d.eventTitle) < LIMITS.eventTitle.min || len(d.eventTitle) > LIMITS.eventTitle.max)
      e.eventTitle = { fr: "Titre de 3 à 80 caractères.", ar: "عنوان من 3 إلى 80 حرفاً." };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.eventDate)) e.eventDate = { fr: "Choisissez une date.", ar: "اختر تاريخاً." };
    else {
      const diff = dayDiff(isoDay(now), d.eventDate);
      if (diff < 0) e.eventDate = { fr: "La date est déjà passée.", ar: "هذا التاريخ قد مضى." };
      else if (diff > LIMITS.eventHorizonDays) e.eventDate = { fr: "Au plus tard dans un an.", ar: "في غضون سنة كحد أقصى." };
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(d.eventTime)) e.eventTime = { fr: "Heure invalide.", ar: "ساعة غير صالحة." };
    if (len(d.eventPlace) < LIMITS.eventPlace.min || len(d.eventPlace) > LIMITS.eventPlace.max)
      e.eventPlace = { fr: "Indiquez le lieu (2 à 80 caractères).", ar: "حدد المكان (من حرفين إلى 80 حرفاً)." };
  }

  return e;
}

const MONTHS = ["JANV", "FÉVR", "MARS", "AVR", "MAI", "JUIN", "JUIL", "AOÛT", "SEPT", "OCT", "NOV", "DÉC"];
const WEEKDAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

/** « 19:30 » → « 19 h 30 », « 20:00 » → « 20 h ». */
export function frTime(hhmm: string): string {
  const [h, m] = hhmm.split(":");
  return m === "00" ? `${Number(h)} h` : `${Number(h)} h ${m}`;
}

export const PUBLISH_POINTS = 10;

interface Author { name: string; role: string; levelNumber: number; levelTitleFr: string; levelTitleAr: string; originWilayaCode: string; originWilayaName: string; commune: string }

/** Convertit un brouillon valide en publication du fil. */
export function draftToPost(d: PostDraft, u: Author): Post {
  const ts = Date.now();
  const wil = `${u.originWilayaCode} - ${u.originWilayaName}`;
  const base: Post = {
    id: `me-${ts}`,
    authorId: "me",
    authorName: u.name,
    authorRole: u.role,
    authorLevel: { levelNumber: u.levelNumber, titleFr: u.levelTitleFr, titleAr: u.levelTitleAr },
    wilayaOrigin: u.originWilayaCode,
    currentWilaya: wil,
    isBerrani: false,
    timeAgo: `À l'instant · ${d.place || u.commune}`,
    contentFr: d.text.trim(),
    contentAr: d.text.trim(),
    type: "standard",
    reactions: {},
    commentsCount: 0,
    sharesCount: 0,
    coffeeTipsDA: 0,
    comments: [],
  };
  if (d.kind === "photo" && d.image) base.images = [d.image];
  if (d.kind === "deal") {
    const price = Number(d.price), old = Number(d.oldPrice);
    const exp = new Date(ts + Number(d.dealDays) * 86_400_000);
    base.type = "deal_promo";
    base.dealRef = {
      id: `deal-${ts}`, businessName: d.business.trim(), businessId: "biz-1",
      titleFr: d.offer.trim(), titleAr: d.offer.trim(),
      discount: `-${Math.round((1 - price / old) * 100)}%`,
      originalPrice: old, dealPrice: price, creatorCommissionDA: 0,
      claimedCount: 0, maxCount: Number(d.maxClaims),
      wilaya: wil, quartier: d.place || u.commune, category: "commerce", expiryDate: isoDay(exp),
    };
    if (!base.contentFr) base.contentFr = base.contentAr = `${d.offer.trim()} chez ${d.business.trim()}`;
  }
  if (d.kind === "poll") {
    const q = d.question.trim();
    base.contentFr = base.contentAr = base.contentFr ? `${q}\n${base.contentFr}` : q;
    base.poll = {
      options: d.options.map((o) => o.trim()).filter(Boolean).map((o) => ({ fr: o, ar: o, votes: 0 })),
      endsFr: d.pollDays === 1 ? "fin dans 1 jour" : `fin dans ${d.pollDays} jours`,
    };
  }
  if (d.kind === "event") {
    const [y, m, day] = d.eventDate.split("-").map(Number);
    const dt = new Date(y!, m! - 1, day!);
    base.event = {
      titleFr: d.eventTitle.trim(), titleAr: d.eventTitle.trim(),
      day: String(day), month: MONTHS[m! - 1]!,
      whenFr: `${WEEKDAYS[dt.getDay()]} · ${frTime(d.eventTime)}`,
      placeFr: d.eventPlace.trim(), going: 0,
    };
    if (!base.contentFr) base.contentFr = base.contentAr = d.eventTitle.trim();
  }
  return base;
}
