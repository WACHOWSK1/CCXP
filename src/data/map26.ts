import { normalizeText } from './ccxpData';

export type MapPinGroup = 'acessos' | 'areas' | 'experiencias' | 'marcas' | 'estudios' | 'lojas';

export interface MapPinPoint {
  x: number;
  y: number;
}

export interface MapPinItem {
  id: number;
  name: string;
  group: MapPinGroup;
  points: MapPinPoint[];
  orgId?: string;
  aliases?: string[];
}

export const MAP_GROUP_META: Record<MapPinGroup, { label: string; color: string; pillClass: string }> = {
  acessos: { label: 'Acessos', color: '#0284C7', pillClass: 'bg-sky-500/20 text-sky-400 border-sky-400/40' },
  areas: { label: 'Áreas CCXP', color: '#7C3AED', pillClass: 'bg-violet-500/20 text-violet-300 border-violet-400/40' },
  experiencias: { label: 'Experiências', color: '#EA580C', pillClass: 'bg-orange-500/20 text-orange-300 border-orange-400/40' },
  marcas: { label: 'Marcas Parceiras', color: '#EC3986', pillClass: 'bg-[#EC3986]/20 text-[#FF69AC] border-[#EC3986]/40' },
  estudios: { label: 'Estúdios', color: '#10B981', pillClass: 'bg-emerald-500/20 text-emerald-400 border-emerald-400/40' },
  lojas: { label: 'Lojas', color: '#D97706', pillClass: 'bg-amber-500/20 text-amber-400 border-amber-400/40' }
};

export const MAP_GATES = [
  { id: 1, label: 'P1', title: 'Portão 1', x: 83.07, y: 66.21 },
  { id: 2, label: 'P2', title: 'Portão 2', x: 76.38, y: 71.93 },
  { id: 3, label: 'P3', title: 'Portão 3', x: 67.48, y: 71.93 },
  { id: 4, label: 'P4', title: 'Portão 4 (Acesso ao Mezanino)', x: 58.68, y: 71.93 },
  { id: 5, label: 'P5', title: 'Portão 5', x: 48.93, y: 71.93 }
] as const;

export const MAP_ZONES = [
  { label: 'MAGIC MARKET', x: 9.8, y: 31.5, color: '#A855F7' },
  { label: 'ARTISTS’ VALLEY', x: 48.6, y: 61.5, color: '#0284C7' },
  { label: 'PALCO BLAST!', x: 77.2, y: 20.5, color: '#A855F7' },
  { label: 'PALCO OMELETE', x: 78.0, y: 46.5, color: '#F97316' },
  { label: 'PALCO THUNDER', x: 84.8, y: 30.0, color: '#EC3986' },
  { label: 'PRAÇA DE ALIMENTAÇÃO', x: 45.0, y: 22.8, color: '#EA580C' }
] as const;

