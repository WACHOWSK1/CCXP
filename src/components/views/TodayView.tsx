import { useMemo } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Calendar,
  ChevronRight,
  Clock,
  Download,
  Flame,
  Map,
  MapPin,
  PlayCircle,
  Radio,
  Search,
  Sparkles,
  Ticket,
  WifiOff
} from 'lucide-react';
import {
  ALL_ARTISTS,
  ALL_SESSIONS,
  EVENT_DAYS,
  formatMinutes,
  formatTimeRange,
  getHighlightsForDay,
  getStageStyle,
  METADADOS,
  SCHEDULE_ALERTS,
  SESSIONS_BY_ID
} from '../../data/ccxpData';
import { POST_SPOILER_PRIORITIES, WORTH_VISITING_SESSIONS } from '../../data/worthVisiting';
import type { LiveClock, PlannerState } from '../../store/usePlanner';
import type { EventDayId, ExploreSubTab, ItinerarySubTab, MainTab } from '../../types/ccxp';
import type { DetailSelection } from '../shared/DetailSheet';
import type { ActivationFilterValue } from './ExploreView';

interface TodayViewProps {
  selectedDay: EventDayId;
  onSelectDay: (day: EventDayId) => void;
  clock: LiveClock;
  onToggleSim: (enabled: boolean) => void;
  onSetSimDay: (day: EventDayId) => void;
  onSetSimMinutes: (minutes: number) => void;
  planner: PlannerState;
  onToggleSavedSession: (id: string) => void;
  onOpenSearch: () => void;
  onSelectDetail: (sel: DetailSelection) => void;
  onNavigate: (
    tab: MainTab,
    exploreSub?: ExploreSubTab,
    activationFilter?: ActivationFilterValue,
    itinerarySub?: ItinerarySubTab
  ) => void;
  isInstalled: boolean;
  onTriggerInstall: () => void;
}

const SIM_PRESETS: { label: string; day: EventDayId; mins: number }[] = [
  { label: 'Qui 14:40', day: '2026-12-03', mins: 14 * 60 + 40 },
  { label: 'Qui 16:30', day: '2026-12-03', mins: 16 * 60 + 30 },
  { label: 'Sex 13:15', day: '2026-12-04', mins: 13 * 60 + 15 },
  { label: 'Sex 18:10', day: '2026-12-04', mins: 18 * 60 + 10 },
  { label: 'Sáb 15:50', day: '2026-12-05', mins: 15 * 60 + 50 },
  { label: 'Sáb 18:50', day: '2026-12-05', mins: 18 * 60 + 50 }
];

