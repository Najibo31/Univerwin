/** Catalogue national de la Marketplace (repris du projet UniverWin, version FR + AR). */
export type MarketCategory = "terroir" | "tech" | "maison" | "services";
export interface CatalogProduct {
  id: string; name: string; shop: string; wilaya: string; price: number; oldPrice?: number;
  rating: number; reviews: number; category: MarketCategory; image?: string; local?: boolean;
  delivery: string; description: string; highlights: string[];
}
export const MARKET_CATEGORIES: { id: MarketCategory | "tout"; fr: string; ar: string }[] = [
  { id: "tout", fr: "Tout", ar: "الكل" },
  { id: "terroir", fr: "Terroir", ar: "منتجات محلية" },
  { id: "tech", fr: "Tech", ar: "تقنية" },
  { id: "maison", fr: "Maison", ar: "المنزل" },
  { id: "services", fr: "Services", ar: "خدمات" },
];
export const WILAYA_AR: Record<string, string> = { "En ligne": "عبر الإنترنت", "Tizi Ouzou": "تيزي وزو", Biskra: "بسكرة", Bouira: "البويرة", Alger: "الجزائر", Batna: "باتنة" };
export const CATALOG: CatalogProduct[] = [
  { id: "pr1", name: "Huile d'olive vierge extra · 1 L", shop: "Domaine El Djazaïr", wilaya: "Tizi Ouzou", price: 1200, oldPrice: 1450, rating: 4.8, reviews: 128, category: "terroir", image: "/assets/products/huile-olive.jpg", local: true, delivery: "Livraison 48 h · 58 wilayas", description: "Pressée à froid dans un moulin familial des hauteurs de Tizi Ouzou. Fruité vert, légère amertume en fin de bouche.", highlights: ["Récolte 2026","Acidité < 0,5 %","Bouteille en verre teinté"] },
  { id: "pr2", name: "Dattes Deglet Nour · 1 kg", shop: "Palmeraie de Tolga", wilaya: "Biskra", price: 950, rating: 4.9, reviews: 342, category: "terroir", image: "/assets/products/dattes.jpg", local: true, delivery: "Livraison 72 h", description: "Deglet Nour cueillies à la main dans les palmeraies de Tolga, la « reine des dattes » au goût de miel.", highlights: ["Calibre extra","Sans sucre ajouté","Boîte cadeau"] },
  { id: "pr3", name: "Miel de montagne · 500 g", shop: "Rucher de Djurdjura", wilaya: "Bouira", price: 2800, oldPrice: 3200, rating: 4.7, reviews: 86, category: "terroir", image: "/assets/products/miel.jpg", local: true, delivery: "Retrait en point relais", description: "Miel toutes fleurs des pentes du Djurdjura : thym sauvage, bruyère et arbousier. Non chauffé, non filtré à froid.", highlights: ["Récolte de printemps","Pot en verre 500 g","Apiculteur certifié"] },
  { id: "pr4", name: "Écouteurs sans fil Pro", shop: "Amine Tech Corner", wilaya: "Alger", price: 5500, rating: 4.6, reviews: 54, category: "tech", image: "/assets/products/ecouteurs.jpg", delivery: "Livraison 24 h · Alger", description: "Réduction de bruit active, 30 h d’autonomie avec l’étui, garantie 1 an par le commerçant à Bab Ezzouar.", highlights: ["Garantie 1 an","Bluetooth 5.3","Retour sous 7 jours"] },
  { id: "pr5", image: "/assets/products/batterie.jpg", name: "Batterie externe 20 000 mAh", shop: "Amine Tech Corner", wilaya: "Alger", price: 3900, rating: 4.5, reviews: 31, category: "tech", delivery: "Livraison 24 h · Alger", description: "Charge rapide 22,5 W, deux ports USB-C et un port USB-A. Idéale pour les coupures et les longs trajets.", highlights: ["20 000 mAh","Charge rapide","Garantie 6 mois"] },
  { id: "pr6", image: "/assets/products/plaid.jpg", name: "Plaid en laine des Aurès", shop: "Atelier Chaoui", wilaya: "Batna", price: 4600, rating: 4.8, reviews: 22, category: "maison", local: true, delivery: "Livraison 5 jours", description: "Tissé à la main par des artisanes de Batna en laine de mouton des Aurès, motifs géométriques sobres.", highlights: ["100 % laine","130 × 180 cm","Fait main"] },
  { id: "pr7", image: "/assets/products/reparation.jpg", name: "Réparation d'écran smartphone", shop: "FixIt Bab Ezzouar", wilaya: "Alger", price: 2500, rating: 4.4, reviews: 97, category: "services", delivery: "Sur rendez-vous", description: "Écran d’origine ou compatible, posé en 45 minutes devant vous. Diagnostic offert.", highlights: ["Diagnostic offert","45 min","Garantie 3 mois"] },
  { id: "pr8", image: "/assets/products/darija.jpg", name: "Cours de darija pour débutants", shop: "Académie chakayen?", wilaya: "En ligne", price: 1500, rating: 4.9, reviews: 410, category: "services", delivery: "Accès immédiat", description: "Douze leçons vidéo et des exercices audio pour parler darija au quotidien : marché, transport, salutations.", highlights: ["12 leçons","Certificat Académie","Accès à vie"] },
];

