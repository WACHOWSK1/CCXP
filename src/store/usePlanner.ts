import { useCallback, useEffect, useState } from 'react';
import {
  ACTIVATIONS_BY_ID,
  ALL_SESSIONS,
  ARTISTS_BY_ID,
  ORGANIZATIONS_BY_ID,
  SESSIONS_BY_ID
} from '../data/ccxpData';
import type { EventDayId } from '../types/ccxp';

export interface ChecklistItem {
  id: string;
  label: string;
  tip: string;
  done: boolean;
}

export interface PlannerState {
  savedSessions: string[];
  doneSessions: string[];
  savedArtists: string[];
  visitedArtists: string[];
  savedActivations: string[];
  doneActivations: string[];
  savedOrgs: string[];
  gincanaStamps: string[];
  notes: string;
  meetingPoint: string;
  checklist: ChecklistItem[];
  theme: 'dark' | 'light';
}

const STORAGE_KEY = 'ccxp26_guia_planner_v1';

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: 'credencial',
    label: 'Credencial CCXP26 + Documento com foto',
    tip: 'Obrigatório na entrada e em ativações +18 (ex: Resident Evil e Grey’s Anatomy).',
    done: false
  },
  {
    id: 'powerbank',
    label: 'Power Bank carregado + cabo extra',
    tip: 'Há recarga na Zona de Descanso Audible (Pin 52) e aluguel JET na Chiaroscuro (Pin 54), mas levar o seu salva o dia.',
    done: false
  },
  {
    id: 'agua',
    label: 'Garrafa plástica descartável ou copinho (SEM squeeze!)',
    tip: 'Regra oficial CCXP26: squeezes NÃO são permitidas! Reabasteça de graça nos Pontos de Hidratação.',
    done: false
  },
  {
    id: 'tubo',
    label: 'Tubo/pasta p/ prints + sacolinhas extras',
    tip: 'Protege compras no Artists’ Valley e brindes. Não leve potes rígidos (tupperware).',
    done: false
  },
  {
    id: 'pagamento',
    label: 'Cartão BB Visa / Pix / Dinheiro trocado',
    tip: 'BB Visa dá 10% na CCXP Store e pelúcia Caramelo em compras de R$ 800+; artistas aceitam Pix.',
    done: false
  },
  {
    id: 'reservas',
    label: 'Prints das reservas e QR Codes (Mundo Ticket / HBO / Fanta / Warner / My Nintendo)',
    tip: 'Sinal de celular oscila lá dentro — salve seus QR Codes offline (Hogwarts exige QR até na fila física; Fanta abre 30 min antes on-line ou 10 min no balcão)!',
    done: false
  },
  {
    id: 'calcado',
    label: 'Tênis confortável + casaco leve + snacks leves',
    tip: 'Frutas/barrinhas em embalagem flexível. Sem guarda-chuva, cadeira ou tripé/pau de selfie!',
    done: false
  },
  {
    id: 'higiene',
    label: 'Álcool em gel, desodorante, lenços e remédios pessoais',
    tip: 'Inclua remédio para dor de cabeça/enjoo; há Posto Médico e Sala de Descompressão no térreo.',
    done: false
  }
];

const DEFAULT_STATE: PlannerState = {
  savedSessions: [],
  doneSessions: [],
  savedArtists: [],
  visitedArtists: [],
  savedActivations: [],
  doneActivations: [],
  savedOrgs: [],
  gincanaStamps: [],
  notes: '',
  meetingPoint: '',
  checklist: DEFAULT_CHECKLIST,
  theme: 'dark'
};

const REPLACED_SESSION_MAP = new Map<string, string>();
for (const s of ALL_SESSIONS) {
  if (s.substitui_id) {
    REPLACED_SESSION_MAP.set(s.substitui_id, s.id);
  }
}

function sanitizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return Array.from(new Set(val.filter((x): x is string => typeof x === 'string' && x.length > 0)));
}

function sanitizeSessionIds(val: unknown): string[] {
  const raw = sanitizeStringArray(val);
  const mapped = raw
    .map((id) => REPLACED_SESSION_MAP.get(id) ?? id)
    .filter((id) => Boolean(SESSIONS_BY_ID[id]));
  return Array.from(new Set(mapped));
}

