/** Communautés (données reprises et adaptées du projet chakayen?). */
export interface Community { id: string; name: string; nameAr: string; members: number; place: string; tone: string; description: string; activity: string; cover?: string }
export interface ThreadReply { author: string; text: string; time: string }
export const GROUP_PEOPLE: Record<string, { name: string; initials: string; hue: string }> = {
  samy: { name: "Samy Haddad", initials: "SH", hue: "#6B7A35" },
  nadia: { name: "Nadia Boudiaf", initials: "NB", hue: "#C4552D" },
  ines: { name: "Ines Boudiaf", initials: "IB", hue: "#3A7CA5" },
  karim: { name: "Karim Benchikh", initials: "KB", hue: "#1F5E8C" },
  yacine: { name: "Yacine Ferhat", initials: "YF", hue: "#2E8C74" },
  leila: { name: "Leïla Kaci", initials: "LK", hue: "#B26A00" },
  yasmine: { name: "Yasmine Hadj", initials: "YH", hue: "#8B4A9C" },
  rafik: { name: "Rafik Mebarki", initials: "RM", hue: "#1559A0" },
  nour: { name: "Nour El Houda", initials: "NH", hue: "#0E6B6B" },
  amine: { name: "Amine", initials: "AM", hue: "#0E6B6B" },
};
export const COMMUNITIES: Community[] = [
  { id: "g1", nameAr: "تضامن باب الزوار", cover: "/assets/products/jardin.jpg", name: "Bab Ezzouar Entraide", members: 4820, place: "Alger", tone: "primary", description: "Objets perdus, coups de main, infos du quartier.", activity: "32 nouveaux messages" },
  { id: "g2", nameAr: "عروض وهران", cover: "/assets/products/event-front-de-mer.jpg", name: "Oran Bons Plans", members: 12400, place: "Oran", tone: "warm", description: "Les meilleures adresses et réductions d'El Bahia.", activity: "Très actif aujourd'hui" },
  { id: "g3", nameAr: "طلبة جامعة وهران", name: "Étudiants USTO", members: 6310, place: "Oran", tone: "glow", description: "Cours, colocations, stages et vie de campus.", activity: "Forum chakayen? jeudi" },
  { id: "g4", nameAr: "الجزائر الخضراء", name: "Green Algérie", members: 9150, place: "National", tone: "win", description: "Tri, compost, nettoyages de plages et gestes verts.", activity: "Nettoyage des Sablettes samedi" },
  { id: "g5", nameAr: "رائدات الأعمال في الجزائر", name: "Entrepreneures d'Algérie", members: 3870, place: "National", tone: "ember", description: "Femmes porteuses de projets : formation, financement, mentorat.", activity: "Atelier e-commerce demain" },
  { id: "g6", nameAr: "كرة حي 5 جويلية", name: "Foot de la cité 5 Juillet", members: 420, place: "Bab Ezzouar", tone: "primary", description: "Matchs du vendredi et tournoi inter-cités.", activity: "Match vendredi 17 h" },
];

export interface GroupThread {
  id: string;
  author: string;
  text: string;
  time: string;
  replies: number;
  likes: number;
  pinned?: boolean;
  tag?: string;
}

export interface GroupEvent {
  id: string;
  title: string;
  when: string;
  place: string;
  going: number;
}

export interface GroupDetail {
  members: string[];
  rules: string[];
  threads: GroupThread[];
  events: GroupEvent[];
}

