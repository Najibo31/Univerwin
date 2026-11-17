export interface Reaction {
  id: string;
  labelFr: string;
  labelAr: string;
  iconName: string;
  isSpecial?: boolean; // e.g. rani_jay
  descriptionFr: string;
}

export const GASRA_REACTIONS: Reaction[] = [
  {
    id: "ya3tik_saha",
    labelFr: "Ya3tik saha",
    labelAr: "يعطيك الصحة",
    iconName: "heart-hand",
    descriptionFr: "Main sur le cœur — réaction par défaut de gratitude et bienveillance",
  },
  {
    id: "hbel",
    labelFr: "Hbel",
    labelAr: "هبل",
    iconName: "flame",
    descriptionFr: "Exceptionnel, génial, incroyable",
  },
  {
    id: "hhhh",
    labelFr: "Hhhh",
    labelAr: "هههه",
    iconName: "smile",
    descriptionFr: "Rire et humour algérien",
  },
  {
    id: "ya_hasra",
    labelFr: "Ya hasra",
    labelAr: "يا حسرة",
    iconName: "history",
    descriptionFr: "Nostalgie, souvenirs du bon vieux temps",
  },
  {
    id: "wach_hada",
    labelFr: "Wach hada",
    labelAr: "واش هذا",
    iconName: "help-circle",
    descriptionFr: "Étonnement, incompréhension, questionnement",
  },
  {
    id: "nervi",
    labelFr: "Nervi",
    labelAr: "نرفي",
    iconName: "frown",
    descriptionFr: "Langue mordue entre les dents, agacement face aux abus",
  },
  {
    id: "m3ak",
    labelFr: "M3ak",
    labelAr: "معاك",
    iconName: "users",
    descriptionFr: "Solidaire, à fond avec toi",
  },
  {
    id: "rani_jay",
    labelFr: "Rani jay",
    labelAr: "راني جاي",
    iconName: "navigation",
    isSpecial: true,
    descriptionFr: "J'arrive ! Signal d'intention concrète de visite pour le commerçant",
  },
];

export interface ContributorLevel {
  levelNumber: number;
  titleFrM: string;
  titleFrF: string;
  titleArM: string;
  titleArF: string;
  subtitleFr: string;
  minPoints: number;
  multiplier: string;
  badgeColor: string;
}

export const CONTRIBUTOR_LEVELS: ContributorLevel[] = [
  {
    levelNumber: 1,
    titleFrM: "Jar",
    titleFrF: "Jara",
    titleArM: "جار",
    titleArF: "جارة",
    subtitleFr: "Le Voisin — Débutant dans son quartier",
    minPoints: 0,
    multiplier: "1.0x",
    badgeColor: "#859CA4",
  },
  {
    levelNumber: 2,
    titleFrM: "Weld el Houma",
    titleFrF: "Bent el Houma",
    titleArM: "ولد الحومة",
    titleArF: "بنت الحومة",
    subtitleFr: "L'Enfant du Quartier — Actif et reconnu",
    minPoints: 250,
    multiplier: "1.25x",
    badgeColor: "#1F5E8C",
  },
  {
    levelNumber: 3,
    titleFrM: "Sahb el Kelma",
    titleFrF: "Sahbat el Kelma",
    titleArM: "صاحب الكلمة",
    titleArF: "صاحبة الكلمة",
    subtitleFr: "Celui dont la parole compte — Avis certifié et influent",
    minPoints: 800,
    multiplier: "1.6x",
    badgeColor: "#1B2A41",
  },
  {
    levelNumber: 4,
    titleFrM: "Dalil",
    titleFrF: "Dalila",
    titleArM: "دليل",
    titleArF: "دليلة",
    subtitleFr: "Le Guide — Référent de la commune",
    minPoints: 2000,
    multiplier: "2.0x",
    badgeColor: "#C4552D",
  },
  {
    levelNumber: 5,
    titleFrM: "L'Ancien",
    titleFrF: "L'Ancienne",
    titleArM: "كبير الحومة",
    titleArF: "كبيرة الحومة",
    subtitleFr: "Kbir el Houma — Super contributeur respecté de la wilaya",
    minPoints: 4500,
    multiplier: "2.5x",
    badgeColor: "#F5EDE0",
  },
];

export interface Persona {
  id: string;
  name: string;
  age: number;
  location: string;
  role: string;
  bioFr: string;
  avatarInitials: string;
  stats: string;
  painPointFr: string;
  gasraSolutionFr: string;
  cardType: string;
  levelNumber: number;
}

export const PERSONAS: Persona[] = [
  {
    id: "user-amine",
    name: "Amine Rezgui",
    age: 24,
    location: "Bab Ezzouar (Alger)",
    role: "Créateur local / Voisin actif",
    bioFr: "Diplômé sans emploi fixe, passe son temps libre dans les cafés de la cité Ismail Yefsah. Possède une carte Edahabia et BaridiMob.",
    avatarInitials: "AR",
    stats: "Niveau 2 : Weld el Houma · 580 pts",
    painPointFr: "Fait des vidéos TikTok et des stories sans jamais toucher un centime car il n'a pas 100k abonnés.",
    gasraSolutionFr: "Fait 1 vidéo de 20s sur la sandwicherie du coin. 15 voisins scannent le bon : 1 800 DA crédités direct sur sa carte Edahabia.",
    cardType: "Edahabia",
    levelNumber: 2,
  },
  {
    id: "user-samia",
    name: "Samia Mansouri",
    age: 31,
    location: "Akid Lotfi (Oran)",
    role: "Commerçante Pro / Gérante de salon",
    bioFr: "Gérante du salon d'esthétique « El Bahia ». Budget mensuel de 5 000 à 10 000 DA pour attirer de nouvelles clientes locales.",
    avatarInitials: "SM",
    stats: "Vitrine Pro · 4.9/5 étoiles",
    painPointFr: "Impossible de payer les pubs Facebook/Instagram sans carte internationale ou devises au marché noir.",
    gasraSolutionFr: "Crée un Bon « -25% Soin Visage » en DA via CIB/flexy. Ne paie la commission aux créateurs que quand la cliente vient au salon !",
    cardType: "CIB / Flexy",
    levelNumber: 1,
  },
  {
    id: "user-karim",
    name: "Karim Benchikh",
    age: 45,
    location: "Sétif Centre (Sétif)",
    role: "Contributeur discret & Citoyen",
    bioFr: "Cadre moyen, père de famille. Veut suivre la vie de sa ville, les ouvertures, les alertes travaux et vendre sa vieille moto sans arnaque.",
    avatarInitials: "KB",
    stats: "Niveau 3 : Sahb el Kelma · 1 200 pts",
    painPointFr: "Perdu au milieu des groupes Facebook chaotiques remplis de spams, d'arnaques et d'annonces de gens hors wilaya.",
    gasraSolutionFr: "Lit « Le Pouls du quartier » le matin en 2 min. Signale une pharmacie de garde. Sa moto se vend via le séquestre sécurisé Gasra.",
    cardType: "Séquestre",
    levelNumber: 3,
  },
];

