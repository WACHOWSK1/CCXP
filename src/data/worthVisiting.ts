import type { DetailSelection } from '../components/shared/DetailSheet';

export interface WorthVisitingMeta {
  /** Short tag displayed inside DetailSheet (optional subtle context) */
  tag: string;
  /** Concise, actionable reason why this spot/session stands out after Spoiler Night */
  reason: string;
}

/**
 * Curated, highly selective "Vale a visita" highlights (symbol: Flame icon).
 * Grounded strictly in Spoiler Night reports (02–03/12), official freebies,
 * standout immersive builds, and rare guest signings — keeping noise out.
 */
export const WORTH_VISITING_ACTIVATIONS: Record<string, WorthVisitingMeta> = {
  'at-f1qcrinc9561c70h2kq0f6n7': {
    tag: 'Elogiado na Spoiler Night',
    reason:
      'Um dos espaços mais elogiados na prévia: percurso cenográfico da Vought com pin, pôster físico e retrato digital de Supe garantidos ao concluir (fila presencial, +12 anos).'
  },
  'at-harry-hbo': {
    tag: 'Megacenário Imersivo',
    reason:
      'Castelo, trem, Grande Salão e escadas móveis + pin no final. Dica: tente reservar antes — QR é obrigatório até na fila física e na prévia a espera passou de 1h.'
  },
  'at-godzilla': {
    tag: 'Reserva por Hora',
    reason:
      'Circuito imersivo da Monarch com crachá de agente e pista exclusiva sobre o filme. Tente vaga digital liberada por hora em warnernaccxp.com.br (+12 anos).'
  },
  'at-duna': {
    tag: 'Cenário + Brinde',
    reason:
      'Cenário de deserto, jogos e brinde vinculado à compra de ingresso de cinema no estande. Foto coletiva de cosplayers sábado 05/12 às 13h30.'
  },
  'at-sm578lup80pi1h7zjrxji31c': {
    tag: 'Destaque Anime',
    reason:
      'Indicado na curadoria de anime do Omelete: duble cenas de Attack on Titan, Frieren ou MASHLE, leve o vídeo e acumule fichas para a Crunchyroll Station.'
  },
  'at-g5mer4vsj0b81u45lek0bsrc': {
    tag: 'Desafio c/ Brinde',
    reason:
      'Destaque de anime na Rua K (Pin 26): máquina de garra sobre a bola dourada por ordem de chegada com brinde anunciado ao participar.'
  },
  'at-capcom-re': {
    tag: 'Escape Room +18',
    reason:
      'Sala imersiva de terror com enigmas sob limite de tempo (sustos, pouca luz e sons altos). Opera por ordem de chegada no Pin 22.'
  },
  'at-capcom-mh': {
    tag: 'Demo Antes do Lançamento',
    reason:
      'Estações abertas por ordem de chegada no Pin 22 para jogar Monster Hunter Wilds: Ascendance antes do lançamento.'
  },
  'at-nintendo-demos': {
    tag: 'Switch 2 + Brinde QR',
    reason:
      'Demos jogáveis de Nintendo Switch 2 (incl. Zelda em PT-BR e Pokémon Pokopia) + sacochila gratuita no check-in com QR da conta My Nintendo (enquanto houver estoque).'
  },
  'at-one-piece': {
    tag: 'Ótimo p/ Fotos',
    reason:
      'Área de ~500 m² com 3 infláveis gigantes de Luffy (2ª Marcha, Boundman e Gear Five). Dá para fotografar os infláveis numa janela livre antes de decidir a fila.'
  },
  'at-uow9u07gcatp0k8kr91p9wu4': {
    tag: 'Parada Rápida p/ Fotos',
    reason:
      'Destaque Omelete para tokusatsu: armaduras originais, linha do tempo Kamen Rider e cenário Godzilla Minus Zero com Ghidorah no Pin 45.'
  },
  'at-nov04-poster-absolute': {
    tag: 'Pôster A3 Gratuito',
    reason:
      'Distribuição gratuita anunciada do pôster A3 oficial do Universo Absolute da DC (Ivan Reis, Rafael Albuquerque e Marcelo Maiolo) nas sessões de autógrafos da Mesa 1.'
  },
  'at-nov04-sketch-robot': {
    tag: 'Novidade + Lembrança',
    reason:
      'Nova ficha oficial no Pin 40: um braço robótico desenha seu retrato no papel na hora para levar como lembrança (fila por ordem de chegada).'
  }
};

