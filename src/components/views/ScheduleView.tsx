import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Clock,
  Filter,
  Flame,
  LayoutList,
  Layers,
  Search,
  X
} from 'lucide-react';
import {
  ALL_SESSIONS,
  EVENT_DAYS,
  formatTimeRange,
  getStageStyle,
  normalizeText,
  SESSIONS_BY_ID,
  UNDATED_ATTRACTIONS
} from '../../data/ccxpData';
import { WORTH_VISITING_SESSIONS } from '../../data/worthVisiting';
import type { LiveClock, PlannerState } from '../../store/usePlanner';
import type { EventDayId, SessionGroup, SessionItem } from '../../types/ccxp';
import type { DetailSelection } from '../shared/DetailSheet';

interface ScheduleViewProps {
  selectedDay: EventDayId;
  clock: LiveClock;
  planner: PlannerState;
  onToggleSavedSession: (id: string) => void;
  onToggleDoneSession: (id: string) => void;
  onSelectDetail: (sel: DetailSelection) => void;
}

type CategoryFilter = 'all' | SessionGroup;

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Tudo' },
  { id: 'palcos', label: 'Palcos' },
  { id: 'estandes', label: 'Estandes & Marcas' },
  { id: 'fotos', label: 'Fotos & Autógrafos' },
  { id: 'valley_autografos', label: 'Valley Autógrafos' },
  { id: 'rpg', label: 'Dimensão RPG' }
];