export interface Deal {
  id: string;
  businessName: string;
  businessId: string;
  titleFr: string;
  titleAr: string;
  discount: string;
  originalPrice: number;
  dealPrice: number;
  creatorCommissionDA: number;
  claimedCount: number;
  maxCount: number;
  wilaya: string;
  quartier: string;
  category: string;
  expiryDate: string;
}

export const MOCK_DEALS: Deal[] = [
  {
    id: "deal-1",
    businessName: "Sandwicherie El Forno",
    businessId: "biz-1",
    titleFr: "Menu Chawarma XL + Boisson Hamoud",
    titleAr: "قائمة شاورما إكس إل + مشروب حمود",
    discount: "-30%",
    originalPrice: 800,
    dealPrice: 560,
    creatorCommissionDA: 120,
    claimedCount: 42,
    maxCount: 100,
    wilaya: "Alger (16)",
    quartier: "Bab Ezzouar - Cité Ismail Yefsah",
    category: "Restauration",
    expiryDate: "Dans 3 jours",
  },
  {
    id: "deal-2",
    businessName: "Salon Coiffure El Bahia",
    businessId: "biz-2",
    titleFr: "Coupe & Brushing Pro VIP",
    titleAr: "قصة واستشوار في آي بي",
    discount: "-25%",
    originalPrice: 2400,
    dealPrice: 1800,
    creatorCommissionDA: 250,
    claimedCount: 18,
    maxCount: 40,
    wilaya: "Oran (31)",
    quartier: "Akid Lotfi",
    category: "Beauté",
    expiryDate: "Dans 5 jours",
  },
  {
    id: "deal-3",
    businessName: "Café des Amis Kouba",
    businessId: "biz-3",
    titleFr: "Formule Petit-Déjeuner Traditionnel Msemen + Café Presse",
    titleAr: "فطور الصباح مسمن مقرمش + قهوة بريس",
    discount: "-20%",
    originalPrice: 350,
    dealPrice: 280,
    creatorCommissionDA: 50,
    claimedCount: 75,
    maxCount: 150,
    wilaya: "Alger (16)",
    quartier: "Vieux Kouba",
    category: "Café",
    expiryDate: "Dans 2 jours",
  },
];

export interface PostComment {
  id: string;
  authorName: string;
  authorInitials: string;
  authorLevelNumber: number;
  authorLevelTitle: string;
  timeAgo: string;
  text: string;
  likesCount: number;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorLevel: {
    levelNumber: number;
    titleFr: string;
    titleAr: string;
  };
  wilayaOrigin: string;
  currentWilaya: string;
  isBerrani: boolean;
  timeAgo: string;
  contentFr: string;
  contentAr: string;
  type: "standard" | "deal_promo" | "review" | "alert";
  dealRef?: Deal;
  reviewRating?: number;
  reactions: Record<string, number>;
  userReaction?: string;
  commentsCount: number;
  sharesCount: number;
  coffeeTipsDA: number;
  comments: PostComment[];
  /** photos jointes (1 = grande photo, 2+ = galerie) */
  images?: string[];
  /** vidéo courte : image d'aperçu + durée */
  video?: { poster: string; duration: string };
  /** sondage */
  poll?: { options: { fr: string; ar: string; votes: number }[]; endsFr: string };
  /** événement */
  event?: { titleFr: string; titleAr: string; day: string; month: string; whenFr: string; placeFr: string; going: number };
}

export const MOCK_POSTS: Post[] = [
  {
    id: "post-1",
    authorId: "user-amine",
    authorName: "Amine Rezgui",
    authorRole: "Créateur local",
    authorLevel: {
      levelNumber: 2,
      titleFr: "Weld el Houma",
      titleAr: "ولد الحومة",
    },
    wilayaOrigin: "16 - Alger",
    currentWilaya: "16 - Alger",
    isBerrani: false,
    timeAgo: "Il y a 25 min",
    contentFr: "Les frères de Bab Ezzouar ! La sandwicherie El Forno vient de sortir son nouveau four à bois. J'ai négocié avec Ammi Rachid un bon exclusif Gasra de -30% sur le menu XL. Scannez le code au comptoir et régalez-vous !",
    contentAr: "يا خاوتنا في باب الزوار ! مطعم الفرنو دار فور جديد بالحطب. تفاهمنالكم مع عمي رشيد على بون تخفيض -30% خاص بقصرة. سكاني الكود عند الكاسة وبصحتكم مسبقا !",
    type: "deal_promo",
    dealRef: MOCK_DEALS[0],
    reactions: {
      ya3tik_saha: 38,
      hbel: 19,
      hhhh: 4,
      m3ak: 12,
      rani_jay: 27,
    },
    commentsCount: 3,
    sharesCount: 9,
    coffeeTipsDA: 350,
    comments: [
      {
        id: "c-1",
        authorName: "Yacine Belkacem",
        authorInitials: "YB",
        authorLevelNumber: 2,
        authorLevelTitle: "Weld el Houma",
        timeAgo: "Il y a 15 min",
        text: "يعطيك الصحة يا أمين ! جربتو البارح والشاورما بالخبز التقليدي قمة. كود التخفيض جاز عند الكاسة بدون أي مشكل.",
        likesCount: 6,
      },
      {
        id: "c-2",
        authorName: "Karim Benchikh",
        authorInitials: "KB",
        authorLevelNumber: 3,
        authorLevelTitle: "Sahb el Kelma",
        timeAgo: "Il y a 10 min",
        text: "مبادرة شابة بزاف. أصحاب المحلات يستاهلو التشجيع وخصوصا عمي رشيد معروف بنظافتو في الحومة.",
        likesCount: 4,
      },
      {
        id: "c-3",
        authorName: "Nassim Bab Ezzouar",
        authorInitials: "NB",
        authorLevelNumber: 1,
        authorLevelTitle: "Jar",
        timeAgo: "Il y a 4 min",
        text: "راني جاي دوك نضرب فيها غدا قبل ما يكمل الستوك !",
        likesCount: 2,
      },
    ],
  },
  {
    id: "post-2",
    authorId: "user-karim",
    authorName: "Karim Benchikh",
    authorRole: "Contributeur",
    authorLevel: {
      levelNumber: 3,
      titleFr: "Sahb el Kelma",
      titleAr: "صاحب الكلمة",
    },
    wilayaOrigin: "19 - Sétif",
    currentWilaya: "16 - Alger",
    isBerrani: true,
    timeAgo: "Il y a 1 h",
    contentFr: "[Avis Berrani vérifié] De passage à Alger pour le travail, testé le Café des Frères à Kouba. Accueil impeccable, thé à la menthe parfait et Wi-Fi rapide pour bosser. Mérite amplement sa réputation dans la commune !",
    contentAr: "[رأي براني موثق] جيت للعاصمة للخدمة وجوزت على مقهى الإخوة في القبة. استقبال هايل، أتاي بالنعناع حطة وكونيكسيون خفيفة. يستاهل السمعة الطيبة في الحومة !",
    type: "review",
    reviewRating: 5,
    reactions: {
      ya3tik_saha: 45,
      m3ak: 22,
      ya_hasra: 8,
      rani_jay: 6,
    },
    commentsCount: 2,
    sharesCount: 3,
    coffeeTipsDA: 150,
    comments: [
      {
        id: "c-4",
        authorName: "Mourad Kouba",
        authorInitials: "MK",
        authorLevelNumber: 2,
        authorLevelTitle: "Weld el Houma",
        timeAgo: "Il y a 45 min",
        text: "مرحبا بك خويا كريم في القبة ! دارك ومطرحك. قهوة الإخوة هي أقدم قهوة في الحومة.",
        likesCount: 8,
      },
    ],
  },
  {
    id: "post-3",
    authorId: "user-samia",
    authorName: "Samia Mansouri",
    authorRole: "Commerçante Pro",
    authorLevel: {
      levelNumber: 1,
      titleFr: "Jara Pro",
      titleAr: "جارة محترفة",
    },
    wilayaOrigin: "31 - Oran",
    currentWilaya: "31 - Oran",
    isBerrani: false,
    timeAgo: "Il y a 3 h",
    contentFr: "Bonjour à toutes les habitantes d'Akid Lotfi ! Pour célébrer la rénovation du salon El Bahia, voici notre bon découverte réservé à la communauté Gasra. N'oubliez pas d'appuyer sur 'Rani jay' pour que nous puissions préparer votre créneau !",
    contentAr: "صباح الخير على كل جاراتنا في عقيد لطفي ! بمناسبة تجديد صالون الباهية، هذا بون خاص لبنات قصرة. ما تنساوش تكليكيو على 'راني جاي' باش نوجدو موعدكم في أحسن الظروف !",
    type: "deal_promo",
    dealRef: MOCK_DEALS[1],
    reactions: {
      ya3tik_saha: 52,
      hbel: 31,
      rani_jay: 41,
    },
    commentsCount: 1,
    sharesCount: 16,
    coffeeTipsDA: 0,
    comments: [
      {
        id: "c-5",
        authorName: "Fatima Oran",
        authorInitials: "FO",
        authorLevelNumber: 2,
        authorLevelTitle: "Bent el Houma",
        timeAgo: "Il y a 2 h",
        text: "ألف مبروك التجديد سامية ! كليكيت على راني جاي وغدوة راني عندك في الصالون إن شاء الله.",
        likesCount: 5,
      },
    ],
  },
];

