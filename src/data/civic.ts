/* ---------------------------------------------------------------------------
   Smart City & classement citoyen (données de démo)
   Le classement ne compte QUE les signalements faits dans Smart City :
   signalement publié, confirmations reçues par les autres citoyens, signalement résolu.
   (Actions sur le terrain et annonces relayées font gagner des badges, pas des points.)
   --------------------------------------------------------------------------- */

export type ReportCat = "eau" | "voirie" | "eclairage" | "proprete" | "vert" | "securite" | "transport";
export type Priority = "critique" | "elevee" | "moyenne" | "faible";
export type ReportStatus = "ouvert" | "en_cours" | "resolu";

export const WILAYAS_CIVIC = [
  { code: "16", fr: "Alger", ar: "الجزائر" },
  { code: "31", fr: "Oran", ar: "وهران" },
  { code: "25", fr: "Constantine", ar: "قسنطينة" },
  { code: "23", fr: "Annaba", ar: "عنابة" },
  { code: "13", fr: "Tlemcen", ar: "تلمسان" },
  { code: "19", fr: "Sétif", ar: "سطيف" },
  { code: "06", fr: "Béjaïa", ar: "بجاية" },
  { code: "27", fr: "Mostaganem", ar: "مستغانم" },
] as const;
export type WilayaCode = (typeof WILAYAS_CIVIC)[number]["code"];

export const REPORT_CATS: Record<ReportCat, { fr: string; ar: string; color: string; colorDark: string }> = {
  eau: { fr: "Eau", ar: "الماء", color: "#2C6CC9", colorDark: "#7FB2F5" },
  voirie: { fr: "Voirie", ar: "الطرقات", color: "#B07415", colorDark: "#F2B85B" },
  eclairage: { fr: "Éclairage", ar: "الإنارة", color: "#9A7A00", colorDark: "#FEC672" },
  proprete: { fr: "Propreté", ar: "النظافة", color: "#23905A", colorDark: "#23905A" },
  vert: { fr: "Espaces verts", ar: "المساحات الخضراء", color: "#3F8A2E", colorDark: "#3F8A2E" },
  securite: { fr: "Sécurité", ar: "الأمن", color: "#C0392B", colorDark: "#FF7B6E" },
  transport: { fr: "Transport", ar: "النقل", color: "#7A4FC0", colorDark: "#B79CFF" },
};
export const PRIORITY: Record<Priority, { fr: string; ar: string }> = {
  critique: { fr: "Critique", ar: "حرج" },
  elevee: { fr: "Élevée", ar: "مرتفعة" },
  moyenne: { fr: "Moyenne", ar: "متوسطة" },
  faible: { fr: "Faible", ar: "ضعيفة" },
};
export const STATUS: Record<ReportStatus, { fr: string; ar: string }> = {
  ouvert: { fr: "Ouvert", ar: "مفتوح" },
  en_cours: { fr: "En cours", ar: "قيد المعالجة" },
  resolu: { fr: "Résolu", ar: "تم الحل" },
};

export interface CivicReport {
  id: string;
  wilaya: WilayaCode;
  cat: ReportCat;
  priority: Priority;
  status: ReportStatus;
  titleFr: string;
  titleAr: string;
  descFr: string;
  place: string;
  ago: string;
  confirmations: number;
  author: string;
  authorId?: string;
  mine?: boolean;
}

export interface CivicAction {
  id: string;
  wilaya: WilayaCode;
  catFr: string;
  catAr: string;
  titleFr: string;
  titleAr: string;
  descFr: string;
  when: string;
  place: string;
  going: number;
  max: number;
  icon: "tree" | "broom" | "heart" | "megaphone" | "paint";
}

export interface CivicAnnounce {
  id: string;
  wilaya: WilayaCode;
  kindFr: string;
  kindAr: string;
  titleFr: string;
  titleAr: string;
  descFr: string;
  source: string;
  sourceId?: string;
  ago: string;
  pinned?: boolean;
}

/* ---------- Barème du classement (signalements uniquement, affiché dans l'appli) ---------- */
export const RULES = {
  report: 20, // signalement publié
  perConfirm: 3, // chaque confirmation reçue
  confirmCap: 150, // plafond des confirmations par signalement
  resolved: 40, // bonus si le signalement est résolu
};
export const reportPoints = (r: Pick<CivicReport, "confirmations" | "status">) =>
  RULES.report + Math.min(RULES.confirmCap, r.confirmations * RULES.perConfirm) + (r.status === "resolu" ? RULES.resolved : 0);