export const WORTH_VISITING_SESSIONS: Record<string, WorthVisitingMeta> = {
  'ag-cqbyoeiu2qk77kmzua5jtw86': {
    tag: 'Painel Principal • Qui',
    reason:
      'Painel oficial de Vingadores: Doutor Destino no Thunder (Anthony Mackie, Simu Liu, Letitia Wright e Rebecca Romijn chegaram a SP). Fila acampada desde a véspera — há alternativa no Omelete às 20h.'
  },
  'ag-nov04-marvel-omelete': {
    tag: 'Nova Alternativa • 20h',
    reason:
      'Segunda apresentação de Vingadores: Doutor Destino incluída no Omelete às 20h — melhor opção para acompanhar o Marvel Day circulando pelo pavilhão.'
  },
  'ag-c7rsavk3cymac2t8nwgaibwa': {
    tag: 'Lenda dos Quadrinhos',
    reason:
      'Entrevista exclusiva com Brian Michael Bendis (cocriador de Miles Morales). Logo depois, às 14h30, ele inicia autógrafos na Mesa F01-02.'
  },
  'ag-c4kriss0zyvwavrj7y7ftmwd': {
    tag: 'Evento Principal • Sex',
    reason:
      'Celebração oficial Fellowship Forever de O Senhor dos Anéis no Palco Thunder — uma das atrações mais aguardadas da sexta.'
  },
  'ext-nov04-jbc-asano-senha-04': {
    tag: '1ª Parada • Senha Limitada',
    reason:
      'Retirada de senha no Pin 73 para os autógrafos de Inio Asano (sexta 18h30). Limitada a 1 autógrafo por pessoa — prioridade máxima para fãs de Boa Noite Punpun.'
  },
  'ag-r7yqxlencmqy1e2t2j09300g': {
    tag: 'Painel Inio Asano',
    reason:
      'Encontro com Inio Asano no Palco Omni sobre Mujina into the Deep e processo criativo, logo antes dos autógrafos no Pin 73.'
  },
  'ext-nov04-jbc-asano-senha-05': {
    tag: '1ª Parada • Senha Limitada',
    reason:
      'Retirada de senha de sábado no Pin 73 para os autógrafos de Inio Asano (16h30). Limitada a 1 autógrafo por pessoa.'
  },
  'ag-iu6ocjfk3ro0nkmh11vi4ufz': {
    tag: 'Pôster Numerado + Show',
    reason:
      'Celebração oficial dos 40 anos de Transformers pela Hasbro com Marcelo Matere e Wagner Araújo, pôster numerado anunciado e show da banda CINNER.'
  },
  'ag-czvalwejaer0h074yz1ut9kz': {
    tag: 'Pôster A3 Absolute DC',
    reason:
      'Sessão de sexta na Mesa 1 com Rafael Albuquerque e Marcelo Maiolo — distribuição gratuita anunciada do pôster A3 oficial de Absolute DC.'
  },
  'ag-a5p87t35gl0rhbprh8xyoy9s': {
    tag: 'Pôster A3 Absolute DC',
    reason:
      'Sessão de sábado na Mesa 1 com Rafael Albuquerque e Marcelo Maiolo — distribuição gratuita anunciada do pôster A3 oficial de Absolute DC.'
  },
  'ag-qnq8ynzc06s3xe14jifkedap': {
    tag: 'Mega Painel • Sáb',
    reason:
      'Jake Gyllenhaal (Road House 2), Jensen Ackles e Aya Cash (Vought Rising) juntos no Palco Thunder.'
  },
  'ag-qp5dc8evijmglce9hmknwlb2': {
    tag: 'Mega Painel • Sáb',
    reason:
      'Sylvester Stallone e Samuel L. Jackson juntos no Palco Thunder apresentando Tulsa King e Frisco King.'
  },
  'ag-jiuzgwds2w9ewvt5jczzykej': {
    tag: 'Destaque HQ • Sáb',
    reason:
      'Painel Absolute DC no Palco Blast! reunindo Rafael Albuquerque, Marcelo Maiolo, Javier Rodríguez, Rafa Sandoval e Frank Martin.'
  }
};