export const OFFICIAL_MAP_PINS: MapPinItem[] = [
  { id: 1, name: "Entrada de Convidados", group: 'acessos', points: [{ x: 77.36, y: 77.55 }], aliases: ["acesso", "convidados"] },
  { id: 2, name: "Entrada e Saída Público Geral", group: 'acessos', points: [{ x: 75.4, y: 77.55 }, { x: 67.03, y: 77.55 }, { x: 58.23, y: 77.55 }], aliases: ["entrada", "saida", "portao"] },
  { id: 3, name: "Entrada Preferencial", group: 'acessos', points: [{ x: 84.0, y: 71.71 }], aliases: ["pcd", "preferencial", "acessibilidade"] },
  { id: 4, name: "Estacionamento", group: 'acessos', points: [{ x: 96.65, y: 54.93 }], aliases: ["carro", "parking"] },
  { id: 5, name: "Transfer do Metrô", group: 'acessos', points: [{ x: 94.55, y: 73.42 }], aliases: ["metro", "jabaquara", "onibus", "transporte"] },
  { id: 6, name: "Arena de Combates Medievais", group: 'areas', points: [{ x: 9.2, y: 48.53 }], orgId: "org-ccxp", aliases: ["medieval", "magic market"] },
  { id: 7, name: "Camarins Cosplay / Coshelp", group: 'areas', points: [{ x: 20.6, y: 26.35 }], orgId: "org-ccxp", aliases: ["cosplay", "coshelp", "camarim"] },
  { id: 8, name: "Camarote Omelete", group: 'areas', points: [{ x: 76.5, y: 39.29 }], orgId: "org-ccxp", aliases: ["omelete", "palco omelete"] },
  { id: 9, name: "Dimensão RPG", group: 'areas', points: [{ x: 10.3, y: 49.1 }], orgId: "org-ccxp", aliases: ["rpg", "magic market", "mesas"] },
  { id: 10, name: "Épico Matrimônio", group: 'areas', points: [{ x: 11.17, y: 50.3 }], orgId: "org-ccxp", aliases: ["casamento", "matrimonio", "magic market"] },
  { id: 11, name: "Excalibur by Univ. Cruzeiro do Sul", group: 'areas', points: [{ x: 12.13, y: 49.1 }], orgId: "org-universidade-cruzeiro-do-sul", aliases: ["excalibur", "espada"] },
  { id: 12, name: "Palco Magic", group: 'areas', points: [{ x: 13.0, y: 49.72 }], orgId: "org-ccxp", aliases: ["palco magic", "magic market"] },
  { id: 13, name: "Palco Universe by Univ. Cruzeiro do Sul", group: 'areas', points: [{ x: 18.77, y: 42.15 }], orgId: "org-universidade-cruzeiro-do-sul", aliases: ["palco universe", "cosplay"] },
  { id: 14, name: "Arena Vingadores: Doutor Destino", group: 'experiencias', points: [{ x: 58.33, y: 45.96 }], orgId: "org-disney", aliases: ["vingadores", "avengers", "marvel", "doutor destino"] },
  { id: 15, name: "Batman, A Exposição", group: 'experiencias', points: [{ x: 30.27, y: 47.71 }], orgId: "org-warner-bros-consumer-products", aliases: ["batman", "dc", "exposicao"] },
  { id: 16, name: "The Lord of the Rings", group: 'experiencias', points: [{ x: 28.57, y: 34.32 }], orgId: "org-warner-bros-consumer-products", aliases: ["senhor dos aneis", "lotr", "terra-media"] },
  { id: 17, name: "One Piece Grand Showcase by Toei Animation", group: 'experiencias', points: [{ x: 19.97, y: 56.35 }], orgId: "org-toei-animation", aliases: ["one piece", "toei", "anime"] },
  { id: 18, name: "3 Corações e Harry Potter", group: 'marcas', points: [{ x: 39.21, y: 45.96 }], orgId: "org-3-coracoes", aliases: ["cafe", "harry potter"] },
  { id: 19, name: "ADV Tattoo", group: 'marcas', points: [{ x: 31.32, y: 57.51 }], orgId: "org-adv-tattoo", aliases: ["tatuagem", "tattoo"] },
  { id: 20, name: "Albany", group: 'marcas', points: [{ x: 57.79, y: 54.28 }], orgId: "org-albany" },
  { id: 21, name: "BB | Visa", group: 'marcas', points: [{ x: 62.89, y: 45.96 }], orgId: "org-bb-visa", aliases: ["banco do brasil", "visa", "caramelo", "pelucia"] },
  { id: 22, name: "Capcom", group: 'marcas', points: [{ x: 53.12, y: 34.32 }], orgId: "org-capcom", aliases: ["resident evil", "street fighter", "monster hunter", "mega man"] },
  { id: 23, name: "CCG", group: 'marcas', points: [{ x: 34.63, y: 50.86 }], orgId: "org-city-class-games", aliases: ["city class games", "card game"] },
  { id: 24, name: "Ciberland", group: 'marcas', points: [{ x: 35.8, y: 60.92 }], orgId: "org-ciberland", aliases: ["ciberland"] },
  { id: 25, name: "Cup Noodles", group: 'marcas', points: [{ x: 53.11, y: 39.24 }, { x: 32.58, y: 25.27 }], orgId: "org-cup-noodles", aliases: ["nissin", "escape room", "epic street"] },
  { id: 26, name: "Dan Da Dan", group: 'marcas', points: [{ x: 31.9, y: 39.25 }], orgId: "org-dan-dan-dan", aliases: ["dandadan", "anime"] },
  { id: 27, name: "Epic Patties Gotham City", group: 'marcas', points: [{ x: 28.91, y: 68.42 }], orgId: "org-patties-burger", aliases: ["patties", "burger", "hamburguer", "batman"] },
  { id: 28, name: "Fanta", group: 'marcas', points: [{ x: 49.19, y: 27.21 }], orgId: "org-fanta", aliases: ["praca de alimentacao", "refrigerante", "fabrica assombrada", "escape room", "copo led"] },
  { id: 29, name: "Funko", group: 'marcas', points: [{ x: 49.74, y: 34.32 }], orgId: "org-funko", aliases: ["funko pop", "candide", "colecionaveis"] },
  { id: 30, name: "Honda e Kuromi", group: 'marcas', points: [{ x: 54.87, y: 39.24 }], orgId: "org-honda", aliases: ["honda", "kuromi", "sanrio", "almofadas"] },
  { id: 31, name: "Instituto Ayrton Senna", group: 'marcas', points: [{ x: 79.02, y: 70.11 }], orgId: "org-instituto-ayrton-senna", aliases: ["senna", "f1"] },
  { id: 32, name: "Iron Studios", group: 'marcas', points: [{ x: 55.61, y: 50.19 }], orgId: "org-iron-studios", aliases: ["estatuas", "colecionaveis", "lenovo"] },
  { id: 33, name: "JBL", group: 'marcas', points: [{ x: 50.35, y: 45.96 }], orgId: "org-jbl", aliases: ["som", "fone", "audio"] },
  { id: 34, name: "Jeep", group: 'marcas', points: [{ x: 56.82, y: 54.28 }], orgId: "org-jeep", aliases: ["carro", "avenger", "marvel", "doutor destino"] },
  { id: 35, name: "KFC", group: 'marcas', points: [{ x: 58.78, y: 54.28 }], orgId: "org-kfc", aliases: ["comida", "frango"] },
  { id: 36, name: "LEGO®", group: 'marcas', points: [{ x: 42.48, y: 39.24 }], orgId: "org-lego", aliases: ["lego", "blocos"] },
  { id: 37, name: "Mentos", group: 'marcas', points: [{ x: 48.55, y: 45.96 }], orgId: "org-mentos", aliases: ["bala"] },
  { id: 38, name: "Nintendo", group: 'marcas', points: [{ x: 67.38, y: 34.32 }], orgId: "org-nintendo", aliases: ["switch", "switch 2", "mario", "zelda", "pokopia", "my nintendo", "games"] },
  { id: 39, name: "Pokémon GO", group: 'marcas', points: [{ x: 35.23, y: 34.32 }], orgId: "org-pokemon-go", aliases: ["pokemon go", "niantic", "10 anos"] },
  { id: 40, name: "Prefeitura de São Paulo", group: 'marcas', points: [{ x: 36.44, y: 65.3 }], orgId: "org-prefeitura-de-sao-paulo-rede-ronaldo-games", aliases: ["sp", "prefeitura", "felipe folgosi", "sampa sky", "360", "vr", "sketch robot", "robo", "retrato"] },
  { id: 41, name: "Pringles", group: 'marcas', points: [{ x: 45.2, y: 29.01 }], orgId: "org-pringles", aliases: ["batata", "snack"] },
  { id: 42, name: "Rádio Disney | Rádio TMC", group: 'marcas', points: [{ x: 41.31, y: 34.32 }], orgId: "org-radio-disney", aliases: ["radio", "tmc"] },
  { id: 43, name: "Red Bull", group: 'marcas', points: [{ x: 25.94, y: 53.6 }, { x: 58.23, y: 29.01 }], orgId: "org-red-bull", aliases: ["energetico", "tetris", "games"] },
  { id: 44, name: "Redragon", group: 'marcas', points: [{ x: 38.55, y: 34.32 }], orgId: "org-red-dragon", aliases: ["perifericos", "gamer", "teclado"] },
  { id: 45, name: "Sato Company", group: 'marcas', points: [{ x: 47.97, y: 39.25 }], orgId: "org-sato-company", aliases: ["tokusatsu", "anime", "jaspion"] },
  { id: 46, name: "Seara", group: 'marcas', points: [{ x: 41.89, y: 45.96 }], orgId: "org-seara", aliases: ["comida", "blast", "popeyes", "caca a crocancia"] },
  { id: 47, name: "Sebrae", group: 'marcas', points: [{ x: 44.67, y: 34.32 }], orgId: "org-sebrae" },
  { id: 48, name: "SESI - Custo Brasil", group: 'marcas', points: [{ x: 45.85, y: 34.32 }], orgId: "org-sesi", aliases: ["sesi"] },
  { id: 49, name: "SOS Mata Atlântica", group: 'marcas', points: [{ x: 61.39, y: 70.11 }], orgId: "org-sos-mata-atlantica" },
  { id: 50, name: "SP Invisível", group: 'marcas', points: [{ x: 44.78, y: 70.43 }], orgId: "org-sp-invisivel" },
  { id: 51, name: "TuzzyCards", group: 'marcas', points: [{ x: 41.36, y: 39.24 }], orgId: "org-tuzzycards", aliases: ["cards", "tcg", "pokemon tcg", "lorcana", "cofre"] },
  { id: 52, name: "Zona de Descanso T-Zombii da Audible", group: 'marcas', points: [{ x: 25.8, y: 34.32 }], orgId: "org-audible", aliases: ["audible", "zombie free zone", "descanso", "carregador"] },
  { id: 53, name: "Amazon Prime", group: 'estudios', points: [{ x: 62.85, y: 34.32 }], orgId: "org-amazon-prime", aliases: ["prime video", "the boys", "vought", "vought rising", "voltron", "rolou", "fallout"] },
  { id: 54, name: "Chiaroscuro Studios", group: 'estudios', points: [{ x: 47.97, y: 52.24 }], orgId: "org-chiaroscuro-studios", aliases: ["quadrinhos", "palco chiaroscuro", "jet", "powerbank", "cgc", "bau das hqs", "xppen", "overpower", "mythos", "mpeg", "ivan reis"] },
  { id: 55, name: "Crunchyroll", group: 'estudios', points: [{ x: 67.38, y: 45.96 }], orgId: "org-crunchyroll", aliases: ["anime", "crunchyroll station"] },
  { id: 56, name: "Free Fire", group: 'estudios', points: [{ x: 28.54, y: 39.25 }], orgId: "org-garena", aliases: ["garena", "free fire", "games"] },
  { id: 57, name: "Harry Potter e a Pedra Filosofal | HBO Max", group: 'estudios', points: [{ x: 69.6, y: 57.27 }], orgId: "org-hbo-max", aliases: ["hbo", "harry potter", "hogwarts", "max"] },
  { id: 58, name: "Paramount+", group: 'estudios', points: [{ x: 71.89, y: 45.96 }], orgId: "org-paramount-plus", aliases: ["paramount", "tulsa king", "bob esponja"] },
  { id: 59, name: "Pokémon - Qual é o seu Favorito? Experience", group: 'estudios', points: [{ x: 20.94, y: 47.18 }], orgId: "org-pokemon", aliases: ["pokemon", "pikachu"] },
  { id: 60, name: "Warner Bros Pictures", group: 'estudios', points: [{ x: 71.87, y: 34.32 }], orgId: "org-warner-bros-pictures", aliases: ["warner", "duna", "godzilla", "kong", "monarch", "supernova", "dc", "cinema"] },
  { id: 61, name: "Aleph", group: 'lojas', points: [{ x: 34.66, y: 60.92 }], orgId: "org-editora-aleph", aliases: ["editora aleph", "livros", "ficcao cientifica"] },
  { id: 62, name: "Big Head", group: 'lojas', points: [{ x: 32.46, y: 57.51 }], orgId: "org-big-head" },
  { id: 63, name: "Blokees", group: 'lojas', points: [{ x: 38.0, y: 50.86 }], orgId: "org-blokees", aliases: ["colecionaveis", "transformers"] },
  { id: 64, name: "Dark Lab", group: 'lojas', points: [{ x: 25.77, y: 39.24 }], orgId: "org-dark-lab", aliases: ["suplementos"] },
  { id: 65, name: "Epoch | Sylvanian Families", group: 'lojas', points: [{ x: 35.22, y: 57.51 }], orgId: "org-sylvanian-families", aliases: ["sylvanian", "epoch", "brinquedos"] },
  { id: 66, name: "Fandom Box", group: 'lojas', points: [{ x: 34.62, y: 45.96 }], orgId: "org-fandom-box", aliases: ["colecionaveis"] },
  { id: 67, name: "Geekiosque", group: 'lojas', points: [{ x: 32.47, y: 60.92 }], orgId: "org-geekiosque", aliases: ["loja"] },
  { id: 68, name: "Grok Games", group: 'lojas', points: [{ x: 38.0, y: 45.96 }], orgId: "org-grok", aliases: ["jogos de tabuleiro", "boardgames"] },
  { id: 69, name: "Hasbro", group: 'lojas', points: [{ x: 59.75, y: 54.28 }, { x: 45.26, y: 39.25 }], orgId: "org-hasbro", aliases: ["magic", "transformers", "marvel legends", "star wars"] },
  { id: 70, name: "Heineken 0.0", group: 'lojas', points: [{ x: 40.76, y: 29.01 }], orgId: "org-heineken-zero", aliases: ["cerveja zero", "fotos e autografos"] },
  { id: 71, name: "Hello Kitty and Friends | Stories We Share", group: 'lojas', points: [{ x: 35.84, y: 45.96 }], orgId: "org-sanrio", aliases: ["sanrio", "hello kitty", "cinnamoroll", "kuromi"] },
  { id: 72, name: "Jambô Editora", group: 'lojas', points: [{ x: 39.18, y: 50.86 }], orgId: "org-editora-jambo", aliases: ["tormenta20", "rpg", "ordem paranormal"] },
  { id: 73, name: "JBC - Mangá é Nossa Língua!", group: 'lojas', points: [{ x: 35.24, y: 39.25 }], orgId: "org-editora-jbc", aliases: ["editora jbc", "companhia das letras", "manga", "banzai", "inio asano", "mujina", "punpun", "stephen king", "fido nesti"] },
  { id: 74, name: "Krispy Kreme", group: 'lojas', points: [{ x: 46.27, y: 29.01 }, { x: 28.72, y: 29.01 }, { x: 66.51, y: 29.01 }], orgId: "org-krispy-kreme", aliases: ["donuts", "comida"] },
  { id: 75, name: "Loja Batman", group: 'lojas', points: [{ x: 32.78, y: 53.2 }], orgId: "org-loja-batman", aliases: ["batman", "dc", "warner"] },
  { id: 76, name: "Loja Harry Potter", group: 'lojas', points: [{ x: 63.96, y: 63.04 }], orgId: "org-loja-harry-potter", aliases: ["harry potter", "hogwarts", "warner"] },
  { id: 77, name: "Loja Senhor dos Anéis", group: 'lojas', points: [{ x: 29.63, y: 37.53 }], orgId: "org-loja-senhor-dos-aneis", aliases: ["senhor dos aneis", "lotr", "warner", "hobbit", "casa dos hobbits", "bandup"] },
  { id: 78, name: "Marvel Store", group: 'lojas', points: [{ x: 57.22, y: 34.32 }], orgId: "org-marvel-store-by-dream", aliases: ["marvel", "vingadores", "loja", "dream"] },
  { id: 79, name: "Mundo dos Colecionáveis", group: 'lojas', points: [{ x: 31.31, y: 34.32 }], orgId: "org-mundo-dos-colecionaveis", aliases: ["colecionaveis"] },
  { id: 80, name: "Panini", group: 'lojas', points: [{ x: 45.24, y: 45.96 }], orgId: "org-panini", aliases: ["quadrinhos", "hq", "manga", "setor 5e"] },
  { id: 81, name: "Piovesan Colecionáveis", group: 'lojas', points: [{ x: 31.33, y: 60.92 }], orgId: "org-piovesan", aliases: ["piovesan", "colecionaveis"] },
  { id: 82, name: "Piticas", group: 'lojas', points: [{ x: 41.91, y: 50.86 }], orgId: "org-piticas", aliases: ["camisetas", "roupas"] },
  { id: 83, name: "Rovani Pops", group: 'lojas', points: [{ x: 32.5, y: 34.32 }], orgId: "org-rovani-pops", aliases: ["funko", "pops"] },
  { id: 84, name: "Shein", group: 'lojas', points: [{ x: 28.53, y: 45.96 }], orgId: "org-shein", aliases: ["style lab", "friends", "roupas", "7b.1"] },
  { id: 85, name: "Shopee", group: 'lojas', points: [{ x: 42.49, y: 34.32 }], orgId: "org-shopee" },
  { id: 86, name: "The Blind Box", group: 'lojas', points: [{ x: 31.9, y: 45.96 }], orgId: "org-the-blind-box", aliases: ["blind box", "colecionaveis"] },
  { id: 87, name: "Topps", group: 'lojas', points: [{ x: 57.21, y: 39.24 }], orgId: "org-topps", aliases: ["cards", "figurinhas"] },
  { id: 88, name: "Zona Criativa", group: 'lojas', points: [{ x: 35.8, y: 50.86 }], orgId: "org-zona-criativa", aliases: ["canecas", "presentes"] },
];