/* ---------- Signalements ---------- */
export const REPORTS: CivicReport[] = [
  { id: "r1", wilaya: "16", cat: "eau", priority: "critique", status: "ouvert", titleFr: "Fuite canalisation Cité 5 Juillet", titleAr: "تسرب قناة الماء في حي 5 جويلية", descFr: "Fuite importante sur la conduite principale. L'eau coule en continu depuis 48 h devant le bloc 12.", place: "Cité 5 Juillet, Bab Ezzouar", ago: "il y a 3 h", confirmations: 214, author: "Samia Mansouri" },
  { id: "r2", wilaya: "16", cat: "voirie", priority: "elevee", status: "en_cours", titleFr: "Nid-de-poule boulevard de l'ALN", titleAr: "حفرة في شارع جيش التحرير", descFr: "Trou profond au niveau du carrefour. Plusieurs accidents évités de justesse cette semaine.", place: "Bd de l'ALN, Bab Ezzouar", ago: "hier", confirmations: 128, author: "Karim Benchikh" },
  { id: "r3", wilaya: "16", cat: "eclairage", priority: "moyenne", status: "ouvert", titleFr: "Lampadaires éteints rue des Frères Bouadou", titleAr: "أعمدة إنارة مطفأة", descFr: "Quatre lampadaires ne fonctionnent plus depuis une semaine, la rue est très sombre le soir.", place: "Rue des Frères Bouadou", ago: "il y a 2 j", confirmations: 23, author: "Amine Rezgui", authorId: "user-amine", mine: true },
  { id: "r4", wilaya: "16", cat: "proprete", priority: "moyenne", status: "resolu", titleFr: "Dépôt sauvage derrière le marché", titleAr: "مزبلة عشوائية خلف السوق", descFr: "Sacs et gravats abandonnés. Enlevés par l'APC après le signalement, merci à tous !", place: "Marché de Bab Ezzouar", ago: "il y a 5 j", confirmations: 87, author: "Leïla Hamdi" },
  { id: "r5", wilaya: "16", cat: "securite", priority: "elevee", status: "ouvert", titleFr: "Plaque d'égout descellée près de l'école", titleAr: "غطاء بالوعة مفتوح قرب المدرسة", descFr: "La plaque bouge quand les voitures passent, dangereux pour les enfants à la sortie des classes.", place: "École Ibn Khaldoun, Kouba", ago: "il y a 6 h", confirmations: 61, author: "Yacine Ould" },
  { id: "r6", wilaya: "31", cat: "eau", priority: "critique", status: "ouvert", titleFr: "Fuite canalisation Hai El Yasmine", titleAr: "تسرب قناة الماء حي الياسمين", descFr: "Fuite importante sur conduite principale. Eau perdue en continu depuis 48 h.", place: "Hai El Yasmine, Oran", ago: "il y a 1 j", confirmations: 214, author: "Nadia Bouzid" },
  { id: "r7", wilaya: "31", cat: "voirie", priority: "elevee", status: "ouvert", titleFr: "Nid-de-poule av. Larbi Ben M'Hidi", titleAr: "حفرة في شارع العربي بن مهيدي", descFr: "Nid-de-poule profond au niveau du carrefour. Plusieurs accidents évités de justesse.", place: "Avenue Larbi Ben M'Hidi, Oran", ago: "il y a 2 j", confirmations: 128, author: "Rafik Kadi" },
  { id: "r8", wilaya: "31", cat: "vert", priority: "faible", status: "en_cours", titleFr: "Arbres non arrosés au Front de mer", titleAr: "أشجار بلا سقي في الواجهة البحرية", descFr: "Les jeunes arbres plantés cet été sèchent, l'arrosage automatique est en panne.", place: "Front de mer, Oran", ago: "il y a 4 j", confirmations: 40, author: "Sofiane Mebarki" },
  { id: "r9", wilaya: "25", cat: "transport", priority: "moyenne", status: "ouvert", titleFr: "Abribus détruit station Ben Abdelmalek", titleAr: "موقف حافلات محطم", descFr: "Vitres cassées et banc arraché, les usagers attendent sous la pluie.", place: "Ben Abdelmalek, Constantine", ago: "il y a 3 j", confirmations: 52, author: "Meriem Saidi" },
  { id: "r10", wilaya: "23", cat: "proprete", priority: "moyenne", status: "ouvert", titleFr: "Plage encombrée de déchets", titleAr: "شاطئ مليء بالنفايات", descFr: "Après le week-end, la plage Saint-Cloud est couverte de bouteilles et de sacs.", place: "Plage Saint-Cloud, Annaba", ago: "il y a 1 j", confirmations: 74, author: "Hichem Ait" },
  { id: "r11", wilaya: "13", cat: "eclairage", priority: "faible", status: "resolu", titleFr: "Projecteur du stade en panne", titleAr: "كشاف الملعب معطل", descFr: "Réparé en trois jours par les services techniques.", place: "Stade Akid Lotfi, Tlemcen", ago: "il y a 1 sem.", confirmations: 33, author: "Amel Rahmani" },
];