export const GROUP_DETAILS: Record<string, GroupDetail> = {
  g1: {
    members: ["samy", "nadia", "ines", "karim", "yacine"],
    rules: ["Entraide d'abord, jamais de vente forcée", "Objets trouvés : photo + lieu exact", "Respect, pas de politique partisane"],
    threads: [
      { id: "g1t1", author: "nadia", text: "Clés trouvées devant la pharmacie de la cité 5 Juillet, porte-clés bleu. Je les ai déposées chez le boulanger Amrani.", time: "il y a 25 min", replies: 8, likes: 41, pinned: true, tag: "Objet trouvé" },
      { id: "g1t2", author: "samy", text: "Coupure d'eau prévue demain de 9 h à 14 h côté Rabia Tahar, d'après la SEAAL. Pensez à faire des réserves.", time: "il y a 1 h", replies: 14, likes: 96, tag: "Info quartier" },
      { id: "g1t3", author: "ines", text: "Quelqu'un aurait une échelle à prêter samedi matin ? Je rends avec un bon gâteau 🍰", time: "il y a 3 h", replies: 5, likes: 18, tag: "Coup de main" },
    ],
    events: [
      { id: "g1e1", title: "Nettoyage du jardin public", when: "Samedi · 9 h", place: "Jardin de la cité 1 200 logements", going: 46 },
      { id: "g1e2", title: "Collecte de fournitures scolaires", when: "Dim. 24 nov · 10 h", place: "Maison de jeunes", going: 23 },
    ],
  },
  g2: {
    members: ["leila", "yasmine", "rafik"],
    rules: ["Un bon plan = un lieu, un prix, une date", "Pas de faux avis, ils sont vérifiés", "Les pros passent par la Marketplace"],
    threads: [
      { id: "g2t1", author: "leila", text: "Le nouveau rooftop de Front de Mer fait -30 % sur les jus jusqu'à 18 h avec le bon chakayen?. Vue incroyable sur le port.", time: "il y a 40 min", replies: 22, likes: 210, pinned: true, tag: "Bon plan" },
      { id: "g2t2", author: "yasmine", text: "Une bonne adresse pour réparer un vélo à Bir El Djir ? Les freins ont lâché 😅", time: "il y a 2 h", replies: 9, likes: 12, tag: "Question" },
    ],
    events: [{ id: "g2e1", title: "Balade gourmande à Sidi El Houari", when: "Vendredi · 16 h", place: "Place du 1er Novembre", going: 88 }],
  },
  g3: {
    members: ["yacine", "yasmine", "leila"],
    rules: ["Partage de cours : citez la source", "Colocations : annonces vérifiées uniquement", "Entraide avant les partiels 💪"],
    threads: [
      { id: "g3t1", author: "yacine", text: "Je partage mes fiches d'algorithmique S3, propres et corrigées. Lien dans les commentaires.", time: "il y a 1 h", replies: 31, likes: 154, pinned: true, tag: "Cours" },
      { id: "g3t2", author: "yasmine", text: "Cherche coloc fille près de la fac, budget 12 000 DA/mois.", time: "il y a 5 h", replies: 6, likes: 9, tag: "Colocation" },
    ],
    events: [{ id: "g3e1", title: "Forum chakayen? des stages", when: "Jeudi · 10 h", place: "Amphi A, USTO", going: 312 }],
  },
  g4: {
    members: ["ines", "nour", "karim", "samy"],
    rules: ["Chaque action est documentée en photo", "Matériel prêté, matériel rendu", "On laisse les lieux plus propres qu'à l'arrivée"],
    threads: [
      { id: "g4t1", author: "karim", text: "Bilan du nettoyage d'El Eulma : 320 kg de déchets triés, merci aux 64 bénévoles ! Prochaine étape : un composteur collectif.", time: "il y a 2 h", replies: 18, likes: 402, pinned: true, tag: "Bilan" },
      { id: "g4t2", author: "nour", text: "Astuce : les marcs de café font un excellent engrais pour les plantes d'intérieur 🌿", time: "hier", replies: 11, likes: 87, tag: "Geste vert" },
    ],
    events: [
      { id: "g4e1", title: "Nettoyage des Sablettes", when: "Samedi · 8 h 30", place: "Plage des Sablettes, Alger", going: 156 },
      { id: "g4e2", title: "Atelier compost en balcon", when: "Mer. 27 nov · 18 h", place: "En ligne", going: 74 },
    ],
  },
  g5: {
    members: ["nour", "nadia", "yasmine", "ines"],
    rules: ["Bienveillance et confidentialité des projets", "Mentorat gratuit, pas de démarchage", "Partagez vos réussites, même petites"],
    threads: [
      { id: "g5t1", author: "nour", text: "J'ai ouvert ma boutique déco sur la Marketplace il y a un mois : 47 commandes ! Je partage mon retour d'expérience jeudi.", time: "il y a 3 h", replies: 26, likes: 233, pinned: true, tag: "Réussite" },
      { id: "g5t2", author: "nadia", text: "Quelles démarches pour le statut d'auto-entrepreneur ? Retours d'expérience bienvenus.", time: "hier", replies: 19, likes: 44, tag: "Question" },
    ],
    events: [{ id: "g5e1", title: "Atelier e-commerce : ouvrir sa boutique", when: "Demain · 18 h", place: "En ligne · Académie chakayen?", going: 129 }],
  },
  g6: {
    members: ["samy", "yacine", "karim"],
    rules: ["Ponctualité : 16 h 45 au terrain", "Fair-play obligatoire", "Inscriptions au tournoi avant mercredi"],
    threads: [
      { id: "g6t1", author: "samy", text: "Il manque 2 joueurs pour vendredi, équipe des bleus. Qui est chaud ? ⚽", time: "il y a 15 min", replies: 12, likes: 27, pinned: true, tag: "Match" },
    ],
    events: [{ id: "g6e1", title: "Match du vendredi", when: "Vendredi · 17 h", place: "Stade de la cité 5 Juillet", going: 18 }],
  },
};