function sanitizeExistingIds(val: unknown, lookup: Record<string, unknown>): string[] {
  return sanitizeStringArray(val).filter((id) => Boolean(lookup[id]));
}

function migrateChecklist(savedList: ChecklistItem[] | undefined): ChecklistItem[] {
  if (!Array.isArray(savedList) || savedList.length === 0) return DEFAULT_CHECKLIST;
  const doneById = new Map<string, boolean>();
  for (const item of savedList) {
    if (item && typeof item.id === 'string') {
      doneById.set(item.id, Boolean(item.done));
    }
  }
  return DEFAULT_CHECKLIST.map((def) => ({
    ...def,
    done: doneById.get(def.id) ?? false
  }));
}

function loadInitialState(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PlannerState>;
    return {
      ...DEFAULT_STATE,
      savedSessions: sanitizeSessionIds(parsed.savedSessions),
      doneSessions: sanitizeSessionIds(parsed.doneSessions),
      savedArtists: sanitizeExistingIds(parsed.savedArtists, ARTISTS_BY_ID),
      visitedArtists: sanitizeExistingIds(parsed.visitedArtists, ARTISTS_BY_ID),
      savedActivations: sanitizeExistingIds(parsed.savedActivations, ACTIVATIONS_BY_ID),
      doneActivations: sanitizeExistingIds(parsed.doneActivations, ACTIVATIONS_BY_ID),
      savedOrgs: sanitizeExistingIds(parsed.savedOrgs, ORGANIZATIONS_BY_ID),
      gincanaStamps: sanitizeStringArray(parsed.gincanaStamps),
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
      meetingPoint: typeof parsed.meetingPoint === 'string' ? parsed.meetingPoint : '',
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      checklist: migrateChecklist(parsed.checklist)
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function toggleInArray(arr: string[], id: string): string[] {
  return arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];
}

export function usePlanner() {
  const [state, setState] = useState<PlannerState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (state.theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
      metaTheme?.setAttribute('content', '#FFFFFF');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
      metaTheme?.setAttribute('content', '#07080F');
    }
  }, [state.theme]);

  const toggleSavedSession = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedSessions: toggleInArray(prev.savedSessions, id) }));
  }, []);

  const toggleDoneSession = useCallback((id: string) => {
    setState((prev) => ({ ...prev, doneSessions: toggleInArray(prev.doneSessions, id) }));
  }, []);

  const toggleSavedArtist = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedArtists: toggleInArray(prev.savedArtists, id) }));
  }, []);

  const toggleVisitedArtist = useCallback((id: string) => {
    setState((prev) => ({ ...prev, visitedArtists: toggleInArray(prev.visitedArtists, id) }));
  }, []);

  const toggleSavedActivation = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedActivations: toggleInArray(prev.savedActivations, id) }));
  }, []);

  const toggleDoneActivation = useCallback((id: string) => {
    setState((prev) => ({ ...prev, doneActivations: toggleInArray(prev.doneActivations, id) }));
  }, []);

  const toggleSavedOrg = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedOrgs: toggleInArray(prev.savedOrgs, id) }));
  }, []);

  const toggleGincanaStamp = useCallback((tableCode: string) => {
    setState((prev) => ({ ...prev, gincanaStamps: toggleInArray(prev.gincanaStamps, tableCode) }));
  }, []);

  const toggleChecklist = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c))
    }));
  }, []);

  const setNotes = useCallback((notes: string) => {
    setState((prev) => ({ ...prev, notes }));
  }, []);

  const setMeetingPoint = useCallback((meetingPoint: string) => {
    setState((prev) => ({ ...prev, meetingPoint }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const mergeBatch = useCallback(
    (batch: { sessionIds?: string[]; artistIds?: string[]; activationIds?: string[] }) => {
      setState((prev) => ({
        ...prev,
        savedSessions: Array.from(new Set([...prev.savedSessions, ...(batch.sessionIds ?? [])])),
        savedArtists: Array.from(new Set([...prev.savedArtists, ...(batch.artistIds ?? [])])),
        savedActivations: Array.from(new Set([...prev.savedActivations, ...(batch.activationIds ?? [])]))
      }));
    },
    []
  );

  const importState = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<PlannerState>;
      if (!parsed || typeof parsed !== 'object') return false;
      setState((prev) => ({
        ...prev,
        savedSessions: Array.isArray(parsed.savedSessions) ? sanitizeSessionIds(parsed.savedSessions) : prev.savedSessions,
        doneSessions: Array.isArray(parsed.doneSessions) ? sanitizeSessionIds(parsed.doneSessions) : prev.doneSessions,
        savedArtists: Array.isArray(parsed.savedArtists) ? sanitizeExistingIds(parsed.savedArtists, ARTISTS_BY_ID) : prev.savedArtists,
        visitedArtists: Array.isArray(parsed.visitedArtists) ? sanitizeExistingIds(parsed.visitedArtists, ARTISTS_BY_ID) : prev.visitedArtists,
        savedActivations: Array.isArray(parsed.savedActivations) ? sanitizeExistingIds(parsed.savedActivations, ACTIVATIONS_BY_ID) : prev.savedActivations,
        doneActivations: Array.isArray(parsed.doneActivations) ? sanitizeExistingIds(parsed.doneActivations, ACTIVATIONS_BY_ID) : prev.doneActivations,
        savedOrgs: Array.isArray(parsed.savedOrgs) ? sanitizeExistingIds(parsed.savedOrgs, ORGANIZATIONS_BY_ID) : prev.savedOrgs,
        gincanaStamps: Array.isArray(parsed.gincanaStamps) ? sanitizeStringArray(parsed.gincanaStamps) : prev.gincanaStamps,
        notes: typeof parsed.notes === 'string' ? parsed.notes : prev.notes,
        meetingPoint: typeof parsed.meetingPoint === 'string' ? parsed.meetingPoint : prev.meetingPoint
      }));
      return true;
    } catch {
      return false;
    }
  }, []);

  const clearSavedPlan = useCallback(() => {
    setState((prev) => ({
      ...prev,
      savedSessions: [],
      doneSessions: [],
      savedArtists: [],
      visitedArtists: [],
      savedActivations: [],
      doneActivations: [],
      savedOrgs: [],
      gincanaStamps: []
    }));
  }, []);

  return {
    state,
    toggleSavedSession,
    toggleDoneSession,
    toggleSavedArtist,
    toggleVisitedArtist,
    toggleSavedActivation,
    toggleDoneActivation,
    toggleSavedOrg,
    toggleGincanaStamp,
    toggleChecklist,
    setNotes,
    setMeetingPoint,
    toggleTheme,
    mergeBatch,
    importState,
    clearSavedPlan
  };
}