/* ---------- Actions citoyennes ---------- */
export const ACTIONS: CivicAction[] = [
  { id: "a1", wilaya: "16", catFr: "Nettoyage", catAr: "تنظيف", titleFr: "Grand nettoyage de la Cité 5 Juillet", titleAr: "تنظيف كبير لحي 5 جويلية", descFr: "Gants et sacs fournis par l'APC. Rendez-vous devant la mosquée, café offert à la fin.", when: "Sam. 22 nov. · 9h00", place: "Cité 5 Juillet, Bab Ezzouar", going: 46, max: 80, icon: "broom" },
  { id: "a2", wilaya: "16", catFr: "Jardinage urbain", catAr: "بستنة حضرية", titleFr: "Plantation au parc de Bab Ezzouar", titleAr: "غرس الأشجار في حديقة باب الزوار", descFr: "150 arbres à planter avec la Conservation des forêts. Ouvert à tous, enfants bienvenus.", when: "Ven. 28 nov. · 10h00", place: "Parc urbain, Bab Ezzouar", going: 54, max: 100, icon: "tree" },
  { id: "a3", wilaya: "16", catFr: "Solidarité", catAr: "تضامن", titleFr: "Collecte de couvertures pour l'hiver", titleAr: "جمع الأغطية للشتاء", descFr: "Déposez couvertures et vêtements chauds, redistribués par l'association Nass El Kheir.", when: "Tous les jours · 17h–20h", place: "Maison de jeunes, Kouba", going: 112, max: 150, icon: "heart" },
  { id: "a4", wilaya: "31", catFr: "Jardinage urbain", catAr: "بستنة حضرية", titleFr: "Plantation parc Ibn Badis", titleAr: "غرس في حديقة ابن باديس", descFr: "Plantation de 200 arbres dans le parc urbain. Encadré par la Conservation des forêts d'Oran.", when: "Dim. 30 nov. · 9h30", place: "Parc Ibn Badis, Oran", going: 54, max: 100, icon: "tree" },
  { id: "a5", wilaya: "31", catFr: "Embellissement", catAr: "تزيين", titleFr: "Fresque murale à Sidi El Houari", titleAr: "جدارية في سيدي الهواري", descFr: "Peinture d'une fresque avec les artistes du quartier. Peinture et pinceaux fournis.", when: "Sam. 6 déc. · 14h00", place: "Sidi El Houari, Oran", going: 18, max: 40, icon: "paint" },
  { id: "a6", wilaya: "25", catFr: "Sensibilisation", catAr: "توعية", titleFr: "Journée tri des déchets", titleAr: "يوم فرز النفايات", descFr: "Stands et ateliers pour apprendre à trier, avec les écoles du quartier.", when: "Mer. 3 déc. · 10h00", place: "Place des Martyrs, Constantine", going: 31, max: 60, icon: "megaphone" },
];

/* ---------- Annonces officielles ---------- */
export const ANNOUNCES: CivicAnnounce[] = [
  { id: "n1", wilaya: "16", kindFr: "Coupure d'eau", kindAr: "قطع الماء", titleFr: "Coupure d'eau jeudi de 8h à 14h", titleAr: "قطع الماء يوم الخميس من 8 إلى 14", descFr: "Travaux de raccordement sur le réseau principal : Cité 5 Juillet, Cité Rabia Tahar et abords du marché. Pensez à faire des réserves.", source: "APC Bab Ezzouar", sourceId: "pg2", ago: "il y a 2 h", pinned: true },
  { id: "n2", wilaya: "16", kindFr: "Programme", kindAr: "برنامج", titleFr: "Ouverture de la nouvelle bibliothèque de quartier", titleAr: "افتتاح مكتبة الحي الجديدة", descFr: "Inscription gratuite, espace numérique et salle de révision ouverte jusqu'à 21h pendant les examens.", source: "Wilaya d'Alger", sourceId: "pg4", ago: "hier" },
  { id: "n3", wilaya: "16", kindFr: "Travaux", kindAr: "أشغال", titleFr: "Réfection du boulevard de l'ALN", titleAr: "إعادة تهيئة شارع جيش التحرير", descFr: "Circulation alternée pendant 10 jours, suite aux signalements des habitants.", source: "APC Bab Ezzouar", sourceId: "pg2", ago: "il y a 3 j" },
  { id: "n4", wilaya: "31", kindFr: "Programme", kindAr: "برنامج", titleFr: "Inauguration de la pépinière d'entreprises — Hai Sabah", titleAr: "تدشين حاضنة المؤسسات — حي الصباح", descFr: "Cérémonie officielle en présence du Wali. Visite des plateaux, rencontres avec les porteurs de projets et présentation du programme d'incubation 2026.", source: "Wilaya d'Oran", sourceId: "pg13", ago: "il y a 1 j", pinned: true },
  { id: "n5", wilaya: "31", kindFr: "Santé", kindAr: "صحة", titleFr: "Campagne de vaccination antigrippale", titleAr: "حملة التلقيح ضد الأنفلونزا", descFr: "Gratuite pour les plus de 65 ans et les malades chroniques, dans toutes les polycliniques.", source: "Direction de la Santé — Oran", sourceId: "pg15", ago: "il y a 2 j" },
];

