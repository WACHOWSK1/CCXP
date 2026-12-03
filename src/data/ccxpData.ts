import rawDb from './ccxp26.json';
import type {
  AccessCategory,
  ActivationItem,
  ArtistItem,
  CcxpDatabase,
  EventDayId,
  GuestItem,
  OrganizationItem,
  PhotoPricingItem,
  RawSession,
  SessionGroup,
  SessionItem
} from '../types/ccxp';

const db = rawDb as unknown as CcxpDatabase;

export function normalizeText(value: string | null | undefined): string {
  if (!value) return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[“”‘’"'`´•·—–|()[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function timeToMinutes(hhmm: string | null | undefined): number | null {
  if (!hhmm) return null;
  const parts = hhmm.split(':');
  if (parts.length < 2) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

export function formatMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTimeRange(inicio: string | null, fim: string | null): string {
  if (!inicio && !fim) return 'Horário a confirmar';
  if (inicio && !fim) return `A partir das ${inicio.replace(':00', 'h')}`;
  return `${inicio} – ${fim}`;
}

export function formatDaysShort(dates: string[]): string {
  const days = dates.map((d) => d.slice(8)).filter(Boolean);
  if (days.length === 0) return '';
  if (days.length === 1) return `${days[0]}/12`;
  if (days.length === 2) return `${days[0]} e ${days[1]}/12`;
  return `${days.slice(0, -1).join(', ')} e ${days[days.length - 1]}/12`;
}

export function canonicalizeVenue(local: string): string {
  if (
    local === 'Ponto de Encontro da Guilda, Magic Market' ||
    local === 'Magic Market • Ponto de Encontro da Guilda'
  ) {
    return 'Magic Market • Ponto de Encontro da Guilda';
  }
  if (local === 'Fotos & Autógrafos') {
    return 'Fotos & Autógrafos by Heineken 0.0';
  }
  return local;
}

export interface DayMeta {
  id: EventDayId;
  name: string;
  shortLabel: string;
  dateLabel: string;
  fullLabel: string;
  open: string;
  close: string;
  epicOpen: string;
  accentHex: string;
  accentBgClass: string;
  accentTextClass: string;
  accentBorderClass: string;
}

export const EVENT_DAYS: Record<EventDayId, DayMeta> = {
  '2026-12-03': {
    id: '2026-12-03',
    name: 'Quinta',
    shortLabel: 'Qui 03/12',
    dateLabel: '03/12',
    fullLabel: 'Quinta-feira, 03 de Dezembro (Marvel Day)',
    open: '12:00',
    close: '21:00',
    epicOpen: '11:00',
    accentHex: '#FFBA00',
    accentBgClass: 'bg-amber-400',
    accentTextClass: 'text-amber-400',
    accentBorderClass: 'border-amber-400/40'
  },
  '2026-12-04': {
    id: '2026-12-04',
    name: 'Sexta',
    shortLabel: 'Sex 04/12',
    dateLabel: '04/12',
    fullLabel: 'Sexta-feira, 04 de Dezembro',
    open: '12:00',
    close: '21:00',
    epicOpen: '11:00',
    accentHex: '#38BDF8',
    accentBgClass: 'bg-sky-400',
    accentTextClass: 'text-sky-400',
    accentBorderClass: 'border-sky-400/40'
  },
  '2026-12-05': {
    id: '2026-12-05',
    name: 'Sábado',
    shortLabel: 'Sáb 05/12',
    dateLabel: '05/12',
    fullLabel: 'Sábado, 05 de Dezembro',
    open: '11:00',
    close: '21:00',
    epicOpen: '10:00',
    accentHex: '#EC3986',
    accentBgClass: 'bg-[#EC3986]',
    accentTextClass: 'text-[#EC3986]',
    accentBorderClass: 'border-[#EC3986]/40'
  }
};

export const EVENT_DAY_LIST: DayMeta[] = [
  EVENT_DAYS['2026-12-03'],
  EVENT_DAYS['2026-12-04'],
  EVENT_DAYS['2026-12-05']
];

export const GINCANA_TABLES = ['B11-12', 'B13', 'B23', 'B34', 'K35', 'K36'] as const;
const gincanaSet = new Set<string>(GINCANA_TABLES);

export function parseTableSlot(mesa: string): { row: string; start: number; end: number } {
  const match = /^([A-Z])(\d+)(?:-(\d+))?$/.exec(mesa.trim());
  if (!match) return { row: mesa.charAt(0) || 'A', start: 1, end: 1 };
  const row = match[1];
  const start = parseInt(match[2], 10);
  const end = match[3] ? parseInt(match[3], 10) : start;
  return { row, start, end };
}

function classifySessionGroup(raw: RawSession, isComplementary: boolean): SessionGroup {
  if (raw.categoria === 'palco') return 'palcos';
  if (raw.categoria === 'rpg') return 'rpg';
  if (raw.categoria === 'fotos_e_autografos') return 'fotos';
  if (raw.categoria === 'autografos_valley') return 'valley_autografos';
  if (isComplementary || raw.categoria === 'estande' || raw.categoria === 'missao' || raw.categoria === 'encontro') {
    return 'estandes';
  }
  return 'palcos';
}

function splitTextNames(text: string | null): string[] {
  if (!text) return [];
  return text
    .split(/,\s*|\s+e\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildSession(raw: RawSession, isComplementary: boolean): SessionItem {
  const canonicalLocal = canonicalizeVenue(raw.local);
  const participantsSet = new Set<string>();
  for (const c of raw.convidados || []) {
    if (c.nome) participantsSet.add(c.nome.trim());
  }
  for (const n of splitTextNames(raw.convidados_em_texto)) {
    participantsSet.add(n);
  }
  if (raw.mestre_rpg) {
    participantsSet.add(`Mestre: ${raw.mestre_rpg}`);
  }

  const hostsSet = new Set<string>();
  for (const a of raw.apresentadores || []) {
    if (a.nome) hostsSet.add(a.nome.trim());
  }
  for (const n of splitTextNames(raw.apresentadores_em_texto)) {
    hostsSet.add(n);
  }

  const participantsList = Array.from(participantsSet);
  const hostsList = Array.from(hostsSet);
  const startMinutes = timeToMinutes(raw.inicio);
  const endMinutes = timeToMinutes(raw.fim) ?? (startMinutes !== null ? startMinutes + 45 : null);

  return {
    ...raw,
    local: canonicalLocal,
    isComplementary,
    group: classifySessionGroup(raw, isComplementary),
    startMinutes,
    endMinutes,
    participantsList,
    hostsList,
    searchBlob: normalizeText(
      [
        raw.titulo,
        raw.descricao,
        canonicalLocal,
        raw.nota,
        raw.mestre_rpg,
        raw.mesa_sessao ? `mesa ${raw.mesa_sessao}` : '',
        ...participantsList,
        ...hostsList,
        ...(raw.temas || [])
      ].join(' ')
    )
  };
}

export const ALL_SESSIONS: SessionItem[] = [
  ...db.agenda_oficial.map((s) => buildSession(s, false)),
  ...db.agenda_complementar.map((s) => buildSession(s, true))
].sort((a, b) => {
  if (a.data !== b.data) return a.data.localeCompare(b.data);
  const aMin = a.startMinutes ?? 9999;
  const bMin = b.startMinutes ?? 9999;
  if (aMin !== bMin) return aMin - bMin;
  return a.local.localeCompare(b.local);
});

export const SESSIONS_BY_ID: Record<string, SessionItem> = Object.fromEntries(
  ALL_SESSIONS.map((s) => [s.id, s])
);

export const SESSIONS_BY_ACTIVATION_ID: Record<string, SessionItem[]> = {};
for (const s of ALL_SESSIONS) {
  if (s.ativacao_id) {
    if (!SESSIONS_BY_ACTIVATION_ID[s.ativacao_id]) {
      SESSIONS_BY_ACTIVATION_ID[s.ativacao_id] = [];
    }
    SESSIONS_BY_ACTIVATION_ID[s.ativacao_id].push(s);
  }
}

// Build Artists' Valley collection
// Known alias where guest lineup uses full name while Valley table uses mononym
const GUEST_VALLEY_ALIASES: Record<string, string> = {
  'p-gabriel-picolo': 'av-picolo'
};

const guestByValleyId = new Map<string, string>();
for (const g of db.convidados) {
  const valleyId = g.artista_valley_id ?? GUEST_VALLEY_ALIASES[g.id] ?? null;
  if (valleyId) {
    guestByValleyId.set(valleyId, g.id);
  }
}

export const ALL_ARTISTS: ArtistItem[] = db.artistas_valley.map((a) => {
  const { start, end } = parseTableSlot(a.mesa);
  return {
    ...a,
    isGuest: a.tipo_na_lista === 'convidado',
    isGincana: gincanaSet.has(a.mesa),
    slotStart: start,
    slotEnd: end,
    guestId: guestByValleyId.get(a.id) ?? null,
    searchBlob: normalizeText(
      [
        a.nome,
        a.nome_no_perfil,
        a.mesa,
        `fileira ${a.fileira}`,
        a.descricao,
        ...(a.generos || []),
        a.nota
      ].join(' ')
    )
  };
});

export const ARTISTS_BY_ID: Record<string, ArtistItem> = Object.fromEntries(
  ALL_ARTISTS.map((a) => [a.id, a])
);

export const ARTISTS_BY_TABLE: Record<string, ArtistItem[]> = {};
for (const artist of ALL_ARTISTS) {
  if (!ARTISTS_BY_TABLE[artist.mesa]) {
    ARTISTS_BY_TABLE[artist.mesa] = [];
  }
  ARTISTS_BY_TABLE[artist.mesa].push(artist);
}

export const VALLEY_TOP_GENRES: string[] = [
  'Fantasia',
  'Aventura',
  'Jovem adulto / Juvenil',
  'Humor',
  'Terror',
  'Slice of life',
  'LGBTQIAPN+',
  'Ficção científica',
  'Tiras',
  'Suspense',
  'Mangá',
  'Alternativo',
  'Infantil',
  'Romance',
  'Super-heróis',
  'Histórico / De época'
];

export const VALLEY_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'] as const;

function classifyAccess(acesso: string | null): AccessCategory {
  const norm = normalizeText(acesso);
  if (!norm) return 'outro';
  if (norm.includes('reserva') || norm.includes('qr') || norm.includes('virtual') || norm.includes('agendamento')) {
    return 'reserva';
  }
  if (norm.includes('senha') || norm.includes('inscricao')) {
    return 'senhas';
  }
  if (norm.includes('validacao') || norm.includes('compras')) {
    return 'validacao';
  }
  if (norm.includes('chegada') || norm.includes('palco')) {
    return 'chegada';
  }
  return 'outro';
}

export const ALL_ACTIVATIONS: ActivationItem[] = db.ativacoes.map((act) => ({
  ...act,
  tipos: (act.tipos || []).map((t) => t.trim()).filter(Boolean),
  accessCategory: classifyAccess(act.acesso),
  searchBlob: normalizeText(
    [
      act.marca,
      act.titulo,
      act.resumo,
      act.descricao,
      act.local,
      act.local_relacionado,
      act.acesso,
      ...(act.tipos || []),
      ...(act.horarios || [])
    ].join(' ')
  )
}));

export const ACTIVATIONS_BY_ID: Record<string, ActivationItem> = Object.fromEntries(
  ALL_ACTIVATIONS.map((a) => [a.id, a])
);

export const ALL_ORGANIZATIONS: OrganizationItem[] = db.organizacoes.map((org) => ({
  ...org,
  hasSales: org.venda_no_evento === 'documentada',
  searchBlob: normalizeText([org.nome, org.categoria, org.vinculo, org.local, org.descricao].join(' '))
}));

export const ORGANIZATIONS_BY_ID: Record<string, OrganizationItem> = Object.fromEntries(
  ALL_ORGANIZATIONS.map((o) => [o.id, o])
);

export const PHOTO_PRICING: PhotoPricingItem[] = db.fotos_autografos_valores;
export const UNDATED_ATTRACTIONS = db.atracoes_sem_dia;
export const METADADOS = db.metadados;
export const FONTES = db.fontes;
export const CRITERIOS = db.criterios;

export function getPricingForSession(session: SessionItem): PhotoPricingItem | null {
  if (session.categoria !== 'fotos_e_autografos') return null;
  const titleNorm = normalizeText(session.titulo);
  // Check Fellowship Forever first (group session also lists individual names)
  if (titleNorm.includes('fellowship forever')) {
    return PHOTO_PRICING.find((p) => normalizeText(p.sessao) === 'fellowship forever') ?? null;
  }
  for (const p of PHOTO_PRICING) {
    if (titleNorm.includes(normalizeText(p.sessao))) {
      return p;
    }
  }
  return null;
}

const pricingMap = new Map<string, PhotoPricingItem>();
for (const p of PHOTO_PRICING) {
  pricingMap.set(normalizeText(p.sessao), p);
}

export const ALL_GUESTS: GuestItem[] = db.convidados.map((g) => {
  const normName = normalizeText(g.nome);
  const nameRegex =
    normName.length >= 4 ? new RegExp(`(?<![a-z0-9])${escapeRegex(normName)}(?![a-z0-9])`) : null;
  const effectiveValleyId = g.artista_valley_id ?? GUEST_VALLEY_ALIASES[g.id] ?? null;
  const valleyArtist = effectiveValleyId ? ARTISTS_BY_ID[effectiveValleyId] : null;
  const linkedSessions = ALL_SESSIONS.filter((s) => {
    if (s.pessoa_ids?.includes(g.id)) return true;
    if (nameRegex && nameRegex.test(normalizeText(s.titulo))) return true;
    return false;
  }).map((s) => s.id);

  return {
    ...g,
    valleyTable: valleyArtist?.mesa ?? null,
    sessionIds: linkedSessions,
    photoPricing: pricingMap.get(normName) ?? null,
    searchBlob: normalizeText(
      [
        g.nome,
        g.descricao,
        valleyArtist?.mesa ?? '',
        ...(g.locais || []),
        ...(g.categorias || []),
        g.nota
      ].join(' ')
    )
  };
});

export const GUESTS_BY_ID: Record<string, GuestItem> = Object.fromEntries(
  ALL_GUESTS.map((g) => [g.id, g])
);

export function getStageStyle(local: string): {
  shortName: string;
  color: string;
  badgeClass: string;
  borderClass: string;
} {
  const n = normalizeText(local);
  if (n.includes('marvel day')) {
    return {
      shortName: 'Marvel Day • Thunder/Omelete',
      color: '#FFBA00',
      badgeClass: 'bg-amber-400/15 text-amber-400 border-amber-400/40',
      borderClass: 'border-l-amber-400'
    };
  }
  if (n.includes('iron studios')) {
    return {
      shortName: 'Iron Studios • Pin 32',
      color: '#F59E0B',
      badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
      borderClass: 'border-l-amber-400'
    };
  }
  if (n.includes('thunder / omelete')) {
    return {
      shortName: 'Thunder / Omelete • A confirmar',
      color: '#EC3986',
      badgeClass: 'bg-[#EC3986]/15 text-[#FF69AC] border-[#EC3986]/35',
      borderClass: 'border-l-[#EC3986]'
    };
  }
  if (n.includes('thunder')) {
    return {
      shortName: 'Palco Thunder',
      color: '#EC3986',
      badgeClass: 'bg-[#EC3986]/15 text-[#FF69AC] border-[#EC3986]/35',
      borderClass: 'border-l-[#EC3986]'
    };
  }
  if (n.includes('omelete')) {
    return {
      shortName: 'Palco Omelete',
      color: '#FF6B00',
      badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/35',
      borderClass: 'border-l-orange-500'
    };
  }
  if (n.includes('blast')) {
    return {
      shortName: 'Palco Blast!',
      color: '#A855F7',
      badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/35',
      borderClass: 'border-l-purple-500'
    };
  }
  if (n.includes('universe')) {
    return {
      shortName: 'Palco Universe',
      color: '#38BDF8',
      badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
      borderClass: 'border-l-sky-400'
    };
  }
  if (n.includes('magic') && !n.includes('market') && !n.includes('hasbro')) {
    return {
      shortName: 'Palco Magic',
      color: '#10B981',
      badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
      borderClass: 'border-l-emerald-400'
    };
  }
  if (n.includes('omni')) {
    return {
      shortName: 'Palco Omni',
      color: '#6366F1',
      badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35',
      borderClass: 'border-l-indigo-400'
    };
  }
  if (n.includes('estande chiaroscuro')) {
    return {
      shortName: 'Estande Chiaroscuro • Pin 54',
      color: '#F59E0B',
      badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
      borderClass: 'border-l-amber-400'
    };
  }
  if (n.includes('chiaroscuro')) {
    return {
      shortName: 'Palco Chiaroscuro',
      color: '#F59E0B',
      badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
      borderClass: 'border-l-amber-400'
    };
  }
  if (n.includes('estande panini')) {
    return {
      shortName: 'Estande Panini • Pin 80',
      color: '#EAB308',
      badgeClass: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/35',
      borderClass: 'border-l-yellow-400'
    };
  }
  if (n.includes('estande jbc')) {
    return {
      shortName: 'Estande JBC • Pin 73',
      color: '#F43F5E',
      badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
      borderClass: 'border-l-rose-400'
    };
  }
  if (n.includes('estande warner')) {
    return {
      shortName: 'Warner Bros. • Pin 60',
      color: '#38BDF8',
      badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
      borderClass: 'border-l-sky-400'
    };
  }
  if (n.includes('meet & greet') || n.includes('mesa f01')) {
    return {
      shortName: n.includes('mesa f01') ? 'Valley • Mesa F01-02' : 'Meet & Greet • Bendis',
      color: '#F59E0B',
      badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
      borderClass: 'border-l-amber-400'
    };
  }
  if (n.includes('rpg')) {
    return {
      shortName: 'Dimensão RPG',
      color: '#14B8A6',
      badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/35',
      borderClass: 'border-l-teal-400'
    };
  }
  if (n.includes('fotos') || n.includes('autografos')) {
    return {
      shortName: local.includes('Creators')
        ? 'Fotos • Creators'
        : local.includes('Valley')
          ? 'Valley • Autógrafos'
          : 'Fotos & Autógrafos',
      color: '#F43F5E',
      badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
      borderClass: 'border-l-rose-400'
    };
  }
  if (n.includes('hasbro')) {
    return {
      shortName: local,
      color: '#0EA5E9',
      badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
      borderClass: 'border-l-cyan-400'
    };
  }
  if (n.includes('red bull')) {
    return {
      shortName: 'Estande Red Bull',
      color: '#EF4444',
      badgeClass: 'bg-red-500/15 text-red-300 border-red-500/35',
      borderClass: 'border-l-red-400'
    };
  }
  if (n.includes('grok')) {
    return {
      shortName: 'Estande Grok • Pin 68',
      color: '#06B6D4',
      badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
      borderClass: 'border-l-cyan-400'
    };
  }
  if (n.includes('guilda') || n.includes('magic market')) {
    return {
      shortName: 'Magic Market • Guilda',
      color: '#EAB308',
      badgeClass: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/35',
      borderClass: 'border-l-yellow-400'
    };
  }
  return {
    shortName: local,
    color: '#94A3B8',
    badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/35',
    borderClass: 'border-l-slate-400'
  };
}

export interface ConfirmedLandmark {
  name: string;
  location: string;
  details: string;
  orgId?: string;
  mapPinId?: number;
}

export const CONFIRMED_LANDMARKS: ConfirmedLandmark[] = [
  {
    name: 'Arena Vingadores & Marvel Store',
    location: 'Pins 14 e 78 • Epic Street / Lojas',
    details: 'Experiência oficial de Vingadores: Doutor Destino (Pin 14) e Marvel Store by Dream (Pin 78).',
    orgId: 'org-marvel-store-by-dream',
    mapPinId: 14
  },
  {
    name: 'Nintendo (Switch 2)',
    location: 'Pin 38 • Rua 4 / Estúdios',
    details: 'Demos de Switch 2 (incl. Pokémon Pokopia), fotos com Mario/Luigi e sacochila Switch Sports Resort via QR My Nintendo (enquanto durar o estoque).',
    orgId: 'org-nintendo',
    mapPinId: 38
  },
  {
    name: 'Panini',
    location: 'Pin 80 • Setor 5E',
    details: 'Castelo com Cabine de Vento, 4 capas exclusivas da feira, descontos até 80% (4 Marvel/DC por R$ 99,90) e autógrafos com pulseiras.',
    orgId: 'org-panini',
    mapPinId: 80
  },
  {
    name: 'SHEIN Style Lab',
    location: 'Pin 84 • 7B.1 (perto Palco Universe)',
    details: 'Loja com provador, cabine de fotos de Friends e jogo da memória com brindes.',
    orgId: 'org-shein',
    mapPinId: 84
  },
  {
    name: 'Sanrio (Hello Kitty & Friends)',
    location: 'Pin 71 • 6E.2 (Rua J × Epic Street)',
    details: 'Escultura de 2,5m, Meet & Greet com senhas, totem retrô e loja exclusiva.',
    orgId: 'org-sanrio',
    mapPinId: 71
  },
  {
    name: 'Capcom',
    location: 'Pin 22 • Rua 4 × Rua F',
    details: 'Tudo por ordem de chegada: Escape Room de Resident Evil (+18), Street Fighter 6 (+12) e demos de Monster Hunter Wilds e Mega Man.',
    orgId: 'org-capcom',
    mapPinId: 22
  },
  {
    name: 'Prime Video (Vought Rising)',
    location: 'Pin 53 • Estúdios',
    details: 'Muito elogiado na Spoiler Night: percurso da Vought dá pin, pôster e retrato digital; também tem Voltron e Rolou! por chegada.',
    orgId: 'org-amazon-prime',
    mapPinId: 53
  },
  {
    name: 'Harry Potter | HBO Max',
    location: 'Pin 57 • Rua 1 / Estúdios',
    details: 'Grande Salão, trem e escadas móveis (~12–15 min) + pin. QR obrigatório em hbomaxnaccxp.com.br até na fila física (espera na prévia passou de 1h).',
    orgId: 'org-hbo-max',
    mapPinId: 57
  },
  {
    name: 'Warner Bros. (Monarch & Duna)',
    location: 'Pin 60 • Estúdios',
    details: 'Duna com trono, foto da íris e ecobag relatada sem compra (+ foto cosplay sáb 13h30); Godzilla/Monarch com vagas por hora em warnernaccxp.com.br.',
    orgId: 'org-warner-bros-pictures',
    mapPinId: 60
  },
  {
    name: 'Fábrica Assombrada de Fanta',
    location: 'Pin 28 • Praça de Alim.',
    details: 'Escape room em 4 salas + game digital com copo LED e tirantes anunciados. Reserva on-line 30 min antes ou no tablet do balcão 10 min antes (+13).',
    orgId: 'org-fanta',
    mapPinId: 28
  },
  {
    name: 'Editora JBC / Cia. das Letras',
    location: 'Pin 73 • Lojas',
    details: 'Lançamento Mujina into the Deep e senhas de Inio Asano (Sex 15h30 / Sáb 13h; 1 autógrafo/pessoa), Fido Nesti sáb 12h, Quiz e Roleta.',
    orgId: 'org-editora-jbc',
    mapPinId: 73
  },
  {
    name: 'Cup Noodles',
    location: 'Pin 25 • Epic Street & Praça Alim.',
    details: 'Escape Room de copos gigantes em equipes de 4 com degustação + Cup Noodles a R$ 15 (referência de 02/12).',
    orgId: 'org-cup-noodles',
    mapPinId: 25
  },
  {
    name: 'Zona de Descanso Audible',
    location: 'Pin 52 • Zombie Free Zone',
    details: 'Área de descanso pós-apocalíptica T-Zombii com recarga de celular e audiolivros.',
    orgId: 'org-audible',
    mapPinId: 52
  },
  {
    name: 'Guilda CCXP & Dimensão RPG',
    location: 'Pin 9 • Magic Market',
    details: 'Ponto de Encontro para trocas, validação de missões das Guildas, Épico Matrimônio (Pin 10) e mesas de RPG.',
    orgId: 'org-guilda-ccxp',
    mapPinId: 9
  }
];

export interface ScheduleAlert {
  id: string;
  title: string;
  day: string;
  description: string;
  severity: 'warning' | 'info';
}

export const SCHEDULE_ALERTS: ScheduleAlert[] = [
  {
    id: 'alert-sony-sexta',
    title: 'CONFIRMADO: Sony Pictures na Sexta às 17h no Thunder!',
    day: 'Sexta, 04/12 • 17h00–17h45 • Palco Thunder',
    description:
      'A faixa antes marcada como “Em Breve” foi confirmada em 03/12: Homem-Aranha: Além do Aranhaverso e Jumanji: Mundo Real com Bob Persichetti e Justin K. Thompson. Como o Thunder não esvazia, quem entrar às 17h pode ficar para Lloyd (18h), McFarlane (19h) e Fellowship Forever (20h)!',
    severity: 'info'
  },
  {
    id: 'alert-marvel-day',
    title: 'Regra do Palco Thunder (comprovada na abertura de 03/12)',
    day: 'Sexta 04/12 e Sábado 05/12 • Thunder vs Omelete',
    description:
      'Na quinta, a fila externa bateu ~3 mil pessoas às 09h16 antes da abertura, e o auditório mantém a plateia entre sessões (vagas só surgem quando alguém sai). Se lotar, use o Palco Omelete como 2ª chance: Fellowship Forever (sex 19h), Road House 2 (sáb 19h), Vought Rising (sáb 19h20) e A Corte do Rei (sáb 20h45).',
    severity: 'warning'
  },
  {
    id: 'alert-reservas-fila',
    title: 'Reservas & Filas (Hogwarts, Fanta, Warner e Capcom)',
    day: 'Todos os dias • Pins 57, 28, 60 e 22',
    description:
      'Hogwarts (Pin 57) exige cadastro + QR até na fila física (chegue 10 min antes c/ reserva; fila de 1h+ na prévia). Fábrica da Fanta (Pin 28) abre on-line 30 min antes e no balcão 10 min antes (+13). Monarch/Warner (Pin 60) solta vagas por hora; Capcom (Pin 22) é toda por chegada.',
    severity: 'warning'
  },
  {
    id: 'alert-sabado-esgotado',
    title: 'Sábado (05/12) Esgotado • Janela Crítica 12h15–13h30',
    day: 'Sábado, 05/12 • Blast!, Pin 73 e Pin 60',
    description:
      'Ingresso diário de sábado esgotado (espere pavilhão cheio). Transformers 40 anos no Blast! (12h15, pôster numerado) disputa a mesma janela da retirada de senha de Inio Asano (13h no Pin 73) e da foto coletiva de Duna (13h30 no Pin 60) — escolha sua prioridade cedo!',
    severity: 'warning'
  },
  {
    id: 'alert-inio-asano',
    title: 'Senhas de Inio Asano no Estande JBC (Pin 73)',
    day: 'Sexta 04/12 (15h30) e Sábado 05/12 (13h00)',
    description:
      'Para autógrafos de Mujina into the Deep (1 por pessoa), retire senha no Pin 73: Sexta às 15h30 (sessão 18h30 — concorre com o filme de O Senhor dos Anéis) e Sábado às 13h00 (sessão 16h30). Painéis no Omni (sex 17h) e Omelete (sáb 14h45).',
    severity: 'info'
  },
  {
    id: 'alert-percy-jackson',
    title: 'Screening Percy Jackson — Divergência Mantida (11h vs 12h30)',
    day: 'Sábado, 05/12 • Palco Thunder',
    description:
      'A grade de 03/12 mantém 12h30–12h45 no Thunder, enquanto a Disney+ informa 11h. Se for sua prioridade, confirme o horário direto com o staff ao entrar no sábado!',
    severity: 'warning'
  },
  {
    id: 'alert-hadestown-sab',
    title: 'Sábado: Conferir 2ª Faixa de Hadestown (17h Blast! vs 18h25 Omelete)',
    day: 'Sábado, 05/12 • Palcos Blast! e Omelete',
    description:
      'Hadestown segue confirmado às 17h no Blast! e mantém uma 2ª ficha às 18h25 no Omelete cuja descrição cita o Blast!. Valide no App CCXP no dia.',
    severity: 'warning'
  },
  {
    id: 'alert-bento',
    title: 'Fotos & Autógrafos: Bento e Totó (18h vs 19h)',
    day: 'Sábado, 05/12 • Creators & Universe',
    description:
      'Consta às 18h na grade geral e às 19h no catálogo de fotos e autógrafos. Valide sempre o horário impresso na sua reserva.',
    severity: 'warning'
  },
  {
    id: 'alert-hasbro',
    title: 'Turnos Antecipados (Hasbro e Chiaroscuro)',
    day: 'Quinta, Sexta e Sábado • Pins 54 e 69',
    description:
      'O 1º turno de artistas da Chiaroscuro (11h qui/sex; 10h sáb) e algumas mesas da Hasbro começam 1h antes do público geral (Epic Pass) ou passam das 21h.',
    severity: 'info'
  }
];

export interface StarterRoute {
  id: string;
  title: string;
  subtitle: string;
  dayLabel: string;
  targetDay?: EventDayId;
  color: string;
  sessionMatchKeywords: { data: EventDayId; query: string }[];
  artistTables: string[];
  activationKeywords: string[];
}

export const STARTER_ROUTES: StarterRoute[] = [
  {
    id: 'marvel-day-quinta',
    title: 'Rota Marvel Day (Quinta 03/12)',
    subtitle: 'Vingadores: Doutor Destino, Bendis, Brasileiros na Marvel, De Quinta Podcast, Julgamento de Steve Rogers e Howard Chaykin',
    dayLabel: 'Qui 03/12',
    targetDay: '2026-12-03',
    color: '#FFBA00',
    sessionMatchKeywords: [
      { data: '2026-12-03', query: 'ultimato encore' },
      { data: '2026-12-03', query: 'marvel: o som do multiverso' },
      { data: '2026-12-03', query: 'brian michael bendis' },
      { data: '2026-12-03', query: 'brasileiros na marvel comics' },
      { data: '2026-12-03', query: 'o destino da marvel com peewee' },
      { data: '2026-12-03', query: 'mega painel dos colecionaveis - especial ccxp marvel day' },
      { data: '2026-12-03', query: 'de quinta podcast' },
      { data: '2026-12-03', query: 'julgamento de steve rogers' },
      { data: '2026-12-03', query: 'doutor destino' },
      { data: '2026-12-03', query: 'assemble! ccxp live talk show' }
    ],
    artistTables: ['F06-07', 'D39-40', 'F01-02', 'L01-02'],
    activationKeywords: ['arena vingadores', 'jogos de nintendo switch 2']
  },
  {
    id: 'lotr-sexta',
    title: 'Rota Terra-Média (Senhor dos Anéis)',
    subtitle: 'Fellowship Forever no Thunder + Omelete + painel Guilda e desafios na Sexta',
    dayLabel: 'Sex 04/12',
    targetDay: '2026-12-04',
    color: '#38BDF8',
    sessionMatchKeywords: [
      { data: '2026-12-04', query: 'a sociedade do anel' },
      { data: '2026-12-04', query: 'como o senhor dos aneis mudou' },
      { data: '2026-12-04', query: 'guilda fantasia' },
      { data: '2026-12-04', query: 'vozes do condado' },
      { data: '2026-12-04', query: 'desafio dos fandoms - senhor dos aneis' },
      { data: '2026-12-04', query: 'tribunal da terra-media' },
      { data: '2026-12-04', query: 'fellowship forever by ccxp' },
      { data: '2026-12-04', query: 'uma celebracao de o senhor dos aneis' }
    ],
    artistTables: [],
    activationKeywords: ['the lord of the rings', 'guilda fantasia', 'ccxp store']
  },
  {
    id: 'cinema-sabado',
    title: 'Mega Estrelas & Cinema (Sábado)',
    subtitle: 'Stallone & Samuel L. Jackson, Jake Gyllenhaal, Jensen Ackles, Choque de Cultura e Warner',
    dayLabel: 'Sáb 05/12',
    targetDay: '2026-12-05',
    color: '#EC3986',
    sessionMatchKeywords: [
      { data: '2026-12-05', query: 'todd mcfarlane by ccxp' },
      { data: '2026-12-05', query: 'choque de cultura: 10 anos' },
      { data: '2026-12-05', query: 'globoplay na ccxp' },
      { data: '2026-12-05', query: 'road house 2 e vought rising' },
      { data: '2026-12-05', query: 'a corte do rei' }
    ],
    artistTables: ['F01-02', 'L01-02'],
    activationKeywords: ['duna: parte tres', 'vought rising', 'harry potter e a pedra filosofal']
  },
  {
    id: 'anime-cosplay',
    title: 'Maratona Anime, Cosplay & K-Pop',
    subtitle: 'One Piece Grand Showcase, Crunchyroll, Sailor Moon 30 anos, Inio Asano e Torneio Cosplay',
    dayLabel: 'Sex & Sáb',
    color: '#A855F7',
    sessionMatchKeywords: [
      { data: '2026-12-04', query: 'mashle' },
      { data: '2026-12-04', query: 'desfile cosplay - one piece' },
      { data: '2026-12-04', query: '30 anos de sailor moon' },
      { data: '2026-12-04', query: 'retirada de senha autografos de inio asano' },
      { data: '2026-12-04', query: 'banzai jbc' },
      { data: '2026-12-04', query: 'banda santoryu' },
      { data: '2026-12-05', query: "artists' valley apresenta: inio asano" },
      { data: '2026-12-05', query: 'k-pop random play dance' },
      { data: '2026-12-05', query: 'torneio cosplay universe' }
    ],
    artistTables: ['G01-02', 'F08-09'],
    activationKeywords: ['one piece grand showcase', 'estudio de dublagem', 'kagurabachi', 'dan da dan']
  },
  {
    id: 'mestres-valley',
    title: 'Lendas dos Quadrinhos (Artists’ Valley)',
    subtitle: 'Os maiores convidados internacionais e nacionais organizados por fileira no mapa',
    dayLabel: 'Sex & Sáb',
    color: '#FFBA00',
    sessionMatchKeywords: [
      { data: '2026-12-04', query: 'todd mcfarlane' },
      { data: '2026-12-04', query: 'desenhando ao vivo com chang sheng' },
      { data: '2026-12-05', query: 'spotlight: zidrou' },
      { data: '2026-12-05', query: 'spotlight: liniers' }
    ],
    artistTables: [
      'C01-02',
      'C03-04',
      'D19-20',
      'E09-10',
      'F01-02',
      'F03-04',
      'F08-09',
      'G01-02',
      'G03-04',
      'I06-07',
      'J01-02',
      'J11-12',
      'J19-20',
      'L01-02',
      'N29-30'
    ],
    activationKeywords: ['batman: a exposicao', 'arte colaborativa: viloes da dc']
  },
  {
    id: 'brindes-reservas',
    title: 'Caça-Brindes & Ativações com Reserva',
    subtitle: 'Priorize cedo as ativações com QR Code, senhas e a Gincana do Carimbo',
    dayLabel: 'Fazer cedo!',
    color: '#10B981',
    sessionMatchKeywords: [],
    artistTables: ['B11-12', 'B13', 'B23', 'B34', 'K35', 'K36'],
    activationKeywords: [
      'harry potter e a pedra filosofal',
      'fabrica assombrada de fanta',
      'duna: parte tres',
      'godzilla e kong: supernova',
      'vought rising',
      'pokemon go',
      'bb visa spending',
      'crunchyroll station',
      'gincana do carimbo',
      'kawaii mission',
      'escape room de resident evil',
      'sketch robot',
      'poster a3 oficial',
      'cup noodles',
      'caca ao caramelo',
      'impressao de card personalizado'
    ]
  }
];

export function resolveStarterRoute(route: StarterRoute): {
  sessionIds: string[];
  artistIds: string[];
  activationIds: string[];
} {
  const sessionIds = new Set<string>();
  for (const item of route.sessionMatchKeywords) {
    const q = normalizeText(item.query);
    const match = ALL_SESSIONS.find((s) => s.data === item.data && normalizeText(s.titulo).includes(q));
    if (match) sessionIds.add(match.id);
  }

  const artistIds = new Set<string>();
  for (const table of route.artistTables) {
    const atTable = ARTISTS_BY_TABLE[table] || [];
    for (const a of atTable) {
      if (a.status !== 'fora_do_recorte') artistIds.add(a.id);
    }
  }

  const activationIds = new Set<string>();
  for (const kw of route.activationKeywords) {
    const q = normalizeText(kw);
    const match = ALL_ACTIVATIONS.find(
      (a) => normalizeText(a.titulo).includes(q) || normalizeText(a.marca).includes(q)
    );
    if (match) activationIds.add(match.id);
  }

  return {
    sessionIds: Array.from(sessionIds),
    artistIds: Array.from(artistIds),
    activationIds: Array.from(activationIds)
  };
}

export const DAY_HIGHLIGHTS: Record<EventDayId, string[]> = {
  '2026-12-03': [
    'VINGADORES – DOUTOR DESTINO',
    'Marvel Studios apresenta Vingadores: Doutor Destino',
    'ASSEMBLE! CCXP Live Talk Show',
    'Vingadores: Ultimato Encore',
    "Artists' Valley apresenta Brian Michael Bendis",
    'De Quinta: Especial CCXP Marvel Day'
  ],
  '2026-12-04': [
    'FELLOWSHIP FOREVER, uma celebração de O Senhor dos Anéis',
    'SONY PICTURES',
    'SCREENING O SENHOR DOS ANÉIS: A SOCIEDADE DO ANEL',
    'Christopher Lloyd',
    'Todd McFarlane',
    'Banzai JBC'
  ],
  '2026-12-05': [
    'A Corte do Rei',
    'Road House 2 e Vought Rising',
    'SCREENING PERCY JACKSON',
    'Globoplay na CCXP',
    'Absolute DC',
    'Choque de Cultura: 10 anos na estrada'
  ]
};

export function getHighlightsForDay(day: EventDayId): SessionItem[] {
  const queries = DAY_HIGHLIGHTS[day];
  const found: SessionItem[] = [];
  const used = new Set<string>();
  for (const q of queries) {
    const nq = normalizeText(q);
    const hit = ALL_SESSIONS.find(
      (s) => s.data === day && s.group === 'palcos' && !used.has(s.id) && normalizeText(s.titulo).includes(nq)
    );
    if (hit) {
      used.add(hit.id);
      found.push(hit);
    }
  }
  return found;
}