export function ScheduleView({
  selectedDay,
  clock,
  planner,
  onToggleSavedSession,
  onToggleDoneSession,
  onSelectDetail
}: ScheduleViewProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  const [onlyWorth, setOnlyWorth] = useState(false);
  const [hideTba, setHideTba] = useState(false);
  const [viewMode, setViewMode] = useState<'timeline' | 'stage'>('timeline');

  const daySessions = useMemo(
    () => ALL_SESSIONS.filter((s) => s.data === selectedDay),
    [selectedDay]
  );

  // Available stages/locations for the selected category
  const availableLocations = useMemo(() => {
    const base = category === 'all' ? daySessions : daySessions.filter((s) => s.group === category);
    return Array.from(new Set(base.map((s) => s.local))).sort((a, b) => a.localeCompare(b));
  }, [daySessions, category]);

  // Reset stageFilter cleanly if switching days makes the selected venue unavailable
  useEffect(() => {
    if (stageFilter !== 'all' && !availableLocations.includes(stageFilter)) {
      setStageFilter('all');
    }
  }, [availableLocations, stageFilter]);

  const filtered = useMemo(() => {
    const q = normalizeText(search);
    return daySessions.filter((s) => {
      if (category !== 'all' && s.group !== category) return false;
      if (stageFilter !== 'all' && s.local !== stageFilter) return false;
      if (onlySaved && !planner.savedSessions.includes(s.id)) return false;
      if (onlyWorth && !WORTH_VISITING_SESSIONS[s.id]) return false;
      if (hideTba && s.status === 'a_anunciar') return false;
      if (q && !s.searchBlob.includes(q)) return false;
      return true;
    });
  }, [daySessions, category, stageFilter, onlySaved, onlyWorth, hideTba, search, planner.savedSessions]);

  // Conflict lookup for saved sessions on selectedDay
  const conflictIds = useMemo(() => {
    const saved = planner.savedSessions
      .map((id) => SESSIONS_BY_ID[id])
      .filter((s) => s && s.data === selectedDay && s.startMinutes !== null && s.endMinutes !== null);
    const set = new Set<string>();
    for (let i = 0; i < saved.length; i++) {
      for (let j = i + 1; j < saved.length; j++) {
        if (
          saved[i].startMinutes! < saved[j].endMinutes! &&
          saved[j].startMinutes! < saved[i].endMinutes!
        ) {
          set.add(saved[i].id);
          set.add(saved[j].id);
        }
      }
    }
    return set;
  }, [planner.savedSessions, selectedDay]);

  const groupedByTime = useMemo(() => {
    const groups: { label: string; sortKey: number; items: SessionItem[] }[] = [];
    const map = new Map<string, SessionItem[]>();
    for (const s of filtered) {
      const hourBucket = s.inicio ? `${s.inicio.slice(0, 2)}:00` : 'Horário a confirmar';
      if (!map.has(hourBucket)) map.set(hourBucket, []);
      map.get(hourBucket)!.push(s);
    }
    for (const [label, items] of map.entries()) {
      const sortKey = label === 'Horário a confirmar' ? 9999 : Number(label.slice(0, 2)) * 60;
      groups.push({ label, sortKey, items });
    }
    return groups.sort((a, b) => a.sortKey - b.sortKey);
  }, [filtered]);

  const groupedByStage = useMemo(() => {
    const map = new Map<string, SessionItem[]>();
    for (const s of filtered) {
      if (!map.has(s.local)) map.set(s.local, []);
      map.get(s.local)!.push(s);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  const dayMeta = EVENT_DAYS[selectedDay];

  const renderCard = (s: SessionItem) => {
    const st = getStageStyle(s.local);
    const saved = planner.savedSessions.includes(s.id);
    const done = planner.doneSessions.includes(s.id);
    const hasConflict = saved && conflictIds.has(s.id);
    const worth = WORTH_VISITING_SESSIONS[s.id];
    const isLive =
      clock.nowDay === s.data &&
      s.startMinutes !== null &&
      s.startMinutes <= clock.nowMinutes &&
      (s.endMinutes ?? s.startMinutes + 45) > clock.nowMinutes;

    return (
      <div
        key={s.id}
        className={`surface-card relative min-w-0 overflow-hidden rounded-2xl border border-l-4 p-3.5 transition ${st.borderClass} ${
          done ? 'opacity-65' : ''
        } ${isLive ? 'ring-2 ring-[#EC3986]/60' : ''}`}
      >
        <div className="flex items-start justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onSelectDetail({ type: 'session', id: s.id })}
            className="min-w-0 flex-1 text-left"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono-code text-xs font-extrabold text-sky-400">
                {formatTimeRange(s.inicio, s.fim)}
              </span>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${st.badgeClass}`}>
                {st.shortName}
              </span>
              {s.mesa_sessao && (
                <span className="rounded-md bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-400">
                  Mesa {s.mesa_sessao}
                </span>
              )}
              {worth && (
                <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-400">
                  <Flame className="h-2.5 w-2.5 fill-current" /> Vale a visita
                </span>
              )}
              {isLive && (
                <span className="rounded-full bg-[#EC3986] px-2 py-0.5 text-[10px] font-extrabold text-white">
                  AGORA
                </span>
              )}
              {s.status === 'horario_divergente' && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-extrabold text-amber-400">
                  <AlertTriangle className="h-3 w-3" /> Conferir hora
                </span>
              )}
              {s.status === 'anuncio_complementar' && (
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                  Anúncio extra
                </span>
              )}
              {s.status === 'dia_sem_horario' && (
                <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-400">
                  Horário a definir
                </span>
              )}
              {s.status === 'a_confirmar' && (
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                  A confirmar
                </span>
              )}
              {s.status === 'a_anunciar' && (
                <span className="rounded-full bg-slate-500/20 px-2 py-0.5 text-[10px] font-bold text-muted">
                  A anunciar
                </span>
              )}
              {hasConflict && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-extrabold text-rose-400">
                  <AlertTriangle className="h-3 w-3" /> Conflito
                </span>
              )}
            </div>

            <h3 className={`mt-1.5 text-sm font-extrabold leading-snug ${done ? 'line-through' : ''}`}>
              {s.titulo}
            </h3>

            {s.descricao && (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                {s.descricao}
              </p>
            )}

            {s.participantsList.length > 0 && (
              <p className="mt-1 line-clamp-1 text-[11px] font-semibold text-sky-400/90">
                {s.participantsList.join(' • ')}
              </p>
            )}
            {s.nota && (
              <p className="mt-1.5 line-clamp-2 text-[11px] text-amber-400/90">
                Nota: {s.nota}
              </p>
            )}
          </button>

          <div className="flex shrink-0 flex-col gap-1.5">
            <button
              type="button"
              onClick={() => onToggleSavedSession(s.id)}
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition active:scale-90 ${
                saved
                  ? 'bg-[#EC3986] text-white shadow-md shadow-[#EC3986]/30'
                  : 'surface-subtle border text-muted hover:border-[#EC3986]/60 hover:text-current'
              }`}
              aria-label={saved ? 'Remover do roteiro' : 'Salvar no roteiro'}
            >
              <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            </button>
            {saved && (
              <button
                type="button"
                onClick={() => onToggleDoneSession(s.id)}
                className={`flex h-8 w-9 items-center justify-center rounded-xl transition ${
                  done
                    ? 'bg-emerald-400 text-slate-950'
                    : 'surface-subtle border text-muted hover:border-emerald-400/60'
                }`}
                aria-label="Marcar como já assistido"
                title="Marcar Já fui"
              >
                <CheckCircle2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3.5 pt-4 pb-8 sm:px-5">
      {/* Header summary */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-xl font-bold sm:text-2xl">
            Agenda • {dayMeta.fullLabel}
          </h1>
          <p className="text-xs text-muted">
            Pavilhão {dayMeta.open}–{dayMeta.close} (Epic Pass {dayMeta.epicOpen}) • {filtered.length} de {daySessions.length} sessões
          </p>
        </div>

        {/* View mode toggle */}
        <div className="surface-subtle flex items-center rounded-xl border p-0.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode('timeline')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
              viewMode === 'timeline' ? 'bg-sky-400 text-slate-950' : 'text-muted'
            }`}
          >
            <LayoutList className="h-3.5 w-3.5" /> Horários
          </button>
          <button
            type="button"
            onClick={() => setViewMode('stage')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
              viewMode === 'stage' ? 'bg-[#EC3986] text-white' : 'text-muted'
            }`}
          >
            <Layers className="h-3.5 w-3.5" /> Por Palco
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="no-scrollbar -mx-3.5 flex gap-2 overflow-x-auto px-3.5 sm:mx-0 sm:px-0">
        {CATEGORY_TABS.map((t) => {
          const active = category === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setCategory(t.id);
                setStageFilter('all');
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                active
                  ? 'bg-[#EC3986] text-white shadow-md shadow-[#EC3986]/25'
                  : 'surface-card border text-muted hover:text-current'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Search + Stage selector + Quick toggles */}
      <div className="surface-card space-y-2.5 rounded-2xl border p-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="surface-subtle flex flex-1 items-center gap-2 rounded-xl border px-3 py-2">
            <Search className="h-4 w-4 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar painel, convidado, jogo ou estande..."
              className="w-full bg-transparent text-xs font-medium outline-none placeholder:text-slate-500 sm:text-sm"
            />
            {search && (
              <button type="button" onClick={() => setSearch('')} aria-label="Limpar">
                <X className="h-4 w-4 text-muted" />
              </button>
            )}
          </div>

          <div className="surface-subtle flex items-center gap-2 rounded-xl border px-3 py-2 sm:w-64">
            <Filter className="h-4 w-4 shrink-0 text-muted" />
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="w-full bg-transparent text-xs font-bold outline-none"
              aria-label="Filtrar por palco ou local"
            >
              <option value="all" className="surface-option">
                Todos os locais ({availableLocations.length})
              </option>
              {availableLocations.map((loc) => (
                <option key={loc} value={loc} className="surface-option">
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlySaved((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
              onlySaved
                ? 'bg-[#EC3986] text-white'
                : 'surface-subtle border text-muted hover:text-current'
            }`}
          >
            <Bookmark className={`h-3 w-3 ${onlySaved ? 'fill-current' : ''}`} />
            Só no Meu Roteiro
          </button>

          <button
            type="button"
            onClick={() => setOnlyWorth((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
              onlyWorth
                ? 'bg-amber-400 text-slate-950'
                : 'surface-subtle border border-amber-400/35 text-amber-400 hover:bg-amber-500/10'
            }`}
          >
            <Flame className="h-3 w-3 fill-current" />
            Vale a visita
          </button>

          <button
            type="button"
            onClick={() => setHideTba((v) => !v)}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              hideTba
                ? 'bg-sky-400 text-slate-950'
                : 'surface-subtle border text-muted hover:text-current'
            }`}
          >
            Ocultar “Em Breve”
          </button>

          {(category !== 'all' || stageFilter !== 'all' || search || onlySaved || onlyWorth || hideTba) && (
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setStageFilter('all');
                setSearch('');
                setOnlySaved(false);
                setOnlyWorth(false);
                setHideTba(false);
              }}
              className="ml-auto text-xs font-bold text-[#EC3986] hover:underline"
            >
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      {/* Results list */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-3xl border py-12 text-center">
          <Clock className="mx-auto h-8 w-8 text-muted opacity-50" />
          <p className="mt-2 text-sm font-bold">Nenhuma sessão encontrada com esses filtros</p>
          <p className="mt-1 text-xs text-muted">Experimente limpar a busca ou trocar de dia lá no topo.</p>
        </div>
      ) : viewMode === 'timeline' ? (
        <div className="space-y-5">
          {groupedByTime.map((bucket) => (
            <section key={bucket.label} className="space-y-2.5">
              <div
                className="sticky z-20 -mx-1 flex items-center gap-2 px-1 py-1"
                style={{ top: 'var(--app-header-h, 58px)' }}
              >
                <span className="surface-header font-mono-code rounded-full border border-sky-400/35 px-3 py-1 text-xs font-extrabold text-sky-400 shadow-sm backdrop-blur">
                  {bucket.label}
                </span>
                <div className="h-px flex-1 bg-slate-500/20" />
                <span className="text-[11px] font-semibold text-muted">{bucket.items.length}</span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {bucket.items.map(renderCard)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {groupedByStage.map(([stage, items]) => {
            const st = getStageStyle(stage);
            return (
              <section key={stage} className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display flex items-center gap-2 text-base font-bold">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: st.color }} />
                    {stage}
                  </h2>
                  <span className="text-xs font-bold text-muted">{items.length} sessões</span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {items.map(renderCard)}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Undated announced panel notice */}
      {UNDATED_ATTRACTIONS.length > 0 && (
        <div className="surface-card rounded-2xl border border-dashed border-slate-500/30 p-4 text-xs">
          <div className="font-extrabold tracking-wide text-muted uppercase">
            Anunciado ainda sem data definida
          </div>
          {UNDATED_ATTRACTIONS.map((item) => (
            <div key={item.id} className="mt-1.5">
              <strong>{item.titulo}</strong> • {item.local} — <span className="text-muted">{item.nota}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