/* ---------- Badges citoyens ---------- */
export type BadgeMetric = "reports" | "actions" | "shares" | "confirmsGiven" | "days";
export interface CivicBadge {
  id: string;
  name: string;
  /** nom en arabe (maquette « Badges illustrés ») */
  ar: string;
  subFr: string;
  descFr: string;
  /** condition affichée dans la pastille : « Débutant · 1er signalement » */
  reqFr: string;
  tier: "starter" | "pro";
  metric: BadgeMetric;
  goal: number;
  xp: number;
  icon: "hand" | "eye" | "handshake" | "hero" | "megaphone" | "radio" | "binoculars" | "check" | "flag" | "landmark";
}
export const CIVIC_BADGES: CivicBadge[] = [
  { id: "b1", name: "Sahbi El Hay", ar: "صاحبي الحي", subFr: "L'ami du quartier", descFr: "Ton 1er signalement dans ta ville.", reqFr: "1er signalement", tier: "starter", metric: "reports", goal: 1, xp: 50, icon: "hand" },
  { id: "b2", name: "3in El Baladiya", ar: "عين البلدية", subFr: "L'œil de la mairie", descFr: "10 signalements publiés. Rien ne t'échappe !", reqFr: "10 signalements", tier: "pro", metric: "reports", goal: 10, xp: 250, icon: "eye" },
  { id: "b3", name: "Yed F'Yed", ar: "يد في يد", subFr: "Main dans la main", descFr: "Ta 1re action citoyenne sur le terrain.", reqFr: "1re action sur le terrain", tier: "starter", metric: "actions", goal: 1, xp: 50, icon: "handshake" },
  { id: "b4", name: "Batal El Houma", ar: "بطل الحومة", subFr: "Héros du quartier", descFr: "5 actions citoyennes. Tu fais bouger ta ville !", reqFr: "5 actions citoyennes", tier: "pro", metric: "actions", goal: 5, xp: 250, icon: "hero" },
  { id: "b5", name: "Hadra Mlih", ar: "هضرة مليحة", subFr: "La bonne parole", descFr: "3 annonces officielles relayées.", reqFr: "3 annonces relayées", tier: "starter", metric: "shares", goal: 3, xp: 50, icon: "megaphone" },
  { id: "b6", name: "Radio Houma", ar: "راديو الحومة", subFr: "La voix du quartier", descFr: "25 annonces relayées : relais d'infos confirmé.", reqFr: "25 annonces relayées", tier: "pro", metric: "shares", goal: 25, xp: 250, icon: "radio" },
  { id: "b7", name: "3ayni 3liha", ar: "عيني عليها", subFr: "J'ai l'œil dessus", descFr: "10 signalements confirmés. Merci !", reqFr: "10 confirmations", tier: "starter", metric: "confirmsGiven", goal: 10, xp: 50, icon: "binoculars" },
  { id: "b8", name: "Ness Sah", ar: "ناس صح", subFr: "Les gens sérieux", descFr: "100 confirmations pertinentes. Référence de confiance.", reqFr: "100 confirmations", tier: "pro", metric: "confirmsGiven", goal: 100, xp: 250, icon: "check" },
  { id: "b9", name: "Wled El Bled", ar: "ولاد البلاد", subFr: "Enfant du pays", descFr: "7 jours actifs sur Smart City.", reqFr: "7 jours actifs", tier: "starter", metric: "days", goal: 7, xp: 50, icon: "flag" },
  { id: "b10", name: "Khadem Bladou", ar: "خادم بلادو", subFr: "Au service de son pays", descFr: "30 jours actifs. Citoyen exemplaire.", reqFr: "30 jours actifs", tier: "pro", metric: "days", goal: 30, xp: 250, icon: "landmark" },
];