export const WORTH_VISITING_ORGS: Record<string, WorthVisitingMeta> = {
  'org-amazon-prime': {
    tag: 'Destaque Pós-Prévia',
    reason:
      'Estande muito elogiado na Spoiler Night (Pin 53): Vought Rising entrega pin, pôster e retrato digital; também tem Voltron e Rolou! por ordem de chegada.'
  },
  'org-hbo-max': {
    tag: 'Megacenário Hogwarts',
    reason:
      'Um dos maiores cenários da edição (Pin 57): Grande Salão, trem, escadas móveis e pin ao concluir. Reserve em hbomaxnaccxp.com.br para evitar fila de 1h+.'
  },
  'org-editora-jbc': {
    tag: 'Inio Asano + Agenda Própria',
    reason:
      'Pin 73 concentra lançamento de Mujina into the Deep, senhas/autógrafos de Inio Asano (Sex 15h30 / Sáb 13h), Fido Nesti, Quiz, Roleta e Caixa Secreta Stephen King.'
  },
  'org-panini': {
    tag: 'Exclusivos + Até 80% OFF',
    reason:
      'Castelo no Pin 80 com 4 capas exclusivas, Cabine de Vento e Heróis DC: Do Brasil para o Mundo (história inédita da Supergirl; 50 primeiras compras sábado dão pulseira p/ autógrafos).'
  },
  'org-crunchyroll': {
    tag: 'Top Anime • Pin 55',
    reason:
      'Destaque Omelete de anime: estúdio de dublagem (Attack on Titan, Frieren, MASHLE), Witch Hat Atelier, Black Clover e máquina de brindes (2 fichas = 1 jogada).'
  },
  'org-warner-bros-pictures': {
    tag: 'Monarch + Duna',
    reason:
      'Pin 60 reúne circuito Monarch de Godzilla e Kong (vagas por hora em warnernaccxp.com.br) e cenário de Duna: Parte Três com brinde na compra de ingresso.'
  },
  'org-capcom': {
    tag: 'Games & Escape Room',
    reason:
      'Pin 22 (Rua 4 × Rua F) opera todo por ordem de chegada: Escape Room de Resident Evil (+18), SF6 no palco e demos de Monster Hunter Wilds e Mega Man.'
  },
  'org-nintendo': {
    tag: 'Switch 2 + Sacochila',
    reason:
      'Pin 38 com demos jogáveis de Nintendo Switch 2 e brinde de check-in gratuito (sacochila Switch Sports Resort com QR da conta My Nintendo).'
  },
  'org-sato-company': {
    tag: 'Tokusatsu & Fotos',
    reason:
      'Pin 45 destacado pelo Omelete: armaduras originais, linha do tempo Kamen Rider e cenário Godzilla Minus Zero com Ghidorah — ótimo em janelas curtas.'
  }
};

export const WORTH_VISITING_ARTISTS: Record<string, WorthVisitingMeta> = {
  'av-brian-michael-bendis': {
    tag: 'Agenda de Mesa Confirmada',
    reason:
      'Cocriador de Miles Morales e lenda da Marvel na Mesa F01-02 — horários oficiais de autógrafos publicados para Qui (14h30–17h), Sex (13h–16h e 17h–18h) e Sáb (15h–17h e 18h–20h).'
  },
  'av-fido-nesti': {
    tag: 'Mesa + Sessão JBC',
    reason:
      'Ilustrador da HQ 1984 e autor de O Elemento na Mesa J09-10; também faz bate-papo e autógrafos no Estande JBC (Pin 73) sábado às 12h.'
  },
  'av-laerte': {
    tag: 'Ícone das HQs BR',
    reason:
      'Mesa dupla histórica (J11-12) ao lado de Rafael Coutinho — parada obrigatória no Artists’ Valley para quem acompanha quadrinho brasileiro.'
  },
  'av-rafael-coutinho': {
    tag: 'Mesa Dupla c/ Laerte',
    reason:
      'Autor de Mensur, O Beijo Adolescente e Cachalote dividindo a Mesa J11-12 com Laerte.'
  },
  'av-alexandre-carvalho': {
    tag: 'Premiado Int. MANGA Award',
    reason:
      'Ilustrador de Romaria (premiada no International MANGA Award) dividindo a Mesa N17 com o roteirista Jun Sugiyama.'
  },
  'av-jun-sugiyama': {
    tag: 'Premiado Int. MANGA Award',
    reason:
      'Roteirista de Romaria (premiada no International MANGA Award) na Mesa N17 ao lado de Alexandre Carvalho.'
  }
};

export interface PostSpoilerPriority {
  id: string;
  title: string;
  badge: string;
  tip: string;
  target: DetailSelection;
  pinId?: number;
}

/**
 * Compact actionable priorities strip for TodayView (distilled from Page 2 "O que priorizar").
 */