export const MAP_PIN_BY_ID: Record<number, MapPinItem> = Object.fromEntries(
  OFFICIAL_MAP_PINS.map((p) => [p.id, p])
);

// Primary map pin(s) linked to each organization ID
export const MAP_PINS_BY_ORG_ID: Record<string, MapPinItem[]> = {};
for (const pin of OFFICIAL_MAP_PINS) {
  if (pin.orgId) {
    if (!MAP_PINS_BY_ORG_ID[pin.orgId]) MAP_PINS_BY_ORG_ID[pin.orgId] = [];
    MAP_PINS_BY_ORG_ID[pin.orgId].push(pin);
  }
}

// Extra direct orgId mappings for partner brands sharing a numbered stand
const EXTRA_ORG_PIN_IDS: Record<string, number[]> = {
  'org-tmc': [42],
  'org-lenovo': [32],
  'org-bandup': [75, 76, 77, 82],
  'org-warner-bros-consumer-products': [60, 15, 16],
  'org-fundacion-mapfre': [24],
  'org-prefeitura-de-sao-paulo-felipe-folgosi': [40],
  'org-guilda-ccxp': [9, 12],
  'org-mago-dos-dados': [9]
};
for (const [orgId, pinIds] of Object.entries(EXTRA_ORG_PIN_IDS)) {
  const list = MAP_PINS_BY_ORG_ID[orgId] ?? (MAP_PINS_BY_ORG_ID[orgId] = []);
  for (const pid of pinIds) {
    const p = MAP_PIN_BY_ID[pid];
    if (p && !list.some((x) => x.id === p.id)) list.push(p);
  }
}