/* ---------- Citoyens classés (points de leurs signalements uniquement) ---------- */
export interface Citizen {
  id: string;
  name: string;
  initials: string;
  hue: string;
  wilaya: WilayaCode;
  quartier: string;
  reports: number;
  confirmsReceived: number;
  confirmsGiven: number;
  actions: number;
  resolved: number;
  shares: number;
}
const C = (id: string, name: string, hue: string, wilaya: WilayaCode, quartier: string, reports: number, confirmsReceived: number, confirmsGiven: number, actions: number, resolved: number, shares: number): Citizen => ({
  id, name, hue, wilaya, quartier, reports, confirmsReceived, confirmsGiven, actions, resolved, shares,
  initials: name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase(),
});
export const CITIZENS: Citizen[] = [
  C("c1", "Samia Mansouri", "#B4532A", "16", "Bab Ezzouar", 14, 612, 140, 6, 5, 22),
  C("c2", "Karim Benchikh", "#2C5DA8", "16", "Bab Ezzouar", 9, 401, 95, 8, 3, 12),
  C("c3", "Nadia Bouzid", "#1F7A5C", "31", "Hai El Yasmine", 12, 520, 88, 5, 4, 9),
  C("c4", "Rafik Kadi", "#7A4FC0", "31", "Haï Sabah", 8, 330, 120, 7, 2, 30),
  C("c5", "Leïla Hamdi", "#C04277", "16", "Kouba", 6, 290, 64, 4, 4, 8),
  C("c6", "Yacine Ould", "#B07415", "16", "Kouba", 5, 170, 210, 3, 1, 5),
  C("c7", "Meriem Saidi", "#23905A", "25", "Ben Abdelmalek", 7, 260, 50, 6, 2, 14),
  C("c8", "Hichem Ait", "#2E8C74", "23", "Saint-Cloud", 6, 240, 70, 5, 1, 6),
  C("c9", "Sofiane Mebarki", "#5E6E7E", "31", "Front de mer", 4, 150, 90, 9, 1, 3),
  C("c10", "Amel Rahmani", "#A8458A", "13", "Imama", 5, 160, 40, 4, 3, 10),
  C("c11", "Walid Cherif", "#3F8A2E", "19", "El Eulma", 4, 140, 80, 5, 1, 4),
  C("c12", "Imene Belkacem", "#C0392B", "06", "Aokas", 6, 210, 30, 2, 2, 7),
  C("c13", "Djamel Tebboune", "#1559A0", "27", "Salamandre", 3, 90, 150, 6, 0, 2),
  C("c14", "Sarah Khelifi", "#D9622E", "16", "Hussein Dey", 4, 130, 60, 3, 1, 9),
  C("c15", "Mourad Ferhat", "#6B7A35", "31", "Es Senia", 3, 120, 45, 4, 1, 3),
  C("c16", "Lina Zerrouki", "#2C6CC9", "25", "Sidi Mabrouk", 2, 70, 55, 3, 0, 6),
  C("c17", "Anis Brahimi", "#9A7A00", "23", "El Bouni", 2, 60, 20, 2, 0, 1),
  C("c18", "Rania Hadj", "#7A4FC0", "13", "Mansourah", 1, 40, 35, 1, 0, 2),
];

/** Points de classement : uniquement les signalements Smart City. */
export const citizenPoints = (c: Pick<Citizen, "reports" | "confirmsReceived" | "resolved">) =>
  c.reports * RULES.report + c.confirmsReceived * RULES.perConfirm + c.resolved * RULES.resolved;

/* niveaux citoyens */
export const LEVELS = [
  { n: 1, fr: "Voisin", ar: "جار", min: 0 },
  { n: 2, fr: "Vigilant", ar: "يقظ", min: 150 },
  { n: 3, fr: "Engagé", ar: "ملتزم", min: 500 },
  { n: 4, fr: "Pilier du quartier", ar: "ركيزة الحومة", min: 1200 },
  { n: 5, fr: "Gardien de la ville", ar: "حارس المدينة", min: 2500 },
  { n: 6, fr: "Légende urbaine", ar: "أسطورة المدينة", min: 5000 },
];
export const levelOf = (pts: number) => {
  let i = 0;
  LEVELS.forEach((l, k) => { if (pts >= l.min) i = k; });
  return { cur: LEVELS[i], next: LEVELS[i + 1] || null };
};