export interface LiveClock {
  isSimulated: boolean;
  simDay: EventDayId;
  simMinutes: number;
  nowDay: EventDayId | null;
  nowMinutes: number;
  realDateStr: string;
  daysUntilEvent: number;
}

function getSaoPauloNow(): { dateStr: string; minutes: number; dateObj: Date } {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  const parts = Object.fromEntries(fmt.formatToParts(now).map((p) => [p.type, p.value]));
  const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
  const hour = Number(parts.hour) % 24;
  const minute = Number(parts.minute);
  return { dateStr, minutes: hour * 60 + minute, dateObj: now };
}

export function useLiveClock() {
  const [isSimulated, setIsSimulated] = useState(false);
  const [simDay, setSimDay] = useState<EventDayId>('2026-12-03');
  const [simMinutes, setSimMinutes] = useState(14 * 60 + 30); // 14:30 default demo
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 30000);
    return () => window.clearInterval(id);
  }, []);

  void tick;
  const sp = getSaoPauloNow();
  const realEventDay: EventDayId | null =
    sp.dateStr === '2026-12-03' || sp.dateStr === '2026-12-04' || sp.dateStr === '2026-12-05'
      ? sp.dateStr
      : null;

  const eventStart = new Date('2026-12-03T12:00:00-03:00');
  const diffMs = eventStart.getTime() - sp.dateObj.getTime();
  const daysUntilEvent = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  const clock: LiveClock = {
    isSimulated,
    simDay,
    simMinutes,
    nowDay: isSimulated ? simDay : realEventDay,
    nowMinutes: isSimulated ? simMinutes : sp.minutes,
    realDateStr: sp.dateStr,
    daysUntilEvent
  };

  return {
    clock,
    setIsSimulated,
    setSimDay,
    setSimMinutes
  };
}