export interface GroupCommunity {
  id: string;
  name: string;
  wilaya: string;
  commune: string;
  category: string;
  membersCount: number;
  descriptionFr: string;
  descriptionAr: string;
  rules: string[];
  bannerHatched: string;
  postsCount: number;
}

export const MOCK_GROUPS: GroupCommunity[] = [
  {
    id: "grp-bab-ezzouar",
    name: "Les Voisins de Bab Ezzouar & Cités",
    wilaya: "16 - Alger",
    commune: "Bab Ezzouar",
    category: "Entraide & Vie de Quartier",
    membersCount: 1420,
    descriptionFr: "Le groupe officiel d'entraide, d'alertes citoyennes et de bons plans entre résidents de Bab Ezzouar (Ismail Yefsah, Sorical, 8 Mai 1945).",
    descriptionAr: "المجموعة الرسمية للتضامن والتنبيهات وتبادل الأخبار بين سكان بلدية باب الزوار.",
    rules: [
      "Respect mutuel et esprit de Houma",
      "Pas de publicité hors commune ou arnaques",
      "Paiements d'objets via séquestre Gasra uniquement",
    ],
    bannerHatched: "Quartier Ismail Yefsah",
    postsCount: 184,
  },
  {
    id: "grp-chineurs-alger",
    name: "Chineurs & Occasions Alger Centre",
    wilaya: "16 - Alger",
    commune: "Alger Centre",
    category: "Marketplace & Bonnes affaires",
    membersCount: 3890,
    descriptionFr: "Achat, vente et troc d'objets de seconde main avec garantie séquestre Gasra.",
    descriptionAr: "بيع وشراء وتبادل الأغراض المستعملة بالضمان المالي لقصرة.",
    rules: [
      "Photos réelles obligatoires",
      "Prix affiché obligatoirement en Dinars (DA)",
    ],
    bannerHatched: "Alger Centre Didouche",
    postsCount: 520,
  },
  {
    id: "grp-oran-bahia",
    name: "Sorties & Adresses El Bahia (Oran)",
    wilaya: "31 - Oran",
    commune: "Oran Centre",
    category: "Tourisme & Gastronomie",
    membersCount: 2150,
    descriptionFr: "Les meilleures adresses gourmandes, sorties et bons plans vérifiés par les Berranis et enfants d'Oran.",
    descriptionAr: "أحسن العناوين والمطاعم والنشاطات الموثقة في الباهية وهران.",
    rules: [
      "Avis vérifiés avec photos",
      "Partage des bons Gasra bienvenu",
    ],
    bannerHatched: "Front de Mer Oran",
    postsCount: 290,
  },
];

export interface MarketplaceItem {
  id: string;
  title: string;
  titleAr: string;
  priceDA: number;
  sellerId: string;
  sellerName: string;
  sellerLevelTitle: string;
  sellerRating: number;
  wilaya: string;
  commune: string;
  category: string;
  condition: string;
  isEscrowProtected: boolean;
  descriptionFr: string;
  descriptionAr: string;
  viewsCount: number;
  status: "disponible" | "en_sequestre" | "vendu";
}

