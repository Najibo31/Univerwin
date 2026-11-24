import geo from "./oranGeo.json";

/**
 * Mandats du réseau chakayen? (démo statique).
 * Les liens d'invitation sont envoyés par un administrateur ; ici, Amine Rezgui sert d'exemple :
 * il a signé les 9 mandats et accède à tous les espaces.
 */

export type MandatId =
  | "mkt-valideur" | "mkt-editeur" | "point-relais" | "ambassadeur" | "commercial-gc"
  | "commercial-prox" | "resp-secteur" | "resp-inter" | "resp-regional";

export type Scope = { kind: "national" } | { kind: "wilaya" } | { kind: "zone"; id: string } | { kind: "sector"; id: string };

export interface Mandat {
  id: MandatId;
  fr: string;
  ar: string;
  shortFr: string;
  shortAr: string;
  scope: Scope;
  accent: string;
  contract: string;
  /** Intitulé du contrat (page Contrats). */
  contractFr: string;
  contractAr: string;
  /** Titre de l'espace + sous-titre. */
  spaceFr: string;
  spaceAr: string;
  spaceSubFr: string;
  spaceSubAr: string;
}

export const MANDATS: Mandat[] = [
  { id: "mkt-valideur", fr: "Marketing / Valideur", ar: "التسويق / مُصادِق", shortFr: "Marketing · Valideur", shortAr: "التسويق · مُصادِق", scope: { kind: "national" }, accent: "#38BDF8", contract: "CTR-2026-00014", contractFr: "Contrat relecteur marketing", contractAr: "عقد مراجع التسويق", spaceFr: "Espace marketing", spaceAr: "فضاء التسويق", spaceSubFr: "Supports officiels · relecture et visa", spaceSubAr: "الوثائق الرسمية · المراجعة والتأشير" },
  { id: "mkt-editeur", fr: "Marketing / Éditeur de présentations", ar: "التسويق / محرّر العروض", shortFr: "Marketing · Éditeur", shortAr: "التسويق · محرّر", scope: { kind: "national" }, accent: "#22D3EE", contract: "CTR-2026-00015", contractFr: "Contrat éditeur marketing", contractAr: "عقد محرّر التسويق", spaceFr: "Espace marketing", spaceAr: "فضاء التسويق", spaceSubFr: "Supports officiels · préparation et versions", spaceSubAr: "الوثائق الرسمية · التحضير والنسخ" },
  { id: "point-relais", fr: "Point relais", ar: "نقطة ارتكاز", shortFr: "Point relais", shortAr: "نقطة ارتكاز", scope: { kind: "zone", id: "arzew-1" }, accent: "#F59E0B", contract: "CTR-2026-00016", contractFr: "Contrat point relais", contractAr: "عقد نقطة الارتكاز", spaceFr: "Point relais", spaceAr: "نقطة ارتكاز", spaceSubFr: "Mon point relais et mon territoire", spaceSubAr: "نقطتي وإقليمي" },
  { id: "ambassadeur", fr: "Ambassadeur terrain", ar: "سفير ميداني", shortFr: "Ambassadeur terrain", shortAr: "سفير ميداني", scope: { kind: "zone", id: "bir-el-djir-1" }, accent: "#22C55E", contract: "CTR-2026-00017", contractFr: "Contrat ambassadeur terrain", contractAr: "عقد السفير الميداني", spaceFr: "Mon réseau de filleuls", spaceAr: "شبكة المُحالين", spaceSubFr: "Ambassadeur terrain · périmètre attribué", spaceSubAr: "سفير ميداني · النطاق المسند" },
  { id: "commercial-gc", fr: "Commercial grands comptes", ar: "مندوب الحسابات الكبرى", shortFr: "Commercial grands comptes", shortAr: "الحسابات الكبرى", scope: { kind: "wilaya" }, accent: "#EC4899", contract: "CTR-2026-00018", contractFr: "Contrat commercial grands comptes", contractAr: "عقد مندوب الحسابات الكبرى", spaceFr: "Mon pipeline B2B", spaceAr: "مسار المؤسسات", spaceSubFr: "Portefeuille mandaté · PME, entreprises et sponsors", spaceSubAr: "محفظة مسندة · مؤسسات صغيرة، شركات ورعاة" },
  { id: "commercial-prox", fr: "Commercial proximité", ar: "مندوب الجوار", shortFr: "Commercial proximité", shortAr: "مندوب الجوار", scope: { kind: "zone", id: "ain-el-kerma" }, accent: "#F97316", contract: "CTR-2026-00019", contractFr: "Contrat commercial de proximité", contractAr: "عقد مندوب الجوار", spaceFr: "Mon portefeuille commerces", spaceAr: "محفظة المحلات", spaceSubFr: "Commerces de mes zones · périmètre attribué", spaceSubAr: "محلات مناطقي · النطاق المسند" },
  { id: "resp-secteur", fr: "Responsable secteur", ar: "مسؤول القطاع", shortFr: "Responsable secteur", shortAr: "مسؤول القطاع", scope: { kind: "sector", id: "ain-turk" }, accent: "#60A5FA", contract: "CTR-2026-00020", contractFr: "Contrat chef de secteur", contractAr: "عقد رئيس القطاع", spaceFr: "Couverture de ma zone", spaceAr: "تغطية منطقتي", spaceSubFr: "Recrutement terrain", spaceSubAr: "التوظيف الميداني" },
  { id: "resp-inter", fr: "Responsable intersectoriel", ar: "مسؤول ما بين القطاعات", shortFr: "Responsable intersectoriel", shortAr: "ما بين القطاعات", scope: { kind: "wilaya" }, accent: "#A855F7", contract: "CTR-2026-00021", contractFr: "Contrat chef intersectoriel", contractAr: "عقد رئيس ما بين القطاعات", spaceFr: "Relations institutionnelles", spaceAr: "العلاقات المؤسساتية", spaceSubFr: "Pôle institutionnel · périmètre attribué", spaceSubAr: "القطب المؤسساتي · النطاق المسند" },
  { id: "resp-regional", fr: "Responsable régional", ar: "المسؤول الجهوي", shortFr: "Responsable régional", shortAr: "المسؤول الجهوي", scope: { kind: "wilaya" }, accent: "#818CF8", contract: "CTR-2026-00022", contractFr: "Contrat chef régional", contractAr: "عقد الرئيس الجهوي", spaceFr: "Pilotage de ma wilaya", spaceAr: "قيادة ولايتي", spaceSubFr: "Déploiement territorial", spaceSubAr: "الانتشار الإقليمي" },
];