export const THREAD_REPLIES: Record<string, ThreadReply[]> = {
  g1t1: [
    { author: "samy", text: "Ce sont peut-être celles du voisin du 3e, il les cherchait ce matin. Je lui passe le message.", time: "il y a 20 min" },
    { author: "ines", text: "Saha Nadia, c'est ça l'esprit de la houma 👏", time: "il y a 12 min" },
  ],
  g1t2: [
    { author: "karim", text: "Merci pour l'info ! Ça touche aussi la cité des Annassers ?", time: "il y a 50 min" },
    { author: "samy", text: "D'après l'avis, seulement le côté Rabia Tahar et la rue des Frères Bouadou.", time: "il y a 45 min" },
    { author: "nadia", text: "Je remplis les jerricans ce soir, merci Samy.", time: "il y a 30 min" },
  ],
  g1t3: [
    { author: "yacine", text: "J'en ai une de 3 m, passe la prendre vendredi soir. Le gâteau est obligatoire 😄", time: "il y a 2 h" },
  ],
  g2t1: [
    { author: "yasmine", text: "Testé hier, le jus d'orange pressé est top et la vue au coucher du soleil… ✨", time: "il y a 30 min" },
    { author: "rafik", text: "Le bon marche aussi le week-end ?", time: "il y a 25 min" },
    { author: "leila", text: "Oui, du jeudi au samedi, jusqu'à 18 h.", time: "il y a 20 min" },
  ],
  g2t2: [
    { author: "leila", text: "Atelier Cycles El Bahia, près du rond-point. Réparation en 30 min, prix honnêtes.", time: "il y a 1 h" },
    { author: "samy", text: "Pense à vérifier les patins avant, c'est souvent juste ça.", time: "il y a 1 h" },
  ],
  g3t1: [
    { author: "yasmine", text: "Tu me sauves pour le partiel de jeudi, merci Yacine !", time: "il y a 50 min" },
    { author: "rafik", text: "Tu as aussi les corrigés du TD 4 sur les arbres ?", time: "il y a 40 min" },
    { author: "yacine", text: "Je les ajoute ce soir, avec les exercices sur les graphes.", time: "il y a 35 min" },
  ],
  g3t2: [
    { author: "ines", text: "Une amie libère une chambre à Ben Aknoun en janvier, je t'envoie son contact en privé.", time: "il y a 4 h" },
  ],
  g4t1: [
    { author: "nour", text: "Bravo à toute l'équipe ! Pour le composteur, la commune peut fournir les bacs ?", time: "il y a 1 h" },
    { author: "karim", text: "On a rendez-vous à l'APC lundi, je vous tiens au courant ici.", time: "il y a 1 h" },
  ],
  g4t2: [
    { author: "yasmine", text: "Et les coquilles d'œufs écrasées aussi, mes plantes adorent.", time: "hier" },
    { author: "karim", text: "Astuce validée, je la mets dans le guide du composteur.", time: "hier" },
  ],
  g5t1: [
    { author: "nadia", text: "Félicitations Nour ! Tu passes par quel transporteur pour les autres wilayas ?", time: "il y a 2 h" },
    { author: "nour", text: "La livraison partenaire de la Marketplace, je dépose au point relais et c'est réglé.", time: "il y a 2 h" },
    { author: "rafik", text: "Je viens jeudi, j'ai plein de questions sur les photos produits.", time: "il y a 1 h" },
  ],
  g5t2: [
    { author: "nour", text: "Inscription en ligne puis passage à l'ANAE avec ta pièce d'identité. Compte une semaine.", time: "hier" },
    { author: "rafik", text: "Garde bien ton attestation, elle sert pour ouvrir le compte pro sur chakayen?.", time: "hier" },
  ],
  g6t1: [
    { author: "yacine", text: "Moi ! Je peux jouer derrière.", time: "il y a 10 min" },
    { author: "rafik", text: "Chaud aussi, c'est à quelle heure ?", time: "il y a 8 min" },
    { author: "samy", text: "20 h au stade de proximité de la cité. Plus qu'un joueur 🔥", time: "il y a 5 h" },
  ],
};
