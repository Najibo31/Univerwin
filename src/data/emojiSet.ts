/**
 * Jeu d'emojis chakayen? (01/12, v2) — base Twemoji 17 (CC-BY 4.0) modernisée façon Apple / Android récents :
 * volume en dégradés, visages jaune-ambre avec reflet, traits brun chaud (scripts/emoji/modern.py).
 * Formes d'origine conservées, fond transparent, chaque emoji tient dans son cadre 36×36.
 * - CUSTOM : nos emojis algériens « :code: », redessinés d'après les images de référence, même style
 *   (scripts/emoji/dz.py) ; toujours en premier dans la palette.
 * - BASE (emojiExtra.json) : tout le catalogue, noms FR/EN et catégories (scripts/_tmp/emoji : générateurs).
 * Fichiers : /public/emoji/dz/<code>.svg et /public/emoji/u/<codepoints>.svg (nom Twemoji).
 * Crédit obligatoire : « Emojis basés sur Twemoji (jdecked/twemoji), © Twitter, Inc. et contributeurs, CC-BY 4.0 ».
 */
import EXTRA from "./emojiExtra.json";
export interface CustomEmoji { code: string; fr: string; ar: string; keys: string }
export interface BaseEmoji { ch: string; file: string; fr: string; en?: string; cat: string }
export const CUSTOM_EMOJIS: CustomEmoji[] = [
  { code: "ya3tik_saha", fr: "Ya3tik saha", ar: "يعطيك الصحة", keys: "merci bravo saha" },
  { code: "hbel", fr: "Hbel !", ar: "هبل", keys: "fou génial incroyable" },
  { code: "hhhh", fr: "Hhhhh", ar: "ههههه", keys: "rire mdr lol" },
  { code: "ya_hasra", fr: "Ya hasra", ar: "يا حسرة", keys: "nostalgie souvenir" },
  { code: "wach_hada", fr: "Wach hada ?!", ar: "واش هذا", keys: "surprise quoi" },
  { code: "nervi", fr: "Nervi", ar: "نرفي", keys: "énervé colère" },
  { code: "m3ak", fr: "M3ak", ar: "معاك", keys: "avec toi soutien" },
  { code: "rani_jay", fr: "Rani jay", ar: "راني جاي", keys: "j’arrive venir" },
  { code: "dz", fr: "Emoji DZ", ar: "عض اللسان", keys: "dz menace tu vas voir langue" },
  { code: "claquette", fr: "La claquette", ar: "الشلاكة", keys: "claquette maman chancla" },
  { code: "ma3jbnich", fr: "Ma3jbnich", ar: "ما عجبنيش", keys: "pas aimé pouce bas" },
  { code: "tahya_djazair", fr: "Tahya Djazaïr", ar: "تحيا الجزائر", keys: "algérie drapeau dz" },
  { code: "cheh", fr: "Cheh !", ar: "شح", keys: "cheh bien fait" },
  { code: "boss", fr: "Le boss", ar: "الباطرون", keys: "boss roi argent flex couronne" },
  { code: "chouf", fr: "Chouf", ar: "شوف", keys: "lunettes regarde méfiant" },
  { code: "mlih", fr: "Mlih", ar: "مليح", keys: "ok bien clin d’œil" },
  { code: "fauche", fr: "Fauché", ar: "مفلس", keys: "poche vide pas d’argent drahem" },
  { code: "chak", fr: "Chak ?", ar: "شاك", keys: "méfiant sourcil doute" },
  { code: "side_eye", fr: "Regard en coin", ar: "نظرة جانبية", keys: "regard côté méfiant" },
  { code: "khalini", fr: "Khalini", ar: "خليني", keys: "laisse-moi stop non merci" },
  { code: "respect", fr: "Respect", ar: "احترام", keys: "salut respect" },
  { code: "psst", fr: "Psst", ar: "بسس", keys: "secret chuchote" },
  { code: "ya_mma", fr: "Ya mma", ar: "يا ما", keys: "pleure triste" },
  { code: "top", fr: "Top !", ar: "توب", keys: "pouces top super" },
  { code: "ana_fahem", fr: "Ana fahem", ar: "أنا فاهم", keys: "je sais compris nez" },
  { code: "fhemtha", fr: "Fhemtha", ar: "فهمتها", keys: "capté compris malin tempe intelligent" },
  { code: "loser", fr: "Loser", ar: "خاسر", keys: "loser L perdant" },
  { code: "3ayni_3lik", fr: "3ayni 3lik", ar: "عيني عليك", keys: "je te surveille yeux" },
  { code: "machi_ana", fr: "Machi ana", ar: "ماشي أنا", keys: "pas moi innocent" },
  { code: "qahwa", fr: "Qahwa", ar: "قهوة", keys: "café fatigué sommeil" },
  { code: "3afak", fr: "3afak", ar: "عافاك", keys: "s’il te plaît supplie" },
  { code: "wach_galt", fr: "Wach galt ?", ar: "واش قلت", keys: "quoi entendre oreille" },
  { code: "sabr", fr: "Sabr", ar: "صبر", keys: "patience calme énervé" },
  { code: "zh9t", fr: "Zh9t", ar: "زهقت", keys: "ennui ennuyé blasé" },
  { code: "classe", fr: "La classe", ar: "كلاص", keys: "classe lunettes stylé" },
  { code: "ma_nsma3ch", fr: "Ma nsma3ch", ar: "ما نسمعش", keys: "entends pas oreilles" },
  { code: "bien_vu", fr: "Bien vu", ar: "شفتها", keys: "bien vu clin d’œil" },
  { code: "jul", fr: "Signe JuL", ar: "إشارة جول", keys: "jul signe mains marseille rap" },
  // (01/12) expressions du quotidien
  { code: "inchallah", fr: "Inchallah…", ar: "إن شاء الله", keys: "inchallah peut-être jamais promesse" },
  { code: "hamdoullah", fr: "Hamdoullah", ar: "الحمد لله", keys: "hamdoullah soulagé merci dieu ouf" },
  { code: "mabrouk", fr: "Mabrouk", ar: "مبروك", keys: "mabrouk félicitations mariage bac naissance bravo" },
  { code: "3la_rasi", fr: "3la rasi", ar: "على راسي", keys: "avec plaisir d’accord respect tête" },
  { code: "khoya", fr: "Khoya", ar: "خويا", keys: "frère ami poignée de main fraternité" },
  { code: "ramadan_karim", fr: "Ramadan karim", ar: "رمضان كريم", keys: "ramadan karim lune lanterne" },
  { code: "saha_ftourek", fr: "Saha ftourek", ar: "صحة فطورك", keys: "bon appétit ftour chorba repas" },
  { code: "coupure", fr: "La coupure", ar: "القطعة", keys: "coupure électricité courant bougie noir" },
  { code: "makanch_reseau", fr: "Makanch réseau", ar: "ماكانش ريزو", keys: "pas de réseau 4g internet connexion wifi" },
  { code: "sachet_lait", fr: "La chaîne du lait", ar: "شكارة الحليب", keys: "lait sachet chaîne attente queue" },
  { code: "hittiste", fr: "Hittiste", ar: "حيطيست", keys: "mur ennui chômage rien à faire" },
  { code: "bac", fr: "Le BAC", ar: "الباك", keys: "bac examen stress révisions livres" },
];
export const EMOJI_CATS: { id: string; fr: string; ar: string }[] = [
  { id: "smileys", fr: "Smileys", ar: "وجوه" },
  { id: "gestes", fr: "Gestes & personnes", ar: "إيماءات وأشخاص" },
  { id: "cœurs", fr: "Cœurs", ar: "قلوب" },
  { id: "nature & nourriture", fr: "Nature & nourriture", ar: "طبيعة وأكل" },
  { id: "activités", fr: "Activités", ar: "أنشطة" },
  { id: "voyages", fr: "Voyages & lieux", ar: "سفر وأماكن" },
  { id: "fête & objets", fr: "Fête & objets", ar: "احتفال وأشياء" },
  { id: "symboles", fr: "Symboles", ar: "رموز" },
  { id: "drapeaux", fr: "Drapeaux", ar: "أعلام" },
];
/** (01/12) plus de dessins à la main : tout vient du nouveau set, déjà trié (les plus utilisés d'abord). */
const HAND_DRAWN: BaseEmoji[] = [];
/** Clé de recherche d'un emoji Unicode : sans le sélecteur de variante (U+FE0F). */
export const emojiKey = (s: string) => s.replace(/\uFE0F/g, "");
const drawnKeys = new Set(HAND_DRAWN.map((e) => emojiKey(e.ch)));
/** Dessinés à la main d'abord (ordre « les plus utilisés »), puis le reste du catalogue. */
export const BASE_EMOJIS: BaseEmoji[] = [...HAND_DRAWN, ...(EXTRA as BaseEmoji[]).filter((e) => !drawnKeys.has(emojiKey(e.ch)))];
export const BASE_BY_KEY: Record<string, BaseEmoji> = Object.fromEntries(BASE_EMOJIS.map((e) => [emojiKey(e.ch), e]));
export const CUSTOM_BY_CODE: Record<string, CustomEmoji> = Object.fromEntries(CUSTOM_EMOJIS.map((e) => [e.code, e]));
export const customSrc = (code: string) => `/emoji/dz/${code}.svg`;
export const baseSrc = (file: string) => `/emoji/u/${file}.svg`;

/** Nom de fichier Twemoji d'un emoji tapé au clavier (sert aux variantes de couleur de peau, absentes de la palette). */
export const twemojiFile = (g: string) => {
  const cps = Array.from(g).map((c) => c.codePointAt(0)!.toString(16));
  return (cps.includes("200d") ? cps : cps.filter((c) => c !== "fe0f")).join("-");
};