export function getMapPinsForOrg(orgId: string | null | undefined): MapPinItem[] {
  if (!orgId) return [];
  return MAP_PINS_BY_ORG_ID[orgId] ?? [];
}

const MULTI_PIN_OR_VENUE_ORGS = new Set<string>([
  'org-ccxp',
  'org-pokemon',
  'org-disney',
  'org-warner-bros-consumer-products',
  'org-guilda-ccxp',
  'org-universidade-cruzeiro-do-sul'
]);

export function getMapPinForActivation(marcaId: string | null | undefined, titulo: string): MapPinItem | null {
  const t = normalizeText(titulo);

  // 1. Dedicated partner brands with their own stand always point to their own stand first
  if (marcaId && !MULTI_PIN_OR_VENUE_ORGS.has(marcaId)) {
    const brandPins = getMapPinsForOrg(marcaId);
    if (brandPins.length > 0) return brandPins[0];
  }

  // 2. Disambiguate multi-pin brands and official CCXP themed areas by activation title
  if (marcaId === 'org-pokemon') {
    if (t.includes('pokemon go')) return MAP_PIN_BY_ID[39];
    return MAP_PIN_BY_ID[59]; // Pokémon - Qual é o seu Favorito? Experience
  }
  if (marcaId === 'org-disney') {
    if (t.includes('marvel store') || t.includes('loja')) return MAP_PIN_BY_ID[78];
    return MAP_PIN_BY_ID[14]; // Arena Vingadores: Doutor Destino
  }
  if (marcaId === 'org-warner-bros-consumer-products') {
    if (t.includes('batman')) return MAP_PIN_BY_ID[15];
    if (t.includes('senhor dos aneis') || t.includes('lord of the rings')) return MAP_PIN_BY_ID[16];
    if (t.includes('harry potter')) return MAP_PIN_BY_ID[76];
    return MAP_PIN_BY_ID[15];
  }
  if (marcaId === 'org-universidade-cruzeiro-do-sul') {
    if (t.includes('excalibur')) return MAP_PIN_BY_ID[11];
    return MAP_PIN_BY_ID[13]; // Palco Universe
  }
  if (marcaId === 'org-guilda-ccxp') {
    return MAP_PIN_BY_ID[9]; // Dimensão RPG / Magic Market Guilda hub
  }

  // 3. Official CCXP areas & unmapped brands fallback by explicit area title
  if (t.includes('ciberland')) return MAP_PIN_BY_ID[24];
  if (t.includes('arena vingadores') || t.includes('doutor destino')) return MAP_PIN_BY_ID[14];
  if (t.includes('batman') && t.includes('exposicao')) return MAP_PIN_BY_ID[15];
  if (t.includes('senhor dos aneis') || t.includes('lord of the rings')) return MAP_PIN_BY_ID[16];
  if (t.includes('one piece')) return MAP_PIN_BY_ID[17];
  if (t.includes('excalibur')) return MAP_PIN_BY_ID[11];
  if (t.includes('matrimonio')) return MAP_PIN_BY_ID[10];
  if (t.includes('combates medievais')) return MAP_PIN_BY_ID[6];
  if (t.includes('cosplay') && t.includes('camarim')) return MAP_PIN_BY_ID[7];
  if (t.includes('dimensao rpg')) return MAP_PIN_BY_ID[9];

  if (marcaId && !MULTI_PIN_OR_VENUE_ORGS.has(marcaId)) {
    const pins = getMapPinsForOrg(marcaId);
    if (pins.length > 0) return pins[0];
  }
  return null;
}

