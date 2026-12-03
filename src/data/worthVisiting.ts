import type { DetailSelection } from '../components/shared/DetailSheet';

export interface WorthVisitingMeta {
  /** Short tag displayed inside DetailSheet (optional subtle context) */
  tag: string;
  /** Concise, actionable reason why this spot/session stands out after Day 1 */
  reason: string;
}

/**
 * Curated, highly selective "Vale a visita" highlights (symbol: Flame icon).
 * Updated with 03/12 evening field reports, official freebies, standout builds,
 * and confirmed Friday/Saturday signings — keeping noise out.
 */
export const WORTH_VISITING_ACTIVATIONS: Record<string, WorthVisitingMeta> = {
  'at-f1qcrinc9561c70h2kq0f6n7': {
    tag: 'Top 1 Experiência + Brinde',
    reason:
      'Um dos destaques pós-abertura: percurso cenográfico anos 1950 (6 min) com pin, pôster físico e retrato digital garantidos ao concluir (fila física, +12 anos).'
  },
  'at-duna': {
    tag: 'Cenário + Ecobag',
    reason:
      'Trono em escala real, jogos de memória e foto da íris p/ pôster. A Exame registrou ecobag do filme sem compra de ingresso (+ copo Cinemark e ingresso colecionável comprando ingresso no Pin 60).'
  },
  'at-nov04n-fanta-fabrica': {
    tag: 'Nova • Escape + Copo LED',
    reason:
      'Entrou no catálogo em 03/12: escape em 4 salas com mensagens ocultas e feixes de luz + game digital. Copo com LED e tirantes anunciados; reserva on-line 30 min antes ou balcão 10 min antes (+13 anos).'
  },
  'at-harry-hbo': {
    tag: 'Vale com Reserva',
    reason:
      'Natal em Hogwarts, escadas móveis e Grande Salão com projeções (~12 min, 20 pessoas/rodada) + pin e adesivos. QR obrigatório até na fila física (com reserva, chegue 10 min antes). Se a espera estiver em 1h+ e você só quiser o pin, priorize outra atração.'
  },
  'at-godzilla': {
    tag: 'Reserva por Hora',
    reason:
      'Circuito imersivo da Monarch com crachá de agente e pista exclusiva sobre o filme. Vagas liberadas por hora em warnernaccxp.com.br ou fila presencial (+12 anos).'
  },
  'at-sm578lup80pi1h7zjrxji31c': {
    tag: 'Vá pela Dublagem',
    reason:
      'Destaque de anime: duble cenas de Attack on Titan, Frieren ou MASHLE com orientação profissional (QR no estande p/ assinantes). A garra pede 2 fichas; se quiser só fotos, vá direto à katana de Kagurabachi.'
  },
  'at-g5mer4vsj0b81u45lek0bsrc': {
    tag: 'Desafio c/ Brinde',
    reason:
      'Destaque de anime na Rua K (Pin 26): máquina de garra por ordem de chegada com pin, sacola ou chaveiro listados (confirme a entrega do dia no balcão antes de entrar na fila).'
  },
  'at-capcom-re': {
    tag: 'Escape +18 c/ Sacola',
    reason:
      'Sala imersiva de terror com enigmas sob limite de tempo (ordem de chegada no Pin 22, +18 anos). Cobertura do omeleteve registrou sacola temática para quem conclui o escape.'
  },
  'at-capcom-mh': {
    tag: 'Demo Antes do Lançamento',
    reason:
      'Estações abertas por ordem de chegada no Pin 22 para testar Monster Hunter Wilds: Ascendance antes do lançamento.'
  },
  'at-nintendo-demos': {
    tag: 'Switch 2 + Brinde QR',
    reason:
      'Demos jogáveis de Nintendo Switch 2 (Zelda em PT-BR e Pokémon Pokopia), Espada Mestra p/ fotos e sacochila Switch Sports Resort no check-in com QR My Nintendo (enquanto houver estoque).'
  },
  'at-one-piece': {
    tag: 'Ótimo p/ Fotos',
    reason:
      'Área de ~500 m² com 3 infláveis gigantes de Luffy (2ª Marcha, Boundman e Gear Five). Dá para fotografar numa janela livre antes de decidir a fila.'
  },
  'at-uow9u07gcatp0k8kr91p9wu4': {
    tag: 'Parada Rápida p/ Fotos',
    reason:
      'Armaduras originais de tokusatsu, linha do tempo Kamen Rider e cenário Godzilla Minus Zero com Ghidorah no Pin 45.'
  },
  'at-nov04-poster-absolute': {
    tag: 'Pôster A3 Gratuito',
    reason:
      'Distribuição gratuita oficial do pôster A3 de Absolute DC nas sessões da Mesa 1 de autógrafos (Rafael Albuquerque e Marcelo Maiolo sexta e sábado às 14h — confirme estoque).'
  },
  'at-nov04-sketch-robot': {
    tag: 'Novidade + Lembrança',
    reason:
      'No Pin 40: braço robótico desenha seu retrato no papel na hora para levar de lembrança (fila por ordem de chegada).'
  }
};