export const MOCK_MARKETPLACE: MarketplaceItem[] = [
  {
    id: "item-scooter-karim",
    title: "Scooter Piaggio Liberty 125cc (Très bon état)",
    titleAr: "دراجة نارية بياجيو ليبرتي 125 سم مكعب بحالة ممتازة",
    priceDA: 185000,
    sellerId: "user-karim",
    sellerName: "Karim Benchikh",
    sellerLevelTitle: "Sahb el Kelma (Niv. 3)",
    sellerRating: 5.0,
    wilaya: "19 - Sétif",
    commune: "Sétif Ville",
    category: "Véhicules",
    condition: "Occasion certifiée",
    isEscrowProtected: true,
    descriptionFr: "Scooter entretenu chez concessionnaire, vidange récente, papiers en règle. Possibilité de remise en main propre avec vérification mécanique. Paiement 100% protégé par séquestre Gasra.",
    descriptionAr: "دراجة نقية ومحافظ عليها، الوثائق كاملة مسوية. المعاينة الميدانية والدفع بالضمان الآمن لقصرة.",
    viewsCount: 340,
    status: "disponible",
  },
  {
    id: "item-iphone",
    title: "iPhone 13 128Go Batterie 91% avec boîte",
    titleAr: "آيفون 13 سعة 128 جيغا بطارية 91% بالعلبة الأصلية",
    priceDA: 82000,
    sellerId: "user-amine",
    sellerName: "Amine Rezgui",
    sellerLevelTitle: "Weld el Houma (Niv. 2)",
    sellerRating: 4.8,
    wilaya: "16 - Alger",
    commune: "Bab Ezzouar",
    category: "Téléphonie",
    condition: "Excellent état",
    isEscrowProtected: true,
    descriptionFr: "Vendu avec chargeur d'origine et 2 coques. Jamais ouvert ni réparé. Test sur place possible au café de la cité Ismail Yefsah.",
    descriptionAr: "هاتف نقي بدون أي خدش، كل الأكسسوارات الأصلية متوفرة.",
    viewsCount: 512,
    status: "disponible",
  },
  {
    id: "item-tapis",
    title: "Tapis Berbère artisanal pure laine fait main",
    titleAr: "زرابية أمازيغية تقليدية صوف طبيعي 100%",
    priceDA: 24000,
    sellerId: "user-samia",
    sellerName: "Samia Mansouri",
    sellerLevelTitle: "Jara Pro",
    sellerRating: 4.9,
    wilaya: "31 - Oran",
    commune: "Akid Lotfi",
    category: "Artisanat & Décoration",
    condition: "Neuf d'artisanat",
    isEscrowProtected: true,
    descriptionFr: "Tissé à la main par une coopérative locale de femmes artisanes. Dimensions 2m x 1.4m. Motifs traditionnels.",
    descriptionAr: "صناعة يدوية تقليدية أصلية من الصوف الخالص بجودة عالية.",
    viewsCount: 189,
    status: "disponible",
  },
];

export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantRole: string;
  participantAvatar: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: {
    id: string;
    senderId: string;
    text: string;
    time: string;
    isMine: boolean;
  }[];
}

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-1",
    participantId: "biz-1",
    participantName: "Ammi Rachid (El Forno)",
    participantRole: "Gérant Sandwicherie Bab Ezzouar",
    participantAvatar: "EF",
    lastMessage: "Marhba bik ya Amine ! Le bon -30% a ramené 15 voisins ce midi.",
    lastMessageTime: "14:15",
    unreadCount: 1,
    messages: [
      {
        id: "m-1",
        senderId: "user-amine",
        text: "Salem Ammi Rachid ! J'ai partagé le bon de -30% sur mon fil Gasra avec le lien du QR.",
        time: "11:30",
        isMine: true,
      },
      {
        id: "m-2",
        senderId: "biz-1",
        text: "Marhba bik ya Amine ! Le bon -30% a ramené 15 voisins ce midi, la commission a été validée au scan en caisse.",
        time: "14:15",
        isMine: false,
      },
    ],
  },
  {
    id: "conv-2",
    participantId: "user-karim",
    participantName: "Karim Benchikh",
    participantRole: "Sahb el Kelma (Sétif)",
    participantAvatar: "KB",
    lastMessage: "La moto est toujours disponible. On peut bloquer le séquestre quand tu veux.",
    lastMessageTime: "Hier",
    unreadCount: 0,
    messages: [
      {
        id: "m-3",
        senderId: "user-amine",
        text: "Salem Si Karim, la Vespa est encore disponible ?",
        time: "Hier 16:00",
        isMine: true,
      },
      {
        id: "m-4",
        senderId: "user-karim",
        text: "Salem khoya ! Oui, elle est garée à Alger chez mon frère. On passe par le séquestre Gasra pour la sécurité de l'argent.",
        time: "Hier 16:45",
        isMine: false,
      },
    ],
  },
];

export interface GasraNotification {
  id: string;
  type: "money" | "coffee" | "level" | "deal" | "comment";
  titleFr: string;
  titleAr: string;
  descriptionFr: string;
  descriptionAr: string;
  timeAgo: string;
  isRead: boolean;
  link?: string;
  badgeAmount?: string;
}

export const NEW_USER_NOTIFICATIONS: GasraNotification[] = [
  {
    id: "welcome-1",
    type: "level",
    titleFr: "Bienvenue sur Gasra 👋",
    titleAr: "مرحبا بك في قصرة 👋",
    descriptionFr: "Ton compte est prêt. Complète ton profil pour gagner tes 20 premiers points.",
    descriptionAr: "حسابك جاهز. أكمل ملفك لتربح أول 20 نقطة.",
    timeAgo: "À l'instant",
    isRead: false,
    link: "/profil/modifier",
    badgeAmount: "+20 pts",
  },
  {
    id: "welcome-2",
    type: "deal",
    titleFr: "3 bons plans près de chez toi",
    titleAr: "3 عروض قريبة منك",
    descriptionFr: "Sandwicherie El Forno, Café des Frères et TechZone DZ proposent des réductions à Kouba et Bab Ezzouar.",
    descriptionAr: "عروض تخفيض قريبة منك.",
    timeAgo: "À l'instant",
    isRead: false,
    link: "/explorer",
  },
];

export const MOCK_NOTIFICATIONS: GasraNotification[] = [
  {
    id: "notif-1",
    type: "money",
    titleFr: "Commission créditée !",
    titleAr: "تم تحويل العمولة !",
    descriptionFr: "+360 DA versés sur votre portefeuille suite au scan de votre bon à la Sandwicherie El Forno.",
    descriptionAr: "+360 دج دخلت محفظتك بعد مسح الزبائن للبون في مطعم الفرنو.",
    timeAgo: "Il y a 10 min",
    isRead: false,
    badgeAmount: "+360 DA",
  },
  {
    id: "notif-2",
    type: "coffee",
    titleFr: "Karim B. vous a offert un café ☕",
    titleAr: "كريم خلص عليك قهوة ☕",
    descriptionFr: "Un pourboire de 100 DA a été ajouté à votre solde.",
    descriptionAr: "وصلك تشجيع بقيمة 100 دج في رصيدك.",
    timeAgo: "Il y a 45 min",
    isRead: false,
    badgeAmount: "+100 DA",
  },
  {
    id: "notif-3",
    type: "level",
    titleFr: "Nouveau titre de réputation !",
    titleAr: "ترقية جديدة في الحومة !",
    descriptionFr: "Vous êtes désormais Sahb el Kelma (صاحب الكلمة) à Bab Ezzouar ! Vos points valent x1.5.",
    descriptionAr: "مبروك أصبحت رسميا ولد الحومة في باب الزوار وقيمة نقاطك زادت !",
    timeAgo: "Hier",
    isRead: true,
  },
  {
    id: "notif-4",
    type: "deal",
    titleFr: "Nouveau Bon du Quartier à 300m",
    titleAr: "بون جديد قريب منك",
    descriptionFr: "Salon El Bahia propose -25% à Akid Lotfi.",
    descriptionAr: "صالون الباهية أطلق تخفيض -25% في عقيد لطفي.",
    timeAgo: "Hier",
    isRead: true,
  },
];