/**
 * Resolves an official numbered pavilion map pin for a session venue string
 * (e.g. Estande JBC Pin 73, Estande Panini Pin 80, Palco Magic Pin 12, etc.).
 */
export function getMapPinForSessionVenue(local: string | null | undefined): MapPinItem | null {
  const n = normalizeText(local);
  if (!n) return null;
  const explicitPin = /\b(?:pin|ponto)\s+(\d{1,2})\b/.exec(n);
  if (explicitPin) {
    const pin = MAP_PIN_BY_ID[Number(explicitPin[1])];
    if (pin) return pin;
  }
  if (n.includes('estande jbc')) return MAP_PIN_BY_ID[73] ?? null;
  if (n.includes('estande panini')) return MAP_PIN_BY_ID[80] ?? null;
  if (n.includes('estande warner')) return MAP_PIN_BY_ID[60] ?? null;
  if (n.includes('estande chiaroscuro') || n.includes('palco chiaroscuro') || n.includes('bau das hqs')) {
    return MAP_PIN_BY_ID[54] ?? null;
  }
  if (n.includes('estande red bull')) return MAP_PIN_BY_ID[43] ?? null;
  if (n.includes('estande grok')) return MAP_PIN_BY_ID[68] ?? null;
  if (n.includes('hasbro')) return MAP_PIN_BY_ID[69] ?? null;
  if (n.includes('iron studios')) return MAP_PIN_BY_ID[32] ?? null;
  if (n.includes('dimensao rpg') || n.includes('guilda')) return MAP_PIN_BY_ID[9] ?? null;
  if (n.includes('palco magic')) return MAP_PIN_BY_ID[12] ?? null;
  if (n.includes('palco universe')) return MAP_PIN_BY_ID[13] ?? null;
  return null;
}

