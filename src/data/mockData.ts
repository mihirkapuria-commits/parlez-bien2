import { User, ReadingSentenceItem, SpeakingChallengeItem, WritingTaskItem, ListeningExerciseItem, ExamQuestionItem, CulturalArticle, RecommendedResource, AdminSettings } from '../types';

export const INITIAL_ADMIN_SETTINGS: AdminSettings = {
  coursePrice: 3500,
  gstRate: 18,
  billingIntervalUnit: 'year',
  billingIntervalCount: 1,
  billingCustomDays: 30,
  trialDurationMinutes: 5,
  renewalPrice: 3500,
  announcement: "Unlimited French practice with your personal AI teacher."
};

export const MOCK_USERS: User[] = [
  {
    id: 'usr-1',
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    phone: '+91 98765 43210',
    password: 'password123',
    explanationLanguage: 'Hindi',
    objective: 'tef_canada',
    proficiency: 'B1',
    role: 'student',
    subscription: {
      active: true,
      expiryDate: '2029-12-08',
      plan: 'ParlezBien 3-Year TEF Canada Immersion',
      trialActive: false,
      trialStartedAt: 0,
      trialDurationMinutes: 5,
      paymentRef: 'PAY_IN_984729104'
    },
    streak: 14,
    xp: 2850,
    createdAt: '2026-11-01'
  },
  {
    id: 'usr-admin',
    name: 'Dr. Hélène Laurent (Director)',
    email: 'admin@parlezbien.com',
    phone: '+91 91111 22222',
    password: 'admin123',
    explanationLanguage: 'English',
    objective: 'general',
    proficiency: 'C2',
    role: 'admin',
    subscription: {
      active: true,
      expiryDate: '2035-12-08',
      plan: 'Administrator Access',
      trialActive: false,
      trialStartedAt: 0,
      trialDurationMinutes: 5
    },
    streak: 365,
    xp: 99999,
    createdAt: '2025-01-01'
  }
];

export const MOCK_READING_SENTENCES: ReadingSentenceItem[] = [
  {
    id: 'rd-1',
    level: 'A1',
    french: "Bonjour! Je m'appelle Aarav et je prépare mon examen TEF Canada pour immigrer à Montréal.",
    translation: "Hello! My name is Aarav and I am preparing for my TEF Canada exam to immigrate to Montreal."
  },
  {
    id: 'rd-2',
    level: 'A2',
    french: "J'habite à New Delhi et je travaille comme ingénieur logiciel. J'étudie le français tous les jours pendant une heure.",
    translation: "I live in New Delhi and I work as a software engineer. I study French every day for one hour."
  },
  {
    id: 'rd-3',
    level: 'B1',
    french: "La maîtrise de la langue française est essentielle pour réussir son intégration professionnelle et culturelle au Canada.",
    translation: "Mastery of the French language is essential for successful professional and cultural integration in Canada."
  },
  {
    id: 'rd-4',
    level: 'B2',
    french: "Selon les exigences d'Immigration, Réfugiés et Citoyenneté Canada, les candidats doivent atteindre le niveau B2 pour obtenir le maximum de points.",
    translation: "According to Immigration, Refugees and Citizenship Canada requirements, candidates must reach Level B2 to obtain maximum points."
  }
];

export const MOCK_SPEAKING_CHALLENGES: SpeakingChallengeItem[] = [
  {
    id: 'spk-1',
    level: 'B1',
    titleFrench: "Présentez-vous et expliquez vos motivations pour le Canada",
    titleExplanation: "Introduce yourself and explain your motivations for Canada",
    prompt: "Parlez de votre parcours professionnel, de votre famille et pourquoi vous avez choisi le Canada (Québec ou Ontario) pour votre projet d'immigration.",
    sampleKeyPhrases: [
      "Je travaille dans le domaine de...",
      "Mon projet d'immigration au Canada repose sur...",
      "J'apprécie particulièrement la diversité culturelle du Canada..."
    ]
  },
  {
    id: 'spk-2',
    level: 'B2',
    titleFrench: "Convaincre un employeur québécois lors d'un entretien",
    titleExplanation: "Convince a Quebec employer during an interview",
    prompt: "Argumentez sur vos compétences techniques, votre capacité d'adaptation et votre volonté de vous intégrer dans la société québécoise.",
    sampleKeyPhrases: [
      "Fort de mon expérience de dix ans en...",
      "Je suis habitué à travailler en équipe agile...",
      "Je m'engage à parfaire mon vocabulaire professionnel québécois..."
    ]
  }
];

export const MOCK_WRITING_TASKS: WritingTaskItem[] = [
  {
    id: 'wrt-1',
    type: 'tef_section_a',
    title: 'TEF Section A: Lettre d’information (Réclamation)',
    prompt: "Vous avez acheté un appareil électroménager dans un grand magasin à Montréal, mais il est tombé en panne après trois jours. Écrivez une lettre au directeur du magasin pour demander un échange ou un remboursement complet (160 à 200 mots).",
    suggestedWordCount: 180,
    sampleGoodResponse: "Monsieur le Directeur,\n\nJe vous écris pour vous faire part de mon mécontentement concernant un lave-linge acheté dans votre succursale de Montréal le 10 mai dernier (facture n°45892). Malheureusement, l'appareil est tombé en panne après seulement trois jours d'utilisation normale...\n\nJe vous prie d'agréer, Monsieur le Directeur, mes salutations distinguées."
  },
  {
    id: 'wrt-2',
    type: 'tef_section_b',
    title: 'TEF Section B: Essai argumenté (Télétravail)',
    prompt: "De plus en plus d'entreprises adoptent le télétravail permanent. Pensez-vous que cette modalité nuit à la cohésion d'équipe ? Donnez votre point de vue argumenté avec des exemples précis (200 à 250 mots).",
    suggestedWordCount: 220,
    sampleGoodResponse: "Le télétravail s'est imposé comme une révolution dans le monde professionnel moderne. S'il offre une flexibilité appréciable, certains estiment qu'il fragilise le lien social..."
  }
];