export function TodayView({
  selectedDay,
  onSelectDay,
  clock,
  onToggleSim,
  onSetSimDay,
  onSetSimMinutes,
  planner,
  onToggleSavedSession,
  onOpenSearch,
  onSelectDetail,
  onNavigate,
  isInstalled,
  onTriggerInstall
}: TodayViewProps) {
  const dayMeta = EVENT_DAYS[selectedDay];
  const highlights = useMemo(() => getHighlightsForDay(selectedDay), [selectedDay]);

  const activeDayForRadar = clock.nowDay;
  const { liveNow, comingSoon } = useMemo(() => {
    if (!activeDayForRadar) return { liveNow: [], comingSoon: [] };
    const daySessions = ALL_SESSIONS.filter(
      (s) => s.data === activeDayForRadar && s.startMinutes !== null && s.status !== 'a_anunciar'
    );
    const live = daySessions.filter(
      (s) => s.startMinutes! <= clock.nowMinutes && (s.endMinutes ?? s.startMinutes! + 45) > clock.nowMinutes
    );
    const soon = daySessions.filter(
      (s) => s.startMinutes! > clock.nowMinutes && s.startMinutes! <= clock.nowMinutes + 60
    );
    return { liveNow: live.slice(0, 8), comingSoon: soon.slice(0, 8) };
  }, [activeDayForRadar, clock.nowMinutes]);

  const nextSavedSession = useMemo(() => {
    const daySaved = planner.savedSessions
      .map((id) => SESSIONS_BY_ID[id])
      .filter((s) => s && s.data === selectedDay && !planner.doneSessions.includes(s.id))
      .sort((a, b) => (a.startMinutes ?? 9999) - (b.startMinutes ?? 9999));

    if (clock.nowDay === selectedDay) {
      return (
        daySaved.find((s) => (s.endMinutes ?? (s.startMinutes ?? 9999) + 45) > clock.nowMinutes) ??
        daySaved[0] ??
        null
      );
    }
    return daySaved[0] ?? null;
  }, [planner.savedSessions, planner.doneSessions, selectedDay, clock.nowDay, clock.nowMinutes]);

  const totalSavedForDay = planner.savedSessions.filter(
    (id) => SESSIONS_BY_ID[id]?.data === selectedDay
  ).length;

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-3.5 pt-4 pb-8 sm:px-5">
      {/* Hero Command Card */}
      <section className="bg-ccxp-grid surface-card relative overflow-hidden rounded-3xl border p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-400 ring-1 ring-emerald-400/30">
                <WifiOff className="h-3 w-3" /> Pronto para uso offline
              </span>
              {clock.nowDay ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EC3986]/20 px-2.5 py-0.5 text-[11px] font-extrabold text-[#EC3986] ring-1 ring-[#EC3986]/40">
                  <Radio className="h-3 w-3 animate-pulse" />
                  {clock.isSimulated ? `Simulação • ${EVENT_DAYS[clock.nowDay].shortLabel} ${formatMinutes(clock.nowMinutes)}` : 'AO VIVO NA CCXP26'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-400/15 px-2.5 py-0.5 text-[11px] font-extrabold text-sky-400 ring-1 ring-sky-400/30">
                  <Clock className="h-3 w-3" />
                  {clock.daysUntilEvent > 0
                    ? `Faltam ${clock.daysUntilEvent} dias para a CCXP26`
                    : 'CCXP 2026 • 03, 04 e 05 de Dezembro'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-block rounded-2xl bg-[#07080F] px-3 py-2 ring-1 ring-white/10">
                <img
                  src="/assets/ccxp26-logo.png"
                  alt="CCXP26 — De 3 a 6 de Dezembro"
                  className="h-10 w-auto sm:h-12"
                />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold leading-tight sm:text-2xl">
                  Guia Prático de Bolso
                </h1>
                <p className="text-xs text-muted sm:text-sm">
                  São Paulo Expo • {dayMeta.fullLabel}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-sky-400" />
                Pavilhão: <strong>{dayMeta.open} às {dayMeta.close}</strong>
              </span>
              <span className="flex items-center gap-1.5 text-muted">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Epic Pass: <strong className="text-current">a partir das {dayMeta.epicOpen}</strong>
              </span>
            </div>
          </div>

          {/* Mini metrics / Live simulation toggle */}
          <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
            <button
              type="button"
              onClick={() => {
                const next = !clock.isSimulated;
                if (next) onSetSimDay(selectedDay);
                onToggleSim(next);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                clock.isSimulated
                  ? 'bg-[#EC3986] text-white shadow-md shadow-[#EC3986]/30'
                  : 'surface-subtle border text-muted hover:border-sky-400/50 hover:text-current'
              }`}
            >
              <PlayCircle className="h-4 w-4" />
              {clock.isSimulated ? 'Sair do Modo Simulação' : 'Testar Radar Ao Vivo'}
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={onTriggerInstall}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EC3986]/40 bg-[#EC3986]/10 px-3 py-2 text-xs font-extrabold text-[#EC3986] transition hover:bg-[#EC3986]/20"
              >
                <Download className="h-3.5 w-3.5" /> Instalar na tela inicial
              </button>
            )}
          </div>
        </div>

        {/* Live Simulator Controls when active */}
        {clock.isSimulated && (
          <div className="mt-4 rounded-2xl border border-[#EC3986]/35 bg-[#07080F]/75 p-3.5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#EC3986]">
                Modo Simulação (prévia durante o evento):
              </span>
              <span className="font-mono-code rounded-md bg-white/10 px-2 py-0.5 font-bold">
                {EVENT_DAYS[clock.simDay].shortLabel} • {formatMinutes(clock.simMinutes)}
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {SIM_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    onSetSimDay(p.day);
                    onSelectDay(p.day);
                    onSetSimMinutes(p.mins);
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    clock.simDay === p.day && clock.simMinutes === p.mins
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="font-mono-code text-[11px] text-slate-400">10:00</span>
              <input
                type="range"
                min={10 * 60}
                max={21 * 60 + 30}
                step={5}
                value={clock.simMinutes}
                onChange={(e) => onSetSimMinutes(Number(e.target.value))}
                className="h-1.5 flex-1 accent-[#EC3986]"
                aria-label="Ajustar horário simulado"
              />
              <span className="font-mono-code text-[11px] text-slate-400">21:30</span>
            </div>
          </div>
        )}

        {/* Prominent Global Search Bar */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="surface-subtle mt-4 flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition hover:border-[#EC3986]/60"
        >
          <Search className="h-5 w-5 shrink-0 text-[#EC3986]" />
          <span className="flex-1 truncate text-sm font-medium text-muted">
            Buscar palco, artista, obra (ex: Spawn), mesa ou loja...
          </span>
          <span className="hidden rounded-lg bg-slate-500/15 px-2 py-0.5 text-[11px] font-bold text-muted sm:inline">
            {METADADOS.contagens.artistas_com_mesa +
              METADADOS.contagens.experiencias +
              ALL_SESSIONS.length}+ itens
          </span>
        </button>
      </section>

      {/* LIVE RADAR (when during event or simulated) */}
      {clock.nowDay && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display flex items-center gap-2 text-base font-bold uppercase">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#EC3986]" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#EC3986]" />
              </span>
              Acontecendo Agora ({formatMinutes(clock.nowMinutes)})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('agenda')}
              className="light-sky-text text-xs font-bold text-sky-400 hover:underline"
            >
              Ver grade completa →
            </button>
          </div>

          {liveNow.length === 0 ? (
            <div className="surface-card rounded-2xl border p-4 text-xs text-muted">
              Nenhuma sessão de palco em andamento exatamente às {formatMinutes(clock.nowMinutes)}. Aproveite para explorar o Artists’ Valley e as ativações!
            </div>
          ) : (
            <div className="no-scrollbar -mx-3.5 flex gap-3 overflow-x-auto px-3.5 pb-1 sm:mx-0 sm:px-0">
              {liveNow.map((s) => {
                const st = getStageStyle(s.local);
                const saved = planner.savedSessions.includes(s.id);
                const remaining = Math.max(0, (s.endMinutes ?? clock.nowMinutes) - clock.nowMinutes);
                return (
                  <div
                    key={s.id}
                    className={`surface-card flex w-72 shrink-0 flex-col justify-between rounded-2xl border border-l-4 p-3.5 ${st.borderClass}`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDetail({ type: 'session', id: s.id })}
                      className="text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${st.badgeClass}`}>
                          {st.shortName}
                        </span>
                        <span className="font-mono-code text-[11px] font-bold text-emerald-400">
                          resta {remaining}min
                        </span>
                      </div>
                      <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-snug">{s.titulo}</h3>
                      {s.descricao ? (
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">
                          {s.descricao}
                        </p>
                      ) : s.participantsList.length > 0 ? (
                        <p className="mt-1 truncate text-xs text-muted">
                          {s.participantsList.slice(0, 3).join(', ')}
                        </p>
                      ) : null}
                    </button>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-500/15 pt-2.5">
                      <span className="font-mono-code text-xs text-muted">
                        {formatTimeRange(s.inicio, s.fim)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleSavedSession(s.id)}
                        className={`rounded-lg p-1.5 transition ${
                          saved ? 'bg-[#EC3986] text-white' : 'surface-subtle text-muted'
                        }`}
                        aria-label="Salvar no roteiro"
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {comingSoon.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="text-xs font-extrabold tracking-wider text-muted uppercase">
                Começa nos próximos 60 min
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {comingSoon.slice(0, 4).map((s) => {
                  const st = getStageStyle(s.local);
                  const startsIn = Math.max(1, (s.startMinutes ?? 0) - clock.nowMinutes);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectDetail({ type: 'session', id: s.id })}
                      className="surface-card flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition hover:border-sky-400/50"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold">{s.titulo}</div>
                        <div className="mt-0.5 text-[11px] text-muted">
                          {st.shortName} • <span className="font-mono-code">{s.inicio}</span>
                        </div>
                      </div>
                      <span className="font-mono-code shrink-0 rounded-full bg-sky-400/15 px-2.5 py-1 text-[11px] font-extrabold text-sky-400">
                        em {startsIn}m
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Next Up in My Itinerary Card */}
      <section className="surface-card rounded-3xl border p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-[#EC3986]" />
            <h2 className="font-display text-sm font-bold tracking-wide uppercase">
              Seu Roteiro • {dayMeta.shortLabel}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('roteiro')}
            className="flex items-center gap-0.5 text-xs font-bold text-[#EC3986] hover:underline"
          >
            Abrir roteiro <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {nextSavedSession ? (
          <button
            type="button"
            onClick={() => onSelectDetail({ type: 'session', id: nextSavedSession.id })}
            className="surface-subtle mt-3 flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition hover:border-[#EC3986]/50"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono-code font-extrabold text-sky-400">
                  {formatTimeRange(nextSavedSession.inicio, nextSavedSession.fim)}
                </span>
                <span className="text-muted">•</span>
                <span className="truncate font-bold text-muted">
                  {getStageStyle(nextSavedSession.local).shortName}
                </span>
              </div>
              <div className="mt-1 truncate text-sm font-extrabold">{nextSavedSession.titulo}</div>
              <div className="mt-1 text-[11px] text-muted">
                {totalSavedForDay} atividade(s) salva(s) para {dayMeta.name} • {planner.savedArtists.length} mesa(s) no Valley
              </div>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
          </button>
        ) : (
          <div className="mt-3 flex flex-col justify-between gap-3 rounded-2xl border border-dashed border-slate-500/30 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-bold">Ainda sem itens no seu roteiro de {dayMeta.name}</p>
              <p className="mt-0.5 text-xs text-muted">
                Toque no ícone de marcador em qualquer painel/artista ou aplique um dos roteiros prontos!
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roteiro', undefined, undefined, 'modelos')}
              className="shrink-0 rounded-xl bg-[#EC3986] px-4 py-2.5 text-xs font-extrabold text-white shadow-md shadow-[#EC3986]/25 transition hover:brightness-110"
            >
              Ver Roteiros Prontos
            </button>
          </div>
        )}
      </section>

      {/* 4 Quick Action Shortcuts */}
      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('valley')}
          className="surface-card group flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition hover:border-sky-400/50"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#152E96] text-sky-300 shadow-inner">
            <Map className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold">Mapa do Valley</div>
            <div className="text-[11px] text-muted">{ALL_ARTISTS.length} artistas • A até N</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('explorar', 'ativacoes', 'reserva')}
          className="surface-card group flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition hover:border-amber-400/50"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold">Reservas & Senhas</div>
            <div className="text-[11px] text-muted">HBO, Fanta, Warner…</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('explorar', 'guia')}
          className="surface-card group flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition hover:border-[#EC3986]/50"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EC3986]/15 text-[#EC3986]">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold">Mapa & Regras</div>
            <div className="text-[11px] text-muted">Planta oficial 2026 & guia</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('agenda')}
          className="surface-card group flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition hover:border-emerald-400/50"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold">Grade Completa</div>
            <div className="text-[11px] text-muted">{ALL_SESSIONS.length} sessões nos 3 dias</div>
          </div>
        </button>
      </section>

      {/* Post-Spoiler Night Curated Priorities Strip */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display flex items-center gap-1.5 text-base font-bold uppercase">
            <Flame className="light-amber-text h-4 w-4 fill-amber-400/30 text-amber-400" />
            Vale a Fila • Pós-Dia 1 (04 e 05/12)
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('explorar', 'ativacoes', 'worth')}
            className="light-amber-text shrink-0 text-xs font-bold text-amber-400 hover:underline"
          >
            Ver destaques →
          </button>
        </div>
        <div className="no-scrollbar -mx-3.5 flex gap-2.5 overflow-x-auto px-3.5 pb-1 sm:mx-0 sm:px-0">
          {POST_SPOILER_PRIORITIES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectDetail(item.target)}
              className="surface-card flex w-64 shrink-0 flex-col justify-between rounded-2xl border border-amber-400/30 p-3.5 text-left transition hover:border-amber-400/70"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-400">
                    <Flame className="h-2.5 w-2.5 fill-current" /> {item.badge}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-extrabold leading-snug">{item.title}</h3>
                <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-muted">{item.tip}</p>
              </div>
              <span className="mt-2.5 text-[11px] font-bold text-amber-400">Abrir detalhes →</span>
            </button>
          ))}
        </div>
      </section>

      {/* Curated Day Highlights */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold uppercase">
            Destaques de {dayMeta.name} ({dayMeta.dateLabel})
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('agenda')}
            className="light-sky-text text-xs font-bold text-sky-400 hover:underline"
          >
            Ver todos →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((s) => {
            const st = getStageStyle(s.local);
            const saved = planner.savedSessions.includes(s.id);
            const worth = WORTH_VISITING_SESSIONS[s.id];
            return (
              <div
                key={s.id}
                className={`surface-card flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-l-4 p-4 transition hover:border-slate-400/40 ${st.borderClass}`}
              >
                <button
                  type="button"
                  onClick={() => onSelectDetail({ type: 'session', id: s.id })}
                  className="text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${st.badgeClass}`}>
                      {st.shortName}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {worth && (
                        <Flame className="h-3.5 w-3.5 fill-amber-400/30 text-amber-400" aria-label="Vale a visita" />
                      )}
                      <span className="font-mono-code text-xs font-bold text-sky-400">
                        {formatTimeRange(s.inicio, s.fim)}
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-2 line-clamp-2 text-sm font-extrabold leading-snug">{s.titulo}</h3>
                  {s.descricao && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {s.descricao}
                    </p>
                  )}
                  {s.participantsList.length > 0 && (
                    <p className="mt-1.5 line-clamp-1 text-[11px] font-semibold text-sky-400/90">
                      {s.participantsList.join(', ')}
                    </p>
                  )}
                </button>
                <div className="mt-3 flex items-center justify-between border-t border-slate-500/15 pt-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectDetail({ type: 'session', id: s.id })}
                    className="text-xs font-bold text-muted hover:text-current"
                  >
                    Ver detalhes
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSavedSession(s.id)}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                      saved
                        ? 'bg-[#EC3986] text-white'
                        : 'surface-subtle border text-muted hover:border-[#EC3986]/50 hover:text-current'
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                    {saved ? 'Salvo' : 'Salvar'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Important Official Alerts Strip */}
      <section className="surface-card rounded-3xl border p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-display flex items-center gap-2 text-sm font-bold text-amber-400 uppercase">
            <AlertTriangle className="h-4 w-4" /> Avisos Importantes da Grade ({SCHEDULE_ALERTS.length})
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('explorar', 'guia')}
            className="text-xs font-bold text-muted hover:text-current"
          >
            Ver guia completo →
          </button>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {SCHEDULE_ALERTS.map((alert) => (
            <div
              key={alert.id}
              className="surface-subtle rounded-2xl border border-amber-400/20 p-3 text-xs leading-relaxed"
            >
              <div className="font-extrabold">{alert.title}</div>
              <div className="mt-0.5 text-[11px] font-semibold text-amber-400">{alert.day}</div>
              <p className="mt-1.5 text-muted">{alert.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