export const OFFICIAL_SERVICES_TERREO = [
  'Sala de Descompressão',
  'Guarda-Volumes (não guarda itens barrados na revista)',
  'Pontos de Hidratação gratuitos (traga garrafa plástica ou copinho — sem squeeze!)',
  'Posto Médico & Ponto de Acolhimento',
  'Espaço Família / Criança Perdida',
  'Praça de Alimentação by Fanta',
  'Bilheteria & Transfer do Metrô (Pin 5)',
  'Banheiros & Banheiros Sem Gênero'
] as const;

export const OFFICIAL_SERVICES_MEZANINO = [
  'Acesso exclusivo pelo Portão 4',
  'Retirada de Kits Epic Pass',
  'Banheiro Epic Pass',
  'Banheiro & Banheiro Sem Gênero'
] as const;

export const OFFICIAL_BRING_LIST = [
  { title: 'Credencial + Documento oficial com foto', note: 'Indispensável na entrada e em ativações +18.' },
  { title: 'Guia salvo offline no celular', note: 'Sinal de internet oscila lá dentro — instale este PWA!' },
  { title: 'Garrafa plástica ou copinho de água', note: 'ATENÇÃO OFICIAL: Squeezes NÃO são permitidas na CCXP26!' },
  { title: 'Roupas leves, tênis confortável e casaco leve', note: 'Muitas horas andando + ar-condicionado forte nos palcos.' },
  { title: 'Mochila resistente + sacolinhas extras + tubo/pasta', note: 'Protege pôsteres, HQs e brindes sem amassar.' },
  { title: 'Snacks leves', note: 'Frutas, barrinhas e lanches naturais em embalagens flexíveis (sem pote rígido).' },
  { title: 'Power bank carregado + cabo extra', note: 'Garante bateria para fotos, QR Codes e roteiro o dia todo.' },
  { title: 'Higiene e remédios pessoais', note: 'Álcool em gel, desodorante, lenços umedecidos e remédio p/ dor de cabeça ou enjoo.' },
  { title: 'Itens para autógrafos', note: 'HQs, livros ou pôsteres já separados para artistas e convidados.' }
] as const;