export interface NeighborhoodPulse {
  wilayaName: string;
  communeName: string;
  news: {
    id: string;
    tag: string;
    textFr: string;
    textAr: string;
    time: string;
  }[];
  activeMission: {
    id: string;
    titleFr: string;
    titleAr: string;
    rewardPoints: number;
    equivalentDA: number;
    timeLimit: string;
    spotsLeft: number;
  };
  highlightDeal: Deal;
  upcomingEvent: {
    titleFr: string;
    titleAr: string;
    locationFr: string;
    locationAr: string;
    date: string;
    attendees: number;
  };
}

export const MOCK_PULSE: NeighborhoodPulse = {
  wilayaName: "Alger (16)",
  communeName: "Bab Ezzouar",
  news: [
    {
      id: "n-1",
      tag: "Travaux",
      textFr: "Réfection du bitume rond-point Cité 8 Mai : déviation active vers le boulevard de l'Université.",
      textAr: "أشغال تعبيد محور دوران حي 8 ماي : تحويل حركة المرور نحو طريق الجامعة.",
      time: "07:30",
    },
    {
      id: "n-2",
      tag: "Santé",
      textFr: "Pharmacie de garde de nuit : Pharmacie El Afia, face à la mosquée Bilal.",
      textAr: "صيدلية المناوبة الليلية : صيدلية العافية، مقابل مسجد بلال.",
      time: "08:15",
    },
    {
      id: "n-3",
      tag: "Commerce",
      textFr: "Ouverture ce matin de la coopérative de fruits et légumes frais à la Cité Ismail Yefsah.",
      textAr: "افتتاح نقطة بيع الخضر والفواكه الطازجة بحي إسماعيل يفصح صباح اليوم.",
      time: "09:00",
    },
  ],
  activeMission: {
    id: "m-101",
    titleFr: "Mission discrète : Photographier les horaires et tarifs de la nouvelle laverie automatique",
    titleAr: "مهمة سريعة : تصوير أوقات العمل وأسعار المغسلة الآلية الجديدة",
    rewardPoints: 120,
    equivalentDA: 180,
    timeLimit: "Expire à 18h",
    spotsLeft: 3,
  },
  highlightDeal: MOCK_DEALS[0],
  upcomingEvent: {
    titleFr: "Tournoi inter-quartiers de football de rue des jeunes",
    titleAr: "دورة الأحياء لكرة القدم للشباب",
    locationFr: "Stade de proximité Cité 5 Juillet",
    locationAr: "الملعب الجواري حي 5 جويلية",
    date: "Ce vendredi à 16h30",
    attendees: 84,
  },
};

/* ---------------------------------------------------------------------------
   Publications supplémentaires pour la démo du fil (tous les types :
   houma, bons plans, d'ailleurs, alertes, avis). Mélangées aux 3 d'origine.
   --------------------------------------------------------------------------- */
const mkPost = (p: Partial<Post> & Pick<Post, "id" | "authorName" | "contentFr" | "contentAr">): Post => ({
  authorId: "user-" + p.id,
  authorRole: "Habitant",
  authorLevel: { levelNumber: 1, titleFr: "Jar", titleAr: "جار" },
  wilayaOrigin: "16 - Alger",
  currentWilaya: "16 - Alger",
  isBerrani: false,
  timeAgo: "Il y a 2 h",
  type: "standard",
  reactions: { ya3tik_saha: 10, hbel: 2 },
  commentsCount: 2,
  sharesCount: 1,
  coffeeTipsDA: 0,
  comments: [],
  ...p,
});