export const WORTH_VISITING_SESSIONS: Record<string, WorthVisitingMeta> = {
  'ag-cqbyoeiu2qk77kmzua5jtw86': {
    tag: 'Painel Principal • Qui',
    reason:
      'Painel oficial de Vingadores: Doutor Destino no Thunder (Anthony Mackie, Simu Liu, Letitia Wright e Rebecca Romijn). Auditório não esvazia entre sessões — alternativa no Omelete às 20h.'
  },
  'ag-nov04-marvel-omelete': {
    tag: 'Alternativa • Qui 20h',
    reason:
      'Segunda apresentação de Vingadores: Doutor Destino no Palco Omelete às 20h — opção para acompanhar circulando pelo pavilhão.'
  },
  'ag-c7rsavk3cymac2t8nwgaibwa': {
    tag: 'Lenda dos Quadrinhos',
    reason:
      'Entrevista exclusiva com Brian Michael Bendis (cocriador de Miles Morales), com autógrafos na Mesa F01-02 logo em seguida.'
  },
  'ag-q4ntcokge4vky2hq66jcsj15': {
    tag: 'Confirmado • Sex 17h',
    reason:
      'Sony Pictures confirmada em 03/12 na faixa das 17h do Thunder: Homem-Aranha: Além do Aranhaverso e Jumanji: Mundo Real com Bob Persichetti e Justin K. Thompson. Quem entrar pela Sony consegue ficar para Lloyd (18h), McFarlane (19h) e Fellowship Forever (20h).'
  },
  'ag-c4kriss0zyvwavrj7y7ftmwd': {
    tag: 'Evento Principal • Sex',
    reason:
      'Celebração oficial Fellowship Forever de O Senhor dos Anéis no Palco Thunder às 20h (2ª chance com o elenco no Palco Omelete às 19h!).'
  },
  'ext-nov04-jbc-asano-senha-04': {
    tag: '1ª Parada • Senha Limitada',
    reason:
      'Retirada de senha no Pin 73 para autógrafos de Inio Asano (sexta 18h30). Limitada a 1 autógrafo por pessoa — atenção: coincide com o screening de A Sociedade do Anel no Thunder.'
  },
  'ag-r7yqxlencmqy1e2t2j09300g': {
    tag: 'Painel Inio Asano',
    reason:
      'Encontro com Inio Asano no Palco Omni sobre Mujina into the Deep e processo criativo, logo antes dos autógrafos no Pin 73.'
  },
  'ext-nov04-jbc-asano-senha-05': {
    tag: '1ª Parada • Senha Limitada',
    reason:
      'Retirada de senha de sábado às 13h no Pin 73 para autógrafos de Inio Asano (16h30). Disputa janela com Transformers no Blast! (12h15) — se for pelo autógrafo, priorize a JBC.'
  },
  'ag-iu6ocjfk3ro0nkmh11vi4ufz': {
    tag: 'Pôster Numerado + Show',
    reason:
      'Transformers 40 anos no Blast! (sáb 12h15) com pôster numerado anunciado e show da banda CINNER. Vá cedo se o pôster for prioridade (concorre com senha de Asano às 13h).'
  },
  'ag-czvalwejaer0h074yz1ut9kz': {
    tag: 'Pôster A3 Absolute DC',
    reason:
      'Sessão de sexta às 14h na Mesa 1 com Rafael Albuquerque e Marcelo Maiolo — distribuição gratuita anunciada do pôster A3 oficial de Absolute DC.'
  },
  'ag-a5p87t35gl0rhbprh8xyoy9s': {
    tag: 'Pôster A3 Absolute DC',
    reason:
      'Sessão de sábado às 14h na Mesa 1 com Rafael Albuquerque e Marcelo Maiolo — distribuição gratuita anunciada do pôster A3 oficial de Absolute DC.'
  },
  'ag-qnq8ynzc06s3xe14jifkedap': {
    tag: 'Mega Painel • Sáb',
    reason:
      'Jake Gyllenhaal (Road House 2), Jensen Ackles e Aya Cash (Vought Rising) no Thunder às 18h45 — 2ª chance no Omelete às 19h (Jake) e 19h20 (Jensen e Aya).'
  },
  'ag-qp5dc8evijmglce9hmknwlb2': {
    tag: 'Mega Painel • Sáb',
    reason:
      'Sylvester Stallone e Samuel L. Jackson juntos no Thunder às 20h (Tulsa King e Frisco King) — com passagem anunciada no Omelete às 20h45.'
  },
  'ag-jiuzgwds2w9ewvt5jczzykej': {
    tag: 'Destaque HQ • Sáb',
    reason:
      'Painel Absolute DC no Palco Blast! (sáb 20h) reunindo Rafael Albuquerque, Marcelo Maiolo, Javier Rodríguez, Rafa Sandoval e Frank Martin.'
  }
};