export const OFFICIAL_PROHIBITED_LIST = [
  'Squeezes (leve apenas garrafa plástica descartável ou copinho)',
  'Embalagens rígidas com tampa (ex: tupperware / marmita rígida)',
  'Guarda-chuva',
  'Latas, isopor ou cooler',
  'Cadeiras ou banquinhos',
  'Capacetes, skate, bicicleta ou veículos',
  'Lentes avulsas, tripés, pau de selfie, câmera boom e estabilizador de câmera',
  'Bomba de ar manual ou elétrica',
  'Objetos pontiagudos, perfurantes ou cortantes',
  'Armas de fogo, armas brancas, fogos de artifício ou explosivos',
  'Bebidas alcoólicas, drogas ou substâncias tóxicas'
] as const;

export const OFFICIAL_COSPLAY_RULES = [
  'Leve fita crepe, fita isolante ou silver tape na mochila para consertos de emergência.',
  'Reforce peças frágeis antes de sair de casa (o pavilhão é bem movimentado).',
  'Armas falsas só são permitidas se feitas de materiais leves e sem pontas afiadas.',
  'Tacos de baseball apenas de materiais leves (nunca madeira/metal).',
  'Use os Camarins Cosplay / Coshelp (Pin 7 no mapa oficial) para ajustes rápidos.'
] as const;

export const OFFICIAL_PCD_INFO = [
  'Entrada Preferencial garantida (Pin 3 no mapa oficial).',
  'Apresente laudo ou documento comprobatório no acesso.',
  'Cadeiras de rodas disponíveis por ordem de chegada mediante apresentação de laudo.',
  'PCD e acompanhante devem entrar juntos e possuir o mesmo tipo de ingresso.',
  'É permitida a entrada de cão-guia e cães de assistência emocional.',
  'Sala de Descompressão disponível no Piso Térreo para pausas sensoriais.'
] as const;

export const OFFICIAL_EVENT_TIPS = [
  'Chegue cedo: agendamentos de experiências e distribuição de senhas esgotam logo na abertura.',
  'NÃO CORRA pelo pavilhão — segurança sempre em primeiro lugar.',
  'Respeite cosplayers (peça antes de fotografar), equipe e demais visitantes.',
  'Nunca agarre ou puxe artistas, nem jogue objetos em direção aos palcos.',
  'Faça pausas para beber água e descansar (use a Sala de Descompressão ou a Zona Audible — Pin 52).'
] as const;
