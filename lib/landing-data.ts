export type NavItemId =
  | 'accueil'
  | 'tournois'
  | 'comment-ca-marche'
  | 'regles'
  | 'support';

export type GoalxActionId =
  | 'login'
  | 'signup'
  | 'start-duel'
  | 'tournaments';

export interface NavItemConfig {
  id: NavItemId;
  label: string;
  href: string;
  kind: 'section' | 'route-hook';
  actionId?: GoalxActionId;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'accueil', label: 'Accueil', href: '#accueil', kind: 'section' },
  { id: 'tournois', label: 'Tournois & Duels', href: '#tournois-duels', kind: 'route-hook', actionId: 'tournaments' },
  { id: 'comment-ca-marche', label: 'Comment ça marche', href: '#comment-ca-marche', kind: 'section' },
  { id: 'regles', label: 'Règles', href: '#regles-infos', kind: 'section' },
  { id: 'support', label: 'Support', href: '#support-info', kind: 'section' },
];

export interface StepDescriptionSegment {
  text: string;
  highlight?: boolean;
}

export interface HowItWorksStep {
  id: string;
  stepCode: string;
  title: string;
  segments: StepDescriptionSegment[];
  icon: 'users' | 'gamepad' | 'screenshot';
  accent: 'green' | 'cyan' | 'gold';
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    id: 'step-1',
    stepCode: '01',
    title: 'ENGAGEZ & TROUVEZ UN ADVERSAIRE',
    segments: [
      { text: 'Choisissez votre mise en crédits et affrontez un joueur de ' },
      { text: 'niveau proche', highlight: true },
      { text: ' et ' },
      { text: 'géographiquement compatible', highlight: true },
      { text: ' pour limiter la latence.' },
    ],
    icon: 'users',
    accent: 'green',
  },
  {
    id: 'step-2',
    stepCode: '02',
    title: 'JOUEZ DIRECTEMENT DANS EFOOTBALL™',
    segments: [
      { text: 'Lancez votre match directement dans ' },
      { text: 'eFootball™ sur mobile', highlight: true },
      { text: ' en mode paysage avec votre adversaire désigné.' },
    ],
    icon: 'gamepad',
    accent: 'cyan',
  },
  {
    id: 'step-3',
    stepCode: '03',
    title: 'CONFIRMEZ SOUS 5 MINUTES',
    segments: [
      { text: 'Chaque joueur confirme le score final en envoyant une ' },
      { text: "capture d'écran sous 5 minutes", highlight: true },
      { text: ' pour validation et attribution des gains.' },
    ],
    icon: 'screenshot',
    accent: 'gold',
  },
];

export const RESULT_VERIFICATION_DATA = {
  eyebrow: 'UN RÉSULTAT CONTRÔLÉ',
  titleLine1: 'UNE PREUVE CLAIRE.',
  titleLine2: 'UNE DÉCISION.',
  description:
    "Les captures disponibles sont contrôlées avant le règlement définitif du match. Un joueur ne peut pas bloquer une décision en refusant d'envoyer sa preuve.",
  rules: [
    'Capture à envoyer sous cinq minutes',
    'Une capture claire valide le verdict',
    'Sans preuve, le match reste inachevé',
  ],
  sampleMatch: {
    header: 'RÉSULTAT DU MATCH',
    status: 'VALIDÉ',
    playerOne: { initial: 'K', name: 'KADER_X', division: 'Division 4', score: 3 },
    playerTwo: { initial: 'M', name: 'MOUSSA10', division: 'Division 4', score: 1 },
    winnerLabel: 'Victoire de KADER_X',
    reward: '+900 FCFA',
  },
} as const;