export const WORTH_VISITING_ORGS: Record<string, WorthVisitingMeta> = {
  'org-amazon-prime': {
    tag: 'Top 1 Pós-Abertura',
    reason:
      'Pin 53 muito elogiado na abertura: Vought Rising entrega pin, pôster e retrato digital; também tem Voltron (pin) e Rolou! (bóton/adesivo + baralho p/ vencedores) por chegada.'
  },
  'org-warner-bros-pictures': {
    tag: 'Monarch + Ecobag Duna',
    reason:
      'Pin 60 reúne Duna: Parte Três (trono, foto da íris e ecobag relatada sem compra + copo Cinemark comprando ingresso) e Monarch (vagas por hora em warnernaccxp.com.br).'
  },
  'org-fanta': {
    tag: 'Escape + Copo LED',
    reason:
      'Pin 28 estreou no catálogo em 03/12 com a Fábrica Assombrada de Fanta (4 salas de escape + game digital; copo LED e tirantes anunciados; reserva 30 min antes on-line ou 10 min no balcão).'
  },
  'org-hbo-max': {
    tag: 'Vale com Reserva',
    reason:
      'Natal em Hogwarts no Pin 57 (Grande Salão, trem e escadas móveis + pin/adesivos). QR obrigatório em hbomaxnaccxp.com.br mesmo na fila física (espera na prévia passou de 1h).'
  },
  'org-editora-jbc': {
    tag: 'Inio Asano + Agenda Própria',
    reason:
      'Pin 73 concentra lançamento de Mujina into the Deep, senhas/autógrafos de Inio Asano (Sex 15h30 / Sáb 13h), Fido Nesti sáb 12h, Quiz, Roleta e Caixa Secreta Stephen King.'
  },
  'org-panini': {
    tag: 'Sacolas até 80% OFF',
    reason:
      'Pin 80 com sacolas surpresa Marvel/DC até 80% OFF, Cabine de Vento, 4 capas da feira e Heróis DC (história inédita da Supergirl; 50 primeiras compras sáb dão pulseira p/ autógrafos).'
  },
  'org-crunchyroll': {
    tag: 'Top Anime • Pin 55',
    reason:
      'Estúdio de dublagem (Attack on Titan, Frieren, MASHLE), Witch Hat Atelier, Black Clover e garra (2 fichas = 1 tentativa). Para só fotos, vá à katana de Kagurabachi.'
  },
  'org-capcom': {
    tag: 'Games & Escape +18',
    reason:
      'Pin 22 (Rua 4 × Rua F) todo por ordem de chegada: Escape Room de Resident Evil (+18, com sacola temática relatada), SF6 e demos de Monster Hunter Wilds e Mega Man.'
  },
  'org-nintendo': {
    tag: 'Switch 2 + Sacochila',
    reason:
      'Pin 38 com demos de Switch 2, Espada Mestra p/ fotos e sacochila Switch Sports Resort grátis no check-in via QR My Nintendo (enquanto houver estoque).'
  },
  'org-sato-company': {
    tag: 'Tokusatsu & Fotos',
    reason:
      'Pin 45: armaduras originais de tokusatsu, linha do tempo Kamen Rider e cenário Godzilla Minus Zero com Ghidorah — ótimo em janelas curtas.'
  }
};