export const POST_SPOILER_PRIORITIES: PostSpoilerPriority[] = [
  {
    id: 'prio-marvel',
    title: 'Vingadores: Doutor Destino',
    badge: 'Qui 03/12 • 19h / 20h',
    tip: 'Fila do Thunder acampada desde a véspera. Quer circular no pavilhão? Há nova apresentação no Omelete às 20h.',
    target: { type: 'session', id: 'ag-nov04-marvel-omelete' }
  },
  {
    id: 'prio-vought',
    title: 'Vought Rising • Prime Video',
    badge: 'Pin 53 • Elogiado na prévia',
    tip: 'Percurso de The Boys muito elogiado na Spoiler Night, com pin, pôster e retrato digital garantidos na fila presencial.',
    target: { type: 'activation', id: 'at-f1qcrinc9561c70h2kq0f6n7' },
    pinId: 53
  },
  {
    id: 'prio-hogwarts',
    title: 'Hogwarts • HBO Max',
    badge: 'Pin 57 • QR obrigatório',
    tip: 'Vale pelo megacenário (Grande Salão, trem e escadas). Tente reservar — na prévia a fila passou de 1h.',
    target: { type: 'activation', id: 'at-harry-hbo' },
    pinId: 57
  },
  {
    id: 'prio-asano',
    title: 'Inio Asano • Senhas JBC',
    badge: 'Pin 73 • Sex 15h30 / Sáb 13h',
    tip: 'Primeira parada para autógrafo (1 por pessoa): retire senha às 15h30 na sexta ou 13h no sábado no estande 73.',
    target: { type: 'org', id: 'org-editora-jbc' },
    pinId: 73
  },
  {
    id: 'prio-bendis',
    title: 'Brian Michael Bendis',
    badge: 'Mesa F01-02 • Horários novos',
    tip: 'Autógrafos na mesa confirmados p/ Qui (14h30), Sex (13h e 17h) e Sáb (15h e 18h), além de entrevista qui 13h30 no Omelete.',
    target: { type: 'artist', id: 'av-brian-michael-bendis' }
  },
  {
    id: 'prio-crunchy-dandadan',
    title: 'Crunchyroll & DAN DA DAN',
    badge: 'Pins 55 e 26 • Anime',
    tip: 'Dublagem no QR do Pin 55 (2 fichas = 1 jogada na Station) e desafios com brinde por ordem de chegada no Pin 26.',
    target: { type: 'activation', id: 'at-sm578lup80pi1h7zjrxji31c' },
    pinId: 55
  },
  {
    id: 'prio-warner-capcom',
    title: 'Warner (Monarch) & Capcom',
    badge: 'Pins 60 e 22',
    tip: 'Vagas por hora em warnernaccxp.com.br para Godzilla e Kong; Capcom opera toda por ordem de chegada (RE +18, SF6 e demos).',
    target: { type: 'activation', id: 'at-godzilla' },
    pinId: 60
  },
  {
    id: 'prio-poster-absolute',
    title: 'Pôster A3 Absolute DC',
    badge: 'Valley Mesa 1 • Grátis',
    tip: 'Distribuição gratuita anunciada nas sessões diárias de autógrafos (Albuquerque e Maiolo sex/sáb 14h, Mesa 1).',
    target: { type: 'activation', id: 'at-nov04-poster-absolute' }
  }
];

export interface PavilionFoodPrice {
  vendor: string;
  item: string;
  price: string;
  pinId?: number;
}

/**
 * Verified pavilion food menu prices photographed on 02/12/2026 (Repórter Geek).
 */
export const PAVILION_FOOD_PRICES: PavilionFoodPrice[] = [
  { vendor: 'Água (vários pontos)', item: 'Garrafa 500 ml (há hidratação grátis c/ garrafa plástica)', price: 'R$ 11' },
  { vendor: 'Nissin / Cup Noodles', item: 'Cup Noodles tradicional ou Na Ousadia do Japão', price: 'R$ 15', pinId: 25 },
  { vendor: 'Refrigerante (vários pontos)', item: 'Lata / unidade nos cardápios fotografados', price: 'R$ 17' },
  { vendor: 'Salgados', item: 'Esfiha de carne, queijo ou escarola', price: 'R$ 18' },
  { vendor: "Nathan's", item: 'Hot dog simples', price: 'R$ 30' },
  { vendor: 'Bakebun (Praça 1)', item: 'Soda italiana 500 ml com copo Hello Kitty', price: 'R$ 38,50' },
  { vendor: 'Patties • Gotham Burger', item: 'Cheeseburger avulso (perto do Portão 7)', price: 'R$ 40', pinId: 27 },
  { vendor: 'Pria Sehat', item: 'Prato de proteína de soja com arroz, legumes e salada', price: 'R$ 47' },
  { vendor: 'Patties • Gotham Burger', item: 'Gotham City com Wagyu e queijo americano', price: 'R$ 50', pinId: 27 },
  { vendor: 'Spoleto', item: 'Spaghetti ao pomodoro', price: 'R$ 52' },
  { vendor: 'Johnny Rockets', item: 'Combo cheeseburger, batata e refrigerante', price: 'R$ 73' },
  { vendor: 'Krispy Kreme', item: 'Caixa com 12 donuts temáticos de Harry Potter', price: 'R$ 114,90', pinId: 74 }
];

export const PAVILION_BUDGET_REFS = [
  { label: 'Econômico', combo: 'Cup Noodles + água', total: 'R$ 26' },
  { label: 'Lanche', combo: 'Cheeseburger + refrigerante', total: 'R$ 57' },
  { label: 'Refeição', combo: 'Prato de massa + refrigerante', total: 'R$ 69' }
] as const;

export const FOOD_PRICES_SOURCE_URL =
  'https://reportergeek.com.br/2026/12/02/precos-comidas-ccxp26-quanto-custa-comer/';
