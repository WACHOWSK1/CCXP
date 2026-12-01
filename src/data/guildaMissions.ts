export interface GuildaMissionInfo {
  id: string;
  guild: string;
  title: string;
  daysLabel: string;
  dayCodes: ('03' | '04' | '05' | '06')[];
  summary: string;
  rewardHint: string;
  accentColor: string;
  activationIds: string[];
  validationHint?: string;
}

export const GUILDA_OFFICIAL_URL = 'https://ccxp.com.br/guilda-ccxp/';

export const GUILDA_ALL_GROUPS = [
  { name: 'Colecionadores', color: '#2563EB' },
  { name: 'Ficção Científica', color: '#14B8A6' },
  { name: 'CCXPeiros', color: '#E11D48' },
  { name: 'Filmes & Séries', color: '#F59E0B' },
  { name: 'RPG & Board Games', color: '#EA580C' },
  { name: 'Fantasia', color: '#65A30D' },
  { name: 'Quadrinhos', color: '#0284C7' },
  { name: 'Otaku', color: '#7C3AED' },
  { name: 'K-Content', color: '#C084FC' }
] as const;

export const GUILDA_MISSIONS: GuildaMissionInfo[] = [
  {
    id: 'gm-senha-cena',
    guild: 'Filmes & Séries',
    title: 'A Senha Está na Cena',
    daysLabel: 'Qui 03/12',
    dayCodes: ['03'],
    summary:
      'Encontre cenas, tire fotos e teste sua memória de filmes e séries explorando o Magic Market.',
    rewardHint: 'Os 80 primeiros a acertar a etapa final ganham um prêmio!',
    accentColor: '#F59E0B',
    activationIds: ['at-auuutkdk0dg67z9x9y6svmc5'],
    validationHint: '16:00–17:00 • Magic Market'
  },
  {
    id: 'gm-trono-anel',
    guild: 'Fantasia',
    title: 'Do Trono ao Anel',
    daysLabel: 'Qui 03/12',
    dayCodes: ['03'],
    summary:
      'Três fotos em diferentes mundos de fantasia — de Westeros à Terra-Média — para explorar a magia da CCXP26.',
    rewardHint: 'Prêmio secreto e colecionável (enquanto durar o estoque)',
    accentColor: '#65A30D',
    activationIds: ['at-eum4m2sinbvsr3ae5w65vbyr'],
    validationHint: '18:00–19:00 • Magic Market'
  },
  {
    id: 'gm-trilha-heroi',
    guild: 'RPG & Board Games',
    title: 'Trilha do Herói*',
    daysLabel: '03, 04, 05 e 06/12',
    dayCodes: ['03', '04', '05', '06'],
    summary:
      'Missão com variação diária focada em um tipo de herói por dia: Dia 1 Herói Guerreiro (03/12), Dia 2 Herói Encantado (04/12), Dia 3 Herói Cativante (05/12) e etapa especial de domingo (06/12).',
    rewardHint: 'Insígnia/recompensa diária na validação',
    accentColor: '#EA580C',
    activationIds: [
      'at-rk0bk3ra5b9l8uv4ljhp1g1w',
      'at-bnsak56gpayjl1027ei5xvnd',
      'at-pppia8ma9azmvo76k04ex0l2'
    ],
    validationHint: 'Qui 19:30 • Sex 18:00 • Sáb 19:30'
  },
  {
    id: 'gm-fotos-premiar',
    guild: 'Fantasia',
    title: 'Fotos para Todos Premiar',
    daysLabel: 'Sex 04/12',
    dayCodes: ['04'],
    summary:
      'Tire 3 fotos para celebrar o Fellowship Forever e viver o melhor da Terra-Média na CCXP26.',
    rewardHint: 'Prêmio secreto e colecionável na validação',
    accentColor: '#65A30D',
    activationIds: ['at-e86xvg48j7cplxk23gi0vrp8'],
    validationHint: '16:00–17:00 • Magic Market'
  },
  {
    id: 'gm-colecionadores',
    guild: 'Colecionadores',
    title: 'Colecionadores de Memórias',
    daysLabel: 'Sáb 05/12',
    dayCodes: ['05'],
    summary:
      'Mostre sua paixão pelo hobby de colecionar e complete os desafios da comunidade junto a outros colecionadores.',
    rewardHint: 'Fita/recompensa da Guilda (sujeita a estoque)',
    accentColor: '#2563EB',
    activationIds: ['at-jv2wx49ueyugoc2ertdpzxfr'],
    validationHint: '17:45–18:45 • Magic Market'
  },
  {
    id: 'gm-caca-artes',
    guild: 'Quadrinhos',
    title: 'Caça às Artes: Multiverso dos Quadrinhos',
    daysLabel: 'Sáb 05/12',
    dayCodes: ['05'],
    summary:
      'Explore o Artists’ Valley e fotografe 3 artes: 1 de Senhor dos Anéis, 1 do Universo Absoluto da DC e 1 obra autoral.',
    rewardHint: 'Apresente as 3 fotos no Magic Market para garantir sua recompensa!',
    accentColor: '#0284C7',
    activationIds: ['at-lwgot7ng6qulnwdy34wzngx1'],
    validationHint: '16:00–17:00 • Magic Market'
  },
  {
    id: 'gm-passaporte-ccxpeiro',
    guild: 'CCXPeiros',
    title: 'Passaporte CCXPeiro',
    daysLabel: 'Dom 06/12',
    dayCodes: ['06'],
    summary:
      'Viva a CCXP por inteiro: registre 3 acontecimentos pelo pavilhão, sempre bem acompanhado.',
    rewardHint: 'Ganhe a sua ribbon oficial de CCXPeiro!',
    accentColor: '#E11D48',
    activationIds: ['at-guilda-passaporte-ccxpeiro'],
    validationHint: 'Domingo 06/12 • Magic Market'
  },
  {
    id: 'gm-passaporte-asia',
    guild: 'Otaku & K-Content',
    title: 'Passaporte Ásia: K-Content & Otaku',
    daysLabel: 'Dom 06/12',
    dayCodes: ['06'],
    summary:
      'Explore os universos do K-Content e da Cultura Otaku escolhendo 3 entre 6 desafios pelo evento.',
    rewardHint: 'Registre sua jornada e valide para conquistar sua recompensa!',
    accentColor: '#7C3AED',
    activationIds: ['at-guilda-passaporte-asia'],
    validationHint: 'Domingo 06/12 • Magic Market'
  }
];