export const WORTH_VISITING_ARTISTS: Record<string, WorthVisitingMeta> = {
  'av-brian-michael-bendis': {
    tag: 'Agenda de Mesa Confirmada',
    reason:
      'Cocriador de Miles Morales e lenda da Marvel na Mesa F01-02 — autógrafos confirmados p/ Sex (13h–16h e 17h–18h) e Sáb (15h–17h e 18h–20h).'
  },
  'av-rodney-buchemi': {
    tag: 'Novo Convidado • Palco Omni',
    reason:
      'Desenhista de Crônicas Hiborianas (Marvel/DC) na Mesa A31-32 (com Elton Thomasi). Entrou no line-up de palco em 03/12 para o painel Fantastic Hub (sáb 19h no Omni).'
  },
  'av-fido-nesti': {
    tag: 'Mesa + Sessão JBC',
    reason:
      'Ilustrador da HQ 1984 e autor de O Elemento na Mesa J09-10; também faz bate-papo e autógrafos no Estande JBC (Pin 73) sábado às 12h.'
  },
  'av-laerte': {
    tag: 'Ícone das HQs BR',
    reason:
      'Mesa dupla histórica (J11-12) ao lado de Rafael Coutinho — parada obrigatória no Artists’ Valley.'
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
 * Compact actionable priorities strip for TodayView (updated 03/12 19h34 for Friday 04/12 & Saturday 05/12).
 */
export const POST_SPOILER_PRIORITIES: PostSpoilerPriority[] = [
  {
    id: 'prio-sony',
    title: 'Sony Pictures • Palco Thunder',
    badge: 'Sex 04/12 • 17h CONFIRMADO',
    tip: 'Aranhaverso e Jumanji com Bob Persichetti e Justin K. Thompson. Entrando às 17h, dá p/ ficar para Lloyd (18h), McFarlane (19h) e Fellowship Forever (20h)!',
    target: { type: 'session', id: 'ag-q4ntcokge4vky2hq66jcsj15' }
  },
  {
    id: 'prio-vought',
    title: 'Vought Rising • Prime Video',
    badge: 'Pin 53 • Top 1 Fila + Brinde',
    tip: 'Teste fictício para virar Supe (6 min): melhor conjunto de experiência + pin, pôster físico e retrato digital garantidos na fila física (+12).',
    target: { type: 'activation', id: 'at-f1qcrinc9561c70h2kq0f6n7' },
    pinId: 53
  },
  {
    id: 'prio-duna',
    title: 'Duna: Parte Três • Warner',
    badge: 'Pin 60 • Ecobag sem compra!',
    tip: 'Trono em escala real, foto da íris e ecobag relatada sem compra de ingresso pela Exame (confirme estoque no Pin 60). Foto cosplay sáb 13h30.',
    target: { type: 'activation', id: 'at-duna' },
    pinId: 60
  },
  {
    id: 'prio-fanta',
    title: 'Fábrica Assombrada de Fanta',
    badge: 'Pin 28 • Nova + Copo LED',
    tip: 'Escape em 4 salas + game digital (copo LED e tirantes). Vagas on-line 30 min antes e no tablet do balcão 10 min antes (+13 anos).',
    target: { type: 'activation', id: 'at-nov04n-fanta-fabrica' },
    pinId: 28
  },
  {
    id: 'prio-hogwarts',
    title: 'Hogwarts • HBO Max',
    badge: 'Pin 57 • Vale com reserva',
    tip: 'Natal, escadas móveis e Grande Salão. Cadastro + QR obrigatórios até na fila física (chegue 10 min antes c/ reserva). Se fila >1h só pelo pin, pule.',
    target: { type: 'activation', id: 'at-harry-hbo' },
    pinId: 57
  },
  {
    id: 'prio-asano',
    title: 'Inio Asano • Senhas JBC',
    badge: 'Pin 73 • Sex 15h30 / Sáb 13h',
    tip: 'Retire senha no Pin 73 (1 autógrafo/pessoa). Atenção: sáb 13h disputa janela com Transformers no Blast! (12h15) — priorize a JBC se quiser autógrafo.',
    target: { type: 'org', id: 'org-editora-jbc' },
    pinId: 73
  },
  {
    id: 'prio-nintendo',
    title: 'My Nintendo • Sacochila',
    badge: 'Pin 38 • Resgate rápido QR',
    tip: 'Resgate a sacochila Switch Sports Resort com o QR da sua conta Nintendo no check-in (enquanto houver estoque) e deixe as demos p/ outra janela.',
    target: { type: 'activation', id: 'at-nintendo-fotos' },
    pinId: 38
  },
  {
    id: 'prio-poster-absolute',
    title: 'Pôster A3 Absolute DC',
    badge: 'Valley Mesa 1 • Sex/Sáb 14h',
    tip: 'Distribuição gratuita anunciada nas sessões de Rafael Albuquerque e Marcelo Maiolo na Mesa 1 de autógrafos (sexta e sábado às 14h).',
    target: { type: 'activation', id: 'at-nov04-poster-absolute' }
  }
];

export interface PriorityFreebieItem {
  id: string;
  spot: string;
  gift: string;
  howToGet: string;
  pinId?: number;
  target: DetailSelection;
}

/**
 * Top 10 priority freebies distilled from Page 5 ("Brindes que eu priorizaria", 03/12 19h34).
 */
export const PRIORITY_FREEBIES: PriorityFreebieItem[] = [
  {
    id: 'fb-fanta',
    spot: 'Fanta',
    gift: 'Copo com LED e tirantes',
    howToGet: 'Conclua o escape (4 salas) ou o game digital; confirme no balcão qual item sai em cada modalidade (+13 anos).',
    pinId: 28,
    target: { type: 'activation', id: 'at-nov04n-fanta-fabrica' }
  },
  {
    id: 'fb-duna',
    spot: 'Duna • Warner',
    gift: 'Ecobag do filme (sem compra)',
    howToGet: 'Relatada pela Exame sem compra de ingresso (confirme estoque no estande). Comprar ingresso dá copo Cinemark + ingresso colecionável.',
    pinId: 60,
    target: { type: 'activation', id: 'at-duna' }
  },
  {
    id: 'fb-vought',
    spot: 'Vought Rising • Prime Video',
    gift: 'Pin, pôster e retrato digital',
    howToGet: 'Entregues ao fim dos 6 min de circuito de teste para Supe (fila física, +12 anos).',
    pinId: 53,
    target: { type: 'activation', id: 'at-f1qcrinc9561c70h2kq0f6n7' }
  },
  {
    id: 'fb-magic',
    spot: 'Magic: The Gathering • Hasbro',
    gift: 'Deck de boas-vindas',
    howToGet: 'Tutorial guiado com instrutores; senhas distribuídas em horários pré-definidos no estande (consulte ao chegar).',
    pinId: 69,
    target: { type: 'activation', id: 'at-qgdkqozqhhpz5d8bv23o6ipx' }
  },
  {
    id: 'fb-freefire',
    spot: 'Free Fire: Daybreak',
    gift: 'Photocard impresso + brinde',
    howToGet: 'Tire o card com sua foto para receber o token e troque-o na máquina (ordem de chegada, +12 anos e 1,40 m).',
    pinId: 56,
    target: { type: 'activation', id: 'at-knx7xa80e0plemoo6zwmlszs' }
  },
  {
    id: 'fb-nintendo',
    spot: 'My Nintendo',
    gift: 'Sacochila Switch Sports Resort',
    howToGet: 'Check-in rápido com QR da conta Nintendo (1 por conta, enquanto houver estoque).',
    pinId: 38,
    target: { type: 'activation', id: 'at-nintendo-fotos' }
  },
  {
    id: 'fb-absolute',
    spot: 'Absolute DC • Valley Mesa 1',
    gift: 'Pôster A3 oficial CCXP26',
    howToGet: 'Distribuição gratuita nas sessões de autógrafos (Rafael Albuquerque & Marcelo Maiolo sex e sáb às 14h; confirme estoque).',
    target: { type: 'activation', id: 'at-nov04-poster-absolute' }
  },
  {
    id: 'fb-naruto',
    spot: 'Naruto Card Game • CCG',
    gift: 'Card promocional exclusivo',
    howToGet: 'Retire senha no estande para aprender a jogar (material em inglês); card entregue ao final da partida.',
    pinId: 23,
    target: { type: 'activation', id: 'at-arg36axsshlrbkkyuf467a65' }
  },
  {
    id: 'fb-dandadan',
    spot: 'DAN DA DAN • Rua K',
    gift: 'Pin, sacola ou chaveiro',
    howToGet: 'Ações de garra e soco por ordem de chegada; confirme no balcão qual peça está saindo no dia antes da fila.',
    pinId: 26,
    target: { type: 'activation', id: 'at-g5mer4vsj0b81u45lek0bsrc' }
  },
  {
    id: 'fb-re',
    spot: 'Resident Evil • Capcom',
    gift: 'Sacola temática (Escape +18)',
    howToGet: 'Registrada na cobertura do omeleteve para quem conclui o escape room (fila por chegada, +18 anos; confirme entrega).',
    pinId: 22,
    target: { type: 'activation', id: 'at-capcom-re' }
  }
];

export interface BookingQueueRule {
  id: string;
  spot: string;
  mode: string;
  details: string;
  pinId?: number;
  target: DetailSelection;
}

/**
 * Operational booking & queue rules verified on 03/12 19h34 (Page 7 "Reservas e filas").
 */
export const BOOKING_QUEUE_RULES: BookingQueueRule[] = [
  {
    id: 'qr-hogwarts',
    spot: 'Hogwarts • HBO Max',
    mode: 'Cadastro + QR para todos',
    details: 'Obrigatório cadastrar em hbomaxnaccxp.com.br mesmo na fila física. Com reserva, chegue 10 min antes (20 pessoas/rodada, ~12 min).',
    pinId: 57,
    target: { type: 'activation', id: 'at-harry-hbo' }
  },
  {
    id: 'qr-fanta',
    spot: 'Fábrica Assombrada • Fanta',
    mode: 'On-line 30 min • Balcão 10 min',
    details: 'Abre on-line 30 min antes e no tablet do promotor 10 min antes de cada sessão (+13 anos; não recomendada p/ pessoas c/ deficiência visual).',
    pinId: 28,
    target: { type: 'activation', id: 'at-nov04n-fanta-fabrica' }
  },
  {
    id: 'qr-monarch',
    spot: 'Monarch (Godzilla) • Warner',
    mode: 'QR por hora ou chegada',
    details: 'Fila presencial + vagas liberadas de hora em hora em warnernaccxp.com.br (+12 anos, crachá de agente no percurso).',
    pinId: 60,
    target: { type: 'activation', id: 'at-godzilla' }
  },
  {
    id: 'qr-crunchy',
    spot: 'Crunchyroll',
    mode: 'QR no estande (assinantes)',
    details: 'Black Clover, Witch Hat Atelier e Estúdio de Dublagem exigem QR do estande. A Station (garra) pede 2 fichas e opera por chegada/agendamento.',
    pinId: 55,
    target: { type: 'activation', id: 'at-sm578lup80pi1h7zjrxji31c' }
  },
  {
    id: 'qr-paramount',
    spot: 'Paramount+',
    mode: 'Fila virtual p/ assinantes',
    details: 'QR na entrada de cada ativação com vagas p/ assinantes na abertura e novas janelas ao longo do dia; consulte acesso sem assinatura no local.',
    pinId: 58,
    target: { type: 'org', id: 'org-paramount-plus' }
  },
  {
    id: 'qr-asano',
    spot: 'Inio Asano • Estande JBC',
    mode: 'Senha presencial limitada',
    details: 'Sexta: senhas às 15h30 (autógrafos 18h30). Sábado: senhas às 13h (autógrafos 16h30). Limite de 1 autógrafo por pessoa.',
    pinId: 73,
    target: { type: 'org', id: 'org-editora-jbc' }
  },
  {
    id: 'qr-thunder',
    spot: 'Auditório Thunder',
    mode: 'Fila interna por reposição',
    details: 'A sala NÃO esvazia entre painéis — após a abertura, a fila só anda quando alguém sai. Se lotar, use o Palco Omelete como 2ª chance no mesmo dia!',
    target: { type: 'session', id: 'ag-q4ntcokge4vky2hq66jcsj15' }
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