export const PRODUCTS_AR: Record<string, { name: string; description: string; highlights: string[]; delivery: string }> = {
  pr1: {
    name: "زيت زيتون بكر ممتاز · 1 لتر",
    description: "معصور على البارد في معصرة عائلية بأعالي تيزي وزو. نكهة فاكهية خضراء ومرارة خفيفة في آخر المذاق.",
    highlights: ["جني 2026", "حموضة أقل من 0,5٪", "قارورة زجاج داكن"],
    delivery: "توصيل 48 ساعة · 58 ولاية",
  },
  pr2: {
    name: "تمر دقلة نور · 1 كغ",
    description: "دقلة نور مقطوفة باليد من واحات طولقة، «ملكة التمور» بطعم العسل.",
    highlights: ["حجم ممتاز", "بدون سكر مضاف", "علبة هدية"],
    delivery: "توصيل 72 ساعة",
  },
  pr3: {
    name: "عسل الجبل · 500 غ",
    description: "عسل متعدد الأزهار من سفوح جرجرة: زعتر بري وخلنج وقطلب. غير مسخّن وغير مصفّى على البارد.",
    highlights: ["جني الربيع", "برطمان زجاجي 500 غ", "نحّال معتمد"],
    delivery: "استلام من نقطة الاستلام",
  },
  pr4: {
    name: "سماعات لاسلكية Pro",
    description: "إلغاء نشط للضوضاء، 30 ساعة من الاستقلالية مع العلبة، ضمان سنة من التاجر في باب الزوار.",
    highlights: ["ضمان سنة", "بلوتوث 5.3", "إرجاع خلال 7 أيام"],
    delivery: "توصيل 24 ساعة · الجزائر العاصمة",
  },
  pr5: {
    name: "بطارية خارجية 20000 مللي أمبير",
    description: "شحن سريع 22,5 واط، منفذان USB-C ومنفذ USB-A. مثالية لانقطاع الكهرباء والرحلات الطويلة.",
    highlights: ["20000 مللي أمبير", "شحن سريع", "ضمان 6 أشهر"],
    delivery: "توصيل 24 ساعة · الجزائر العاصمة",
  },
  pr6: {
    name: "بطانية صوف من الأوراس",
    description: "منسوجة يدوياً على يد حرفيات من باتنة بصوف غنم الأوراس، بزخارف هندسية بسيطة.",
    highlights: ["صوف 100٪", "130 × 180 سم", "صناعة يدوية"],
    delivery: "توصيل 5 أيام",
  },
  pr7: {
    name: "تصليح شاشة الهاتف",
    description: "شاشة أصلية أو متوافقة، تُركَّب في 45 دقيقة أمام عينيك. التشخيص مجاني.",
    highlights: ["تشخيص مجاني", "45 دقيقة", "ضمان 3 أشهر"],
    delivery: "بموعد مسبق",
  },
  pr8: {
    name: "دروس الدارجة للمبتدئين",
    description: "اثنا عشر درساً بالفيديو وتمارين صوتية للتحدث بالدارجة يومياً: السوق، النقل، التحية.",
    highlights: ["12 درساً", "شهادة الأكاديمية", "وصول مدى الحياة"],
    delivery: "وصول فوري",
  },
};


/** Version arabe d'un produit pour l'affichage. */
export const productIn = (isAr: boolean, p: CatalogProduct): CatalogProduct => {
  const t = isAr ? PRODUCTS_AR[p.id] : undefined;
  return t ? { ...p, ...t } : p;
};