export const MOCK_LISTENING_EXERCISES: ListeningExerciseItem[] = [
  {
    id: 'lst-1',
    title: 'Annonce dans le métro de Montréal (STM)',
    level: 'A2',
    audioDuration: '1 min 15 sec',
    audioScript: "Attention, mesdames et messieurs. En raison de travaux de maintenance sur la ligne orange, le service sera interrompu entre les stations Berri-UQAM et Place-d'Armes. Des navettes de bus gratuites sont mises à votre disposition à la sortie de chaque station. Nous vous remercions de votre compréhension.",
    questions: [
      {
        id: 1,
        question: "Quel moyen de transport est concerné par l'interruption ?",
        options: ["Le train de banlieue", "Le métro (ligne orange)", "Le bus urbain", "Le traversier"],
        correctIndex: 1,
        explanation: "L'annonce mentionne explicitement des travaux sur la ligne orange du métro."
      },
      {
        id: 2,
        question: "Que propose-t-on aux voyageurs pour remplacer le métro ?",
        options: ["Un remboursement de ticket", "Des taxis gratuits", "Des navettes de bus gratuites", "De marcher à pied"],
        correctIndex: 2,
        explanation: "Le texte indique que des navettes de bus gratuites sont mises à disposition."
      }
    ]
  }
];

export const MOCK_CULTURAL_ARTICLES: CulturalArticle[] = [
  {
    id: 'cul-1',
    category: 'canada',
    title: "Le Français au Canada : Histoire et Particularités du Québec",
    summary: "Découvrez comment la langue française s'est enracinée en Amérique du Nord depuis le XVIIe siècle et son rôle central dans l'identité canadienne.",
    content: "L'histoire du français au Canada débute avec les voyages de Jacques Cartier en 1534 et la fondation de Québec par Samuel de Champlain en 1608. Aujourd'hui, plus de 7 millions de Canadiens ont le français comme langue maternelle, principalement au Québec, mais aussi dans des communautés dynamiques en Ontario, au Nouveau-Brunswick et dans l'Ouest canadien. Le français québécois possède des expressions et une intonation uniques qui font la richesse de la francophonie mondiale.",
    readTime: "6 min",
    imageUrl: "https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=800&q=80",
    quiz: [
      {
        question: "Qui a fondé la ville de Québec en 1608 ?",
        options: ["Jacques Cartier", "Samuel de Champlain", "Napoléon Bonaparte", "Le comte de Frontenac"],
        correctIndex: 1,
        explanation: "Samuel de Champlain a fondé la ville de Québec en 1608, marquant le début de la colonisation française pérenne."
      }
    ]
  },
  {
    id: 'cul-2',
    category: 'history',
    title: "La Révolution Française et les Droits de l'Homme",
    summary: "Comment l'année 1789 a transformé la France et façonné les valeurs républicaines universelles de Liberté, Égalité, Fraternité.",
    content: "La Révolution française (1789-1799) a aboli l'Ancien Régime et proclamé la Déclaration des droits de l'homme et du citoyen. Cette période a profondément bouleversé non seulement la France, mais l'ensemble du monde occidental en affirmant la souveraineté de la nation et l'égalité de tous les citoyens devant la loi.",
    readTime: "8 min",
    imageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    quiz: [
      {
        question: "Quelle est la devise nationale issue de cette époque ?",
        options: ["Travail, Famille, Patrie", "Liberté, Égalité, Fraternité", "Paix, Justice, Progrès", "Unité, Force, Prospérité"],
        correctIndex: 1,
        explanation: "La devise officielle de la République française est Liberté, Égalité, Fraternité."
      }
    ]
  }
];

export const MOCK_RECOMMENDED_RESOURCES: RecommendedResource[] = [
  {
    id: 'res-1',
    type: 'newspaper',
    title: 'Le Devoir',
    authorOrArtist: 'Quotidien indépendant québécois',
    description: 'Un journal de référence à Montréal pour perfectionner son vocabulaire journalistique et comprendre les enjeux politiques et culturels du Canada francophone.',
    level: 'B2 / C1',
    externalLink: 'https://www.ledevoir.com',
    imageUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'res-2',
    type: 'book',
    title: 'Grammaire Progressive du Français (CLE International)',
    authorOrArtist: 'Maia Grégoire & Odile Thiévenaz',
    description: 'La référence absolue pour maîtriser la grammaire française de débutant à avancé avec des exercices pratiques corrigés.',
    level: 'A1 - C1',
    externalLink: 'https://www.cle-international.com',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'res-3',
    type: 'music',
    title: 'Céline Dion & Stromae',
    authorOrArtist: 'Artistes de la Francophonie',
    description: 'Écoutez les plus grands succès de la chanson française et québécoise pour améliorer votre compréhension auditive naturelle.',
    level: 'Tous niveaux',
    externalLink: 'https://open.spotify.com',
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80'
  }
];