export const getMandat = (id?: string) => MANDATS.find((m) => m.id === id);

/** Seul le compte de démonstration a signé des mandats. */
export function mandatsFor(userName: string): Mandat[] {
  return /amine\s+rezgui/i.test(userName.trim()) ? MANDATS : [];
}

/* ---------- Territoire ---------- */
export interface Area { id: string; fr: string; ar: string; color: string; lng: number; lat: number; sector?: string }
type GeoFeature = { properties: any; geometry: any };
const feats = (geo as any).areas.features as GeoFeature[];
export const SECTORS: Area[] = feats.filter((f) => f.properties.kind === "sector").map((f) => f.properties);
export const ZONES: Area[] = feats.filter((f) => f.properties.kind === "zone").map((f) => f.properties);
export const zonesOf = (sectorId: string) => ZONES.filter((z) => z.sector === sectorId);

export function scopeLabel(s: Scope, isAr: boolean): string {
  if (s.kind === "national") return isAr ? "وطني" : "National";
  if (s.kind === "wilaya") return isAr ? "ولاية وهران" : "Wilaya d'Oran";
  if (s.kind === "sector") { const a = SECTORS.find((x) => x.id === s.id); return a ? (isAr ? a.ar : a.fr) : s.id; }
  const z = ZONES.find((x) => x.id === s.id);
  return z ? (isAr ? z.ar : z.fr) : s.id;
}
/** Quartiers couverts par un périmètre. */
export function scopeZones(s: Scope): Area[] {
  if (s.kind === "national" || s.kind === "wilaya") return ZONES;
  if (s.kind === "sector") return zonesOf(s.id);
  const z = ZONES.find((x) => x.id === s.id);
  return z ? [z] : [];
}

/* ---------- Règles des mandats (page dossier) ---------- */
export const COMMON_RULES: [string, string][] = [
  ["Le mandat est personnel : il ne peut être ni prêté, ni cédé, ni exercé par quelqu'un d'autre.", "التفويض شخصي: لا يُعار ولا يُتنازل عنه ولا يمارسه شخص آخر."],
  ["Vous agissez uniquement dans le périmètre attribué ; tout dépassement doit être validé par votre responsable.", "تعمل فقط داخل النطاق المسند؛ أي تجاوز يجب أن يوافق عليه مسؤولك."],
  ["Aucun revenu n'est garanti : les commissions sont calculées selon les CGU et le barème en vigueur.", "لا يوجد دخل مضمون: تُحسب العمولات حسب الشروط العامة والجدول الساري."],
  ["Les données des usagers et des commerces restent confidentielles et ne sortent jamais de la plateforme.", "بيانات المستخدمين والمحلات سرية ولا تخرج أبداً من المنصة."],
  ["Le mandat peut être suspendu en cas de fraude, de faux filleuls ou de comportement contraire à la charte.", "يمكن تعليق التفويض في حال الاحتيال أو المُحالين الوهميين أو سلوك مخالف للميثاق."],
  ["Vous pouvez mettre fin au mandat à tout moment avec un préavis de 15 jours depuis cette page.", "يمكنك إنهاء التفويض في أي وقت بإشعار مسبق مدته 15 يوماً من هذه الصفحة."],
];