const U = (id: string, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

const EXTRA_POSTS: Post[] = [
  mkPost({
    id: "post-p1", authorName: "Nadia Boudiaf", authorRole: "Photographe",
    authorLevel: { levelNumber: 2, titleFr: "Weld el Houma", titleAr: "بنت الحومة" }, timeAgo: "Il y a 15 min",
    contentFr: "Coucher de soleil sur la baie ce soir depuis les hauteurs de Bab Ezzouar 🌅 Notre ville est belle quand on prend le temps de la regarder.",
    contentAr: "غروب الشمس على الخليج الليلة من فوق باب الزوار 🌅 مدينتنا شابة كي ناخذو الوقت نشوفوها.",
    images: [U("photo-1507525428034-b723cf961d3e", 1200)],
    reactions: { hbel: 112, ya3tik_saha: 64 }, commentsCount: 18, sharesCount: 31,
  }),
  mkPost({
    id: "post-p2", authorName: "Comité de quartier Ismail Yefsah", authorRole: "Association",
    authorLevel: { levelNumber: 3, titleFr: "Sahb el Kelma", titleAr: "صاحب الكلمة" }, timeAgo: "Il y a 30 min",
    contentFr: "On vote ! Quel aménagement en priorité pour le terrain vague derrière le marché ? Le comité présentera le résultat à l'APC.",
    contentAr: "نصوتو ! واش نديرو أولا في الأرض الفارغة ورا السوق ؟ اللجنة تقدم النتيجة للبلدية.",
    poll: {
      endsFr: "Fin du vote dans 2 jours",
      options: [
        { fr: "Un terrain de foot", ar: "ملعب كورة", votes: 214 },
        { fr: "Un jardin avec des bancs", ar: "حديقة بالكراسي", votes: 167 },
        { fr: "Un parking", ar: "باركينغ", votes: 58 },
        { fr: "Une aire de jeux pour enfants", ar: "مساحة لعب للذراري", votes: 143 },
      ],
    },
    reactions: { m3ak: 77, ya3tik_saha: 40 }, commentsCount: 46, sharesCount: 28,
  }),
  mkPost({
    id: "post-p3", authorName: "Souk El Fellah Bio", authorRole: "Commerce", timeAgo: "Il y a 50 min",
    contentFr: "Arrivage du jour 🍊🍅 Oranges de Blida, tomates de Biskra et dattes Deglet Nour. Tout est frais du matin !",
    contentAr: "سلعة اليوم 🍊🍅 تشينة البليدة، طماطم بسكرة ودقلة نور. كلش طازج من الصباح !",
    images: [U("photo-1488459716781-31db52582fe9", 700), U("photo-1546094096-0df4bcaaa337", 700), U("photo-1610832958506-aa56368176cf", 700)],
    reactions: { hbel: 45, ya3tik_saha: 30, rani_jay: 19 }, commentsCount: 7, sharesCount: 5,
  }),
  mkPost({
    id: "post-p4", authorName: "Anis Boumediene", authorRole: "Créateur vidéo",
    authorLevel: { levelNumber: 2, titleFr: "Weld el Houma", titleAr: "ولد الحومة" }, timeAgo: "Il y a 1 h",
    contentFr: "J'ai filmé la préparation du msemen chez Khalti Fatma, 40 ans de métier 🔥 Regardez ses mains, c'est de l'art.",
    contentAr: "صورت كيفاش تدير خالتي فاطمة المسمن، 40 عام في الصنعة 🔥 شوفو يديها، فن.",
    video: { poster: U("photo-1509440159596-0249088772ff", 1000), duration: "0:48" },
    reactions: { hbel: 140, ya3tik_saha: 95, hhhh: 8 }, commentsCount: 33, sharesCount: 58, coffeeTipsDA: 400,
  }),
  mkPost({
    id: "post-p5", authorName: "Maison de jeunes Bab Ezzouar", authorRole: "Institution",
    authorLevel: { levelNumber: 3, titleFr: "Sahb el Kelma", titleAr: "صاحب الكلمة" }, timeAgo: "Il y a 2 h",
    contentFr: "Tournoi de jeux vidéo FIFA ouvert à tous les 15-30 ans 🎮 Inscription gratuite sur place, lots à gagner !",
    contentAr: "دورة ألعاب فيديو فيفا مفتوحة لكل الشباب 15-30 سنة 🎮 التسجيل مجاني في البلاصة، جوائز للربح !",
    event: { titleFr: "Tournoi FIFA de quartier", titleAr: "دورة فيفا الحومة", day: "21", month: "nov.", whenFr: "Samedi · 14h", placeFr: "Maison de jeunes, Bab Ezzouar", going: 86 },
    reactions: { rani_jay: 92, hbel: 30 }, commentsCount: 21, sharesCount: 40,
  }),
  mkPost({
    id: "post-p6", authorName: "Lycée Ibn Khaldoun", authorRole: "Établissement", timeAgo: "Il y a 3 h",
    contentFr: "Sondage pour les élèves de terminale : quand préférez-vous les séances de soutien gratuites avant le bac ?",
    contentAr: "سبر آراء لتلاميذ النهائي : وقتاش تحبو حصص الدعم المجانية قبل الباك ؟",
    poll: {
      endsFr: "Fin du vote demain",
      options: [
        { fr: "Samedi matin", ar: "السبت الصباح", votes: 96 },
        { fr: "Mardi après-midi", ar: "الثلاثاء العشية", votes: 61 },
        { fr: "En ligne, le soir", ar: "أونلاين، الليل", votes: 120 },
      ],
    },
    reactions: { ya3tik_saha: 58, m3ak: 20 }, commentsCount: 12, sharesCount: 9,
  }),
  mkPost({
    id: "post-p7", authorName: "Imane Ziani", isBerrani: true, wilayaOrigin: "06 - Béjaïa", authorRole: "Voyageuse", timeAgo: "Il y a 5 h",
    contentFr: "Journée à la Casbah avec des amies de Béjaïa 💙 Les ruelles, les portes bleues, le thé à la menthe… on revient vite !",
    contentAr: "نهار في القصبة مع صحاباتي من بجاية 💙 الزنيقات، الأبواب الزرق، أتاي بالنعناع… نرجعو قريب !",
    images: [U("photo-1539020140153-e479b8c22e70", 700), U("photo-1489493585363-d69421e0edd3", 700)],
    reactions: { hbel: 81, ya3tik_saha: 22 }, commentsCount: 14, sharesCount: 6,
  }),
  mkPost({
    id: "post-x1", authorName: "Sonelgaz Bab Ezzouar", authorRole: "Institution",
    authorLevel: { levelNumber: 3, titleFr: "Sahb el Kelma", titleAr: "صاحب الكلمة" },
    type: "alert", timeAgo: "Il y a 10 min",
    contentFr: "⚠️ Coupure d'électricité prévue demain de 9h à 13h dans la Cité 5 Juillet et rue des Frères Hamdani, pour des travaux sur le transformateur. Pensez à charger vos téléphones ce soir.",
    contentAr: "⚠️ انقطاع الكهرباء غدوة من 9 حتى 13 في حي 5 جويلية وشارع الإخوة حمداني بسبب أشغال على المحول. شارجيو تيليفوناتكم الليلة.",
    reactions: { m3ak: 64, ya_hasra: 21, wach_hada: 9 }, commentsCount: 14, sharesCount: 52,
  }),
  mkPost({
    id: "post-x2", authorName: "Lina Haddad",
    authorLevel: { levelNumber: 2, titleFr: "Weld el Houma", titleAr: "بنت الحومة" }, timeAgo: "Il y a 40 min",
    contentFr: "Qui a perdu un petit chat roux près de l'école primaire Ibn Badis ? Il a un collier bleu, il est chez moi au 3e étage, bâtiment C. Il va bien et il mange comme un ogre 😂",
    contentAr: "شكون ضاعلو قط صغير أحمر قريب من مدرسة ابن باديس ؟ عندو قلادة زرقاء، راهو عندي في الطابق 3 عمارة C. راهو لاباس وياكل بزاف 😂",
    reactions: { hhhh: 33, ya3tik_saha: 48, m3ak: 6 }, commentsCount: 11, sharesCount: 23,
  }),
  mkPost({
    id: "post-x3", authorName: "Pâtisserie Dar El Hlou", authorRole: "Commerce",
    authorLevel: { levelNumber: 2, titleFr: "Weld el Houma", titleAr: "ولد الحومة" },
    type: "deal_promo", timeAgo: "Il y a 1 h", coffeeTipsDA: 150,
    contentFr: "Pour la fin de semaine : boîte de 12 makrout et baklawa faits maison. Avec le bon chakayen?, vous payez 20 % de moins. Premiers arrivés, premiers servis !",
    contentAr: "لآخر السمانة : علبة 12 مقروط وبقلاوة صنع الدار. بالبون تاع شاكاين؟ تخلصو 20% أقل. الأولين هوما الرابحين !",
    dealRef: { ...MOCK_DEALS[0], id: "deal-x3", businessName: "Pâtisserie Dar El Hlou", businessId: "biz-x3", titleFr: "Boîte 12 makrout & baklawa", titleAr: "علبة 12 مقروط وبقلاوة", discount: "-20%", originalPrice: 1500, dealPrice: 1200, creatorCommissionDA: 90, category: "Pâtisserie" },
    reactions: { hbel: 71, rani_jay: 38, ya3tik_saha: 25 }, commentsCount: 9, sharesCount: 17,
  }),
  mkPost({
    id: "post-x4", authorName: "Mehdi Touati", authorRole: "Voyageur",
    authorLevel: { levelNumber: 2, titleFr: "Weld el Houma", titleAr: "ولد الحومة" },
    isBerrani: true, wilayaOrigin: "31 - Oran", currentWilaya: "16 - Alger", timeAgo: "Il y a 1 h",
    contentFr: "Oranais de passage à Alger pour 3 jours 👋 Vous me conseillez quoi comme karantika qui vaut le détour ? Chez nous à Oran c'est sacré, je veux comparer honnêtement 😄",
    contentAr: "وهراني جيت للدزاير 3 أيام 👋 واش تنصحوني كرانتيكا تستاهل ؟ عندنا في وهران مقدسة، حاب نقارن بصح 😄",
    reactions: { hhhh: 58, nervi: 12, wach_hada: 20 }, commentsCount: 37, sharesCount: 6,
  }),
  mkPost({
    id: "post-x5", authorName: "Yasmine Belaid", authorRole: "Étudiante",
    timeAgo: "Il y a 2 h", type: "review", reviewRating: 5,
    contentFr: "Avis ⭐⭐⭐⭐⭐ sur la nouvelle bibliothèque de quartier : climatisée, wifi qui marche vraiment, et calme. Parfait pour réviser le bac. Ouvert jusqu'à 20h même le samedi.",
    contentAr: "رأيي ⭐⭐⭐⭐⭐ في المكتبة الجديدة تاع الحومة : فيها كليماتيزور، ويفي يخدم بصح، وهادئة. ممتازة باش تراجع للباك. مفتوحة حتى 20 حتى السبت.",
    reactions: { ya3tik_saha: 44, hbel: 15 }, commentsCount: 5, sharesCount: 12,
  }),
  mkPost({
    id: "post-x6", authorName: "Comité de quartier Ismail Yefsah", authorRole: "Association",
    authorLevel: { levelNumber: 3, titleFr: "Sahb el Kelma", titleAr: "صاحب الكلمة" }, timeAgo: "Il y a 3 h",
    contentFr: "Grand nettoyage du parc vendredi à 9h 🌳 Sacs et gants fournis, café et msemen offerts aux bénévoles. Venez en famille, les enfants sont les bienvenus !",
    contentAr: "تنظيف كبير للحديقة نهار الجمعة على 9 🌳 الأكياس والقفازات موجودين، قهوة ومسمن للمتطوعين. جيو مع العايلة، الذراري مرحبا بيهم !",
    reactions: { m3ak: 89, ya3tik_saha: 61, rani_jay: 34 }, commentsCount: 18, sharesCount: 40,
  }),
  mkPost({
    id: "post-x7", authorName: "Rayan Benali",
    timeAgo: "Il y a 4 h",
    contentFr: "Match de foot entre la Cité 8 Mai et la Cité 5 Juillet samedi 16h au stade communal ⚽ Il nous manque un gardien, qui est chaud ?",
    contentAr: "ماتش كورة بين حي 8 ماي وحي 5 جويلية نهار السبت 16 في الملعب البلدي ⚽ ناقصنا قوال، شكون سخون ؟",
    reactions: { nervi: 27, hhhh: 19, rani_jay: 22 }, commentsCount: 24, sharesCount: 4,
  }),
  mkPost({
    id: "post-x8", authorName: "Garage Auto Sahli", authorRole: "Commerce",
    type: "deal_promo", timeAgo: "Il y a 5 h",
    contentFr: "Vidange + filtre à huile + contrôle des freins pour 3 500 DA au lieu de 4 500 DA, toute la semaine avec le bon. Rendez-vous par message pour ne pas attendre.",
    contentAr: "فيدونج + فيلتر الزيت + مراقبة الفرامل بـ 3500 دج بلاصة 4500 دج، طول السمانة بالبون. ديرو موعد في ميساج باش ما تستناوش.",
    dealRef: { ...MOCK_DEALS[0], id: "deal-x8", businessName: "Garage Auto Sahli", businessId: "biz-x8", titleFr: "Vidange complète + freins", titleAr: "فيدونج كامل + فرامل", discount: "-22%", originalPrice: 4500, dealPrice: 3500, creatorCommissionDA: 200, category: "Auto" },
    reactions: { ya3tik_saha: 22, rani_jay: 15 }, commentsCount: 3, sharesCount: 8,
  }),
  mkPost({
    id: "post-x9", authorName: "Sarah Mansouri", authorRole: "Expatriée",
    isBerrani: true, wilayaOrigin: "Lyon (France)", currentWilaya: "16 - Alger", timeAgo: "Il y a 6 h",
    contentFr: "Rentrée de France pour les vacances, je retrouve mon quartier après 4 ans… le marché couvert a été refait, c'est magnifique ! Quelqu'un sait si le vendeur d'épices Ammi Saïd est toujours là ?",
    contentAr: "رجعت من فرنسا للعطلة، لقيت حومتي بعد 4 سنين… السوق المغطى تجدد، روعة ! كاش واحد يعرف إذا عمي سعيد تاع العطرية مازال كاين ؟",
    reactions: { ya3tik_saha: 36, m3ak: 18, hbel: 9 }, commentsCount: 15, sharesCount: 2,
  }),
  mkPost({
    id: "post-x10", authorName: "APC Bab Ezzouar", authorRole: "Institution",
    authorLevel: { levelNumber: 3, titleFr: "Sahb el Kelma", titleAr: "صاحب الكلمة" },
    type: "alert", timeAgo: "Il y a 8 h",
    contentFr: "🚧 La rue Didouche sera fermée à la circulation du 18 au 22 novembre pour la réfection de la chaussée. Déviation par le boulevard de l'Université.",
    contentAr: "🚧 شارع ديدوش يتسكر للسيارات من 18 حتى 22 نوفمبر لإعادة تزفيت الطريق. الانحراف عبر نهج الجامعة.",
    reactions: { ya_hasra: 41, wach_hada: 30, m3ak: 12 }, commentsCount: 21, sharesCount: 66,
  }),
  mkPost({
    id: "post-x11", authorName: "Walid Khelifi", authorRole: "Créateur local",
    authorLevel: { levelNumber: 2, titleFr: "Weld el Houma", titleAr: "ولد الحومة" }, timeAgo: "Hier", coffeeTipsDA: 200,
    contentFr: "J'ai testé les 5 cafés du quartier pour vous ☕ Le meilleur rapport qualité-prix : Café des Artistes (60 DA l'express, terrasse au soleil). Le pire… je vous laisse deviner en commentaire 😅",
    contentAr: "جربتلكم 5 قهاوي في الحومة ☕ أحسن سومة وجودة : مقهى الفنانين (60 دج الإكسبريس، تيراس في الشمس). الأسوأ… خمنو في الكومونتار 😅",
    reactions: { hhhh: 52, ya3tik_saha: 40, hbel: 11 }, commentsCount: 29, sharesCount: 14,
  }),
];

{
  // mélange : alterne publications d'origine et nouvelles pour un fil varié
  const original = MOCK_POSTS.slice();
  const merged: Post[] = [];
  let o = 0;
  EXTRA_POSTS.forEach((p, i) => {
    if (i % 4 === 0 && o < original.length) merged.push(original[o++]);
    merged.push(p);
  });
  while (o < original.length) merged.push(original[o++]);
  MOCK_POSTS.splice(0, MOCK_POSTS.length, ...merged);
}

/* ---------------------------------------------------------------------------
   Fil de l'influenceur (Amine Rezgui, créateur local certifié) : ses publications
   affichées sur son profil (photos, vidéo, sondage, événement, bon plan, avis, info).
   --------------------------------------------------------------------------- */
const P = (f: string) => `/assets/products/${f}`;
const amine = (p: Partial<Post> & Pick<Post, "id" | "contentFr" | "contentAr">): Post =>
  mkPost({
    authorId: "user-amine", authorName: "Amine Rezgui", authorRole: "Créateur local",
    authorLevel: { levelNumber: 2, titleFr: "Weld el Houma", titleAr: "ولد الحومة" },
    ...p,
  });

export const INFLUENCER_POSTS: Post[] = [
  amine({
    id: "post-am1", timeAgo: "Il y a 1 h",
    contentFr: "Nouvelle vidéo 🎬 La tournée des meilleures garantitas de Bab Ezzouar : 5 adresses, 5 notes, un seul gagnant. Vous êtes d'accord avec mon classement ?",
    contentAr: "فيديو جديد 🎬 جولة أحسن كرنطيطة في باب الزوار : 5 بلايص، 5 نقاط، رابح واحد. راكم متفقين مع الترتيب تاعي ؟",
    video: { poster: P("event-front-de-mer.jpg"), duration: "1:12" },
    reactions: { hbel: 214, ya3tik_saha: 131, hhhh: 22 }, commentsCount: 47, sharesCount: 63, coffeeTipsDA: 650,
  }),
  amine({
    id: "post-am2", timeAgo: "Il y a 3 h",
    contentFr: "Prochain épisode de « Houma par houma » : c'est vous qui choisissez le quartier 👇",
    contentAr: "الحلقة الجاية من « حومة بحومة » : انتوما اللي تختارو الحومة 👇",
    poll: {
      endsFr: "Fin du vote dans 1 jour",
      options: [
        { fr: "La Casbah", ar: "القصبة", votes: 312 },
        { fr: "Kouba", ar: "القبة", votes: 148 },
        { fr: "Hussein Dey", ar: "حسين داي", votes: 201 },
        { fr: "El Harrach", ar: "الحراش", votes: 96 },
      ],
    },
    reactions: { ya3tik_saha: 88, m3ak: 41 }, commentsCount: 29, sharesCount: 12,
  }),
  amine({
    id: "post-am3", timeAgo: "Hier",
    contentFr: "Ce matin au marché de Bab Ezzouar : dattes Deglet Nour, miel de montagne et les premières olives. Les prix sont dans les commentaires 🧺",
    contentAr: "الصباح في سوق باب الزوار : دقلة نور، عسل الجبل وأول الزيتون. الأسوام في التعليقات 🧺",
    images: [P("dattes.jpg"), P("miel.jpg"), P("huile-olive.jpg")],
    reactions: { hbel: 156, ya3tik_saha: 74 }, commentsCount: 38, sharesCount: 21, coffeeTipsDA: 200,
  }),
  amine({
    id: "post-am4", timeAgo: "Hier",
    contentFr: "Rencontre des créateurs du quartier 🤝 On parle contenu local, bons plans et partenariats avec les commerçants. Places limitées, venez avec vos idées !",
    contentAr: "لقاء صناع المحتوى في الحومة 🤝 نهدرو على المحتوى المحلي، العروض والشراكة مع التجار. البلايص محدودة، جيبو أفكاركم !",
    event: { titleFr: "Rencontre des créateurs locaux", titleAr: "لقاء صناع المحتوى المحليين", day: "23", month: "nov.", whenFr: "Lundi · 18h", placeFr: "Café des Frères, Kouba", going: 57 },
    reactions: { rani_jay: 64, hbel: 18 }, commentsCount: 16, sharesCount: 22,
  }),
  amine({
    id: "post-am5", timeAgo: "Il y a 2 j", type: "deal_promo",
    contentFr: "Pour mes abonnés : -25 % sur les écouteurs sans fil chez Amine Tech Corner, cette semaine seulement. Testés pendant un mois, la batterie tient vraiment 🎧",
    contentAr: "لمتابعيني : -25% على الكيتمان بلا خيط عند Amine Tech Corner، هاد السمانة برك. جربتهم شهر، الباتري تصبر بصح 🎧",
    images: [P("ecouteurs.jpg")],
    dealRef: { ...MOCK_DEALS[0], id: "deal-am5", businessName: "Amine Tech Corner", businessId: "biz-am5", titleFr: "Écouteurs sans fil Pro", titleAr: "سماعات بلا خيط", discount: "-25%", originalPrice: 5500, dealPrice: 4100, creatorCommissionDA: 250, category: "Électronique" },
    reactions: { ya3tik_saha: 61, rani_jay: 33 }, commentsCount: 11, sharesCount: 15,
  }),
  amine({
    id: "post-am6", timeAgo: "Il y a 3 j", type: "review", reviewRating: 5,
    contentFr: "Avis : l'atelier de réparation de Ammi Saïd a sauvé mon téléphone en 20 minutes, prix honnête et travail propre. Une adresse à garder ⭐⭐⭐⭐⭐",
    contentAr: "رأيي : ورشة عمي سعيد صلحتلي التيليفون في 20 دقيقة، سومة معقولة وخدمة نقية. عنوان لازم تحفظوه ⭐⭐⭐⭐⭐",
    images: [P("reparation.jpg")],
    reactions: { ya3tik_saha: 97, m3ak: 12 }, commentsCount: 9, sharesCount: 7,
  }),
  amine({
    id: "post-am7", timeAgo: "Il y a 4 j", type: "alert",
    contentFr: "Info utile ⚠️ Coupure d'eau prévue jeudi de 8h à 14h à la Cité 5 Juillet et autour du marché. Pensez à faire des réserves et partagez à vos voisins.",
    contentAr: "معلومة مهمة ⚠️ قطع الما نهار الخميس من 8 حتى 14 في حي 5 جويلية وقرب السوق. خبيو الما وبارطاجيو للجيران.",
    reactions: { m3ak: 120, ya3tik_saha: 46 }, commentsCount: 24, sharesCount: 88,
  }),
  amine({
    id: "post-am8", timeAgo: "Il y a 5 j",
    contentFr: "Le jardin partagé de la cité a enfin ses premières tomates 🍅 Merci aux 30 voisins qui ont donné un coup de main depuis l'été.",
    contentAr: "الجنينة المشتركة تاع الحي جابت أول طماطم 🍅 شكرا للـ 30 جار اللي عاونو من الصيف.",
    images: [P("jardin.jpg"), P("plaid.jpg")],
    reactions: { hbel: 133, ya3tik_saha: 90 }, commentsCount: 19, sharesCount: 10,
  }),
];