export const ROLE_RULES: Record<MandatId, [string, string][]> = {
  "mkt-valideur": [
    ["Vous relisez et visez les supports avant publication ; un support non visé ne peut pas être diffusé.", "تراجع وتؤشّر على الوثائق قبل النشر؛ لا يمكن بث وثيقة غير مؤشّرة."],
    ["Un support visé engage la marque : vérifiez les deux langues (français et arabe).", "الوثيقة المؤشّرة تُلزم العلامة: تحقق من اللغتين (الفرنسية والعربية)."],
  ],
  "mkt-editeur": [
    ["Vous préparez les supports et leurs versions ; la publication passe toujours par un visa.", "تحضّر الوثائق ونسخها؛ النشر يمر دائماً عبر تأشيرة."],
    ["Chaque nouvelle version garde l'historique des précédentes.", "كل نسخة جديدة تحتفظ بسجل النسخ السابقة."],
  ],
  "point-relais": [
    ["Vous encaissez et remettez les colis et retraits du réseau aux horaires affichés.", "تستلم وتسلّم الطرود والسحوبات حسب المواعيد المعلنة."],
    ["La caisse est clôturée chaque jour ; tout écart doit être justifié sous 24 h.", "يُغلق الصندوق يومياً؛ أي فارق يجب تبريره خلال 24 ساعة."],
  ],
  ambassadeur: [
    ["Vous recrutez des filleuls dans votre secteur avec votre lien ou votre QR code personnel.", "تستقطب مُحالين في قطاعك عبر رابطك أو رمز QR الخاص بك."],
    ["Une commission devient disponible après la période de retenue du premier achat du filleul.", "تصبح العمولة متاحة بعد فترة الاحتجاز لأول شراء للمُحال."],
  ],
  "commercial-gc": [
    ["Vous suivez les PME, entreprises et sponsors de votre portefeuille mandaté.", "تتابع المؤسسات الصغيرة والشركات والرعاة في محفظتك المسندة."],
    ["Toute proposition de 5 000 000 DA ou plus doit être visée avant envoi.", "كل عرض بقيمة 5 000 000 دج أو أكثر يجب أن يؤشَّر قبل الإرسال."],
  ],
  "commercial-prox": [
    ["Vous démarchez les commerces de vos zones et suivez leurs abonnements.", "تزور محلات مناطقك وتتابع اشتراكاتهم."],
    ["Chaque encaissement donne lieu à un reçu ; une remise doit être justifiée.", "كل تحصيل يعطي وصلاً؛ أي تخفيض يجب تبريره."],
  ],
  "resp-secteur": [
    ["Vous recrutez et accompagnez les ambassadeurs, les points relais et les commerciaux de proximité de votre secteur.", "توظّف وترافق السفراء ونقاط الارتكاز ومندوبي الجوار في قطاعك."],
    ["Les tickets de votre zone doivent être pris en charge sous 24 h.", "يجب التكفل بتذاكر منطقتك خلال 24 ساعة."],
  ],
  "resp-inter": [
    ["Vous développez les relations avec les institutions de votre périmètre (wilaya, daïra, commune).", "تطوّر العلاقات مع مؤسسات نطاقك (ولاية، دائرة، بلدية)."],
    ["Les conventions sont signées par l'institution puis contresignées par votre responsable.", "تُوقّع الاتفاقيات من المؤسسة ثم يصادق عليها مسؤولك."],
  ],
  "resp-regional": [
    ["Vous pilotez le déploiement de la wilaya et nommez les responsables de secteur, les responsables intersectoriels et les commerciaux grands comptes.", "تقود انتشار الولاية وتعيّن مسؤولي القطاعات ومسؤولي ما بين القطاعات ومندوبي الحسابات الكبرى."],
    ["Les escalades des secteurs vous sont transmises avant le médiateur.", "تُحال إليك تصعيدات القطاعات قبل الوسيط."],
  ],
};

/** Rôles proposés dans « Espaces qui voient ce support » (marketing). */
export const AUDIENCES: [string, string][] = [
  ["Responsable régional", "المسؤول الجهوي"], ["Responsable intersectoriel", "مسؤول ما بين القطاعات"], ["Responsable secteur", "مسؤول القطاع"],
  ["Commercial proximité", "مندوب الجوار"], ["Commercial grands comptes", "مندوب الحسابات الكبرى"], ["Ambassadeur terrain", "سفير ميداني"],
  ["Point relais", "نقطة ارتكاز"], ["Marketing", "التسويق"], ["Usager", "مستخدم"], ["Commerçant", "تاجر"], ["PME", "مؤسسة صغيرة"],
  ["Entreprise", "شركة"], ["Sponsor", "راعٍ"], ["Institution", "مؤسسة عمومية"], ["Créateur", "صانع محتوى"],
];

export const FAMILIES: [string, string][] = [
  ["Pilotage", "القيادة"], ["Recrutement", "التوظيف"], ["Usagers", "المستخدمون"], ["Commerce", "التجارة"], ["PME", "المؤسسات الصغيرة"],
  ["Entreprises et sponsors", "الشركات والرعاة"], ["Institutionnel", "المؤسساتي"], ["Créateurs", "صنّاع المحتوى"], ["Relais finance et support", "نقاط المالية والدعم"],
];

export const DOC_TYPES: [string, string][] = [["Vidéo longue", "فيديو طويل"], ["Vidéo courte", "فيديو قصير"], ["PDF", "PDF"], ["PowerPoint", "PowerPoint"]];