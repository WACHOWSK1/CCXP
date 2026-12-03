import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Flame,
  MapPin,
  Palette,
  Sparkles,
  Trash2,
  Upload,
  Wand2
} from 'lucide-react';
import {
  ACTIVATIONS_BY_ID,
  ARTISTS_BY_ID,
  EVENT_DAY_LIST,
  EVENT_DAYS,
  formatTimeRange,
  getStageStyle,
  ORGANIZATIONS_BY_ID,
  resolveStarterRoute,
  SESSIONS_BY_ID,
  STARTER_ROUTES
} from '../../data/ccxpData';
import { getMapPinForActivation, getMapPinsForOrg } from '../../data/map26';
import {
  WORTH_VISITING_ACTIVATIONS,
  WORTH_VISITING_ARTISTS,
  WORTH_VISITING_SESSIONS
} from '../../data/worthVisiting';
import type { PlannerState } from '../../store/usePlanner';
import type { EventDayId, ItinerarySubTab } from '../../types/ccxp';
import type { DetailSelection } from '../shared/DetailSheet';

interface ItineraryViewProps {
  section: ItinerarySubTab;
  onChangeSection: (section: ItinerarySubTab, replace?: boolean) => void;
  selectedDay: EventDayId;
  onSelectDay: (day: EventDayId) => void;
  planner: PlannerState;
  onToggleSavedSession: (id: string) => void;
  onToggleDoneSession: (id: string) => void;
  onToggleSavedArtist: (id: string) => void;
  onToggleVisitedArtist: (id: string) => void;
  onToggleSavedActivation: (id: string) => void;
  onToggleDoneActivation: (id: string) => void;
  onToggleSavedOrg: (id: string) => void;
  onSetNotes: (v: string) => void;
  onSetMeetingPoint: (v: string) => void;
  onMergeBatch: (batch: { sessionIds?: string[]; artistIds?: string[]; activationIds?: string[] }) => void;
  onImportState: (raw: string) => boolean;
  onClearPlan: () => void;
  onSelectDetail: (sel: DetailSelection) => void;
  onJumpToValleyTable: (mesa: string) => void;
  onToast: (msg: string) => void;
}

export function ItineraryView({
  section,
  onChangeSection,
  selectedDay,
  onSelectDay,
  planner,
  onToggleSavedSession,
  onToggleDoneSession,
  onToggleSavedArtist,
  onToggleVisitedArtist,
  onToggleSavedActivation,
  onToggleDoneActivation,
  onToggleSavedOrg,
  onSetNotes,
  onSetMeetingPoint,
  onMergeBatch,
  onImportState,
  onClearPlan,
  onSelectDetail,
  onJumpToValleyTable,
  onToast
}: ItineraryViewProps) {
  const [copied, setCopied] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const dayMeta = EVENT_DAYS[selectedDay];

  const countByDay = useMemo(() => {
    const counts: Record<EventDayId, number> = {
      '2026-12-03': 0,
      '2026-12-04': 0,
      '2026-12-05': 0
    };
    for (const id of planner.savedSessions) {
      const s = SESSIONS_BY_ID[id];
      if (s) counts[s.data] += 1;
    }
    return counts;
  }, [planner.savedSessions]);

  const daySessions = useMemo(
    () =>
      planner.savedSessions
        .map((id) => SESSIONS_BY_ID[id])
        .filter((s) => s && s.data === selectedDay)
        .sort((a, b) => (a.startMinutes ?? 9999) - (b.startMinutes ?? 9999)),
    [planner.savedSessions, selectedDay]
  );

  // Detect overlapping saved sessions on selectedDay
  const conflictSet = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i < daySessions.length; i++) {
      for (let j = i + 1; j < daySessions.length; j++) {
        const a = daySessions[i];
        const b = daySessions[j];
        if (
          a.startMinutes !== null &&
          a.endMinutes !== null &&
          b.startMinutes !== null &&
          b.endMinutes !== null &&
          a.startMinutes < b.endMinutes &&
          b.startMinutes < a.endMinutes
        ) {
          set.add(a.id);
          set.add(b.id);
        }
      }
    }
    return set;
  }, [daySessions]);

  // Saved artists sorted efficiently by Valley aisle A -> N
  const sortedArtists = useMemo(
    () =>
      planner.savedArtists
        .map((id) => ARTISTS_BY_ID[id])
        .filter(Boolean)
        .sort((a, b) => {
          if (a.fileira !== b.fileira) return a.fileira.localeCompare(b.fileira);
          return a.slotStart - b.slotStart;
        }),
    [planner.savedArtists]
  );

  const savedActivations = useMemo(
    () =>
      planner.savedActivations
        .map((id) => ACTIVATIONS_BY_ID[id])
        .filter(Boolean)
        .sort((a, b) => {
          const prio = (c: string) => (c === 'reserva' ? 0 : c === 'senhas' ? 1 : 2);
          return prio(a.accessCategory) - prio(b.accessCategory);
        }),
    [planner.savedActivations]
  );

  const savedOrgs = useMemo(
    () => planner.savedOrgs.map((id) => ORGANIZATIONS_BY_ID[id]).filter(Boolean),
    [planner.savedOrgs]
  );

  const totalSaved =
    planner.savedSessions.length +
    planner.savedArtists.length +
    planner.savedActivations.length +
    planner.savedOrgs.length;

  const copyWhatsAppSummary = async () => {
    const lines: string[] = ['🎟️ *MEU ROTEIRO CCXP26*'];
    if (planner.meetingPoint.trim()) {
      lines.push(`📍 Ponto de encontro: ${planner.meetingPoint.trim()}`);
    }
    for (const dayId of ['2026-12-03', '2026-12-04', '2026-12-05'] as EventDayId[]) {
      const list = planner.savedSessions
        .map((id) => SESSIONS_BY_ID[id])
        .filter((s) => s && s.data === dayId)
        .sort((a, b) => (a.startMinutes ?? 9999) - (b.startMinutes ?? 9999));
      if (list.length > 0) {
        lines.push(`\n📅 *${EVENT_DAYS[dayId].fullLabel}*`);
        for (const s of list) {
          lines.push(`• ${formatTimeRange(s.inicio, s.fim)} — ${s.titulo} (${getStageStyle(s.local).shortName})`);
        }
      }
    }
    if (sortedArtists.length > 0) {
      lines.push(`\n🎨 *Artists’ Valley (${sortedArtists.length} mesas — ordem A→N)*`);
      for (const a of sortedArtists) {
        lines.push(`• [${a.mesa}] ${a.nome}`);
      }
    }
    if (savedActivations.length > 0) {
      lines.push(`\n✨ *Ativações (${savedActivations.length})*`);
      for (const act of savedActivations) {
        const pin = getMapPinForActivation(act.marca_id, act.titulo);
        lines.push(
          `• ${act.marca}${pin ? ` [Mapa Nº ${pin.id}]` : ''}: ${act.titulo}${act.acesso ? ` (${act.acesso})` : ''}`
        );
      }
    }
    if (savedOrgs.length > 0) {
      lines.push(
        `\n🛍️ *Lojas*: ${savedOrgs
          .map((o) => {
            const p = getMapPinsForOrg(o.id)[0];
            return p ? `${o.nome} [Pin ${p.id}]` : o.nome;
          })
          .join(', ')}`
      );
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      onToast('Roteiro copiado! Cole no WhatsApp para compartilhar.');
      setTimeout(() => setCopied(false), 2400);
    } catch {
      onToast('Não foi possível copiar automaticamente.');
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(planner, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meu-roteiro-ccxp26.json';
    a.click();
    URL.revokeObjectURL(url);
    onToast('Backup do roteiro salvo (.json)!');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportState(String(reader.result || ''));
      onToast(ok ? 'Roteiro importado com sucesso!' : 'Arquivo inválido.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3.5 pt-4 pb-8 sm:px-5">
      {/* Header + Stats */}
      <div className="surface-card rounded-3xl border p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-bold sm:text-2xl">Meu Roteiro CCXP26</h1>
            <p className="text-xs text-muted">
              Salvo automaticamente no seu aparelho • Funciona 100% offline durante a feira
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={copyWhatsAppSummary}
              disabled={totalSaved === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copiado!' : 'Copiar p/ WhatsApp'}
            </button>
          </div>
        </div>

        {/* 4 compact counters */}
        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          <div className="surface-subtle rounded-2xl border py-2.5">
            <div className="font-mono-code text-lg font-extrabold text-sky-400">
              {planner.savedSessions.length}
            </div>
            <div className="text-[10px] font-bold text-muted uppercase">Agenda</div>
          </div>
          <div className="surface-subtle rounded-2xl border py-2.5">
            <div className="font-mono-code text-lg font-extrabold text-amber-400">
              {planner.savedArtists.length}
            </div>
            <div className="text-[10px] font-bold text-muted uppercase">Valley</div>
          </div>
          <div className="surface-subtle rounded-2xl border py-2.5">
            <div className="font-mono-code text-lg font-extrabold text-[#EC3986]">
              {planner.savedActivations.length}
            </div>
            <div className="text-[10px] font-bold text-muted uppercase">Ativações</div>
          </div>
          <div className="surface-subtle rounded-2xl border py-2.5">
            <div className="font-mono-code text-lg font-extrabold text-emerald-400">
              {planner.gincanaStamps.length}/6
            </div>
            <div className="text-[10px] font-bold text-muted uppercase">Carimbos</div>
          </div>
        </div>

        {/* Section switcher */}
        <div className="surface-subtle mt-4 grid grid-cols-3 gap-1 rounded-2xl border p-1 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => onChangeSection('plano')}
            className={`rounded-xl py-2 transition ${
              section === 'plano' ? 'bg-[#EC3986] text-white' : 'text-muted'
            }`}
          >
            Meu Plano ({totalSaved})
          </button>
          <button
            type="button"
            onClick={() => onChangeSection('modelos')}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 transition ${
              section === 'modelos' ? 'bg-sky-400 text-slate-950' : 'text-muted'
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" /> Roteiros Prontos
          </button>
          <button
            type="button"
            onClick={() => onChangeSection('notas')}
            className={`rounded-xl py-2 transition ${
              section === 'notas' ? 'bg-amber-400 text-slate-950' : 'text-muted'
            }`}
          >
            Notas & Backup
          </button>
        </div>
      </div>

      {/* SECTION 1: MY PLAN */}
      {section === 'plano' && (
        <div className="space-y-5">
          {totalSaved === 0 ? (
            <div className="surface-card rounded-3xl border border-dashed border-slate-500/35 px-5 py-10 text-center">
              <Bookmark className="mx-auto h-10 w-10 text-[#EC3986]" />
              <h2 className="font-display mt-3 text-lg font-bold">Seu roteiro ainda está vazio</h2>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted">
                Marque painéis na Agenda, mesas no Artists’ Valley e ativações que você quer visitar — ou comece agora em 1 clique usando um dos nossos roteiros temáticos prontos!
              </p>
              <button
                type="button"
                onClick={() => onChangeSection('modelos')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#EC3986] to-[#FF6B00] px-5 py-3 text-xs font-extrabold text-white shadow-lg"
              >
                <Wand2 className="h-4 w-4" /> Explorar Roteiros Prontos
              </button>
            </div>
          ) : (
            <>
              {/* Sessions for Selected Day */}
              <section className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-base font-bold uppercase">Agenda Salva</h2>
                    <div className="surface-subtle flex rounded-full border p-0.5 text-[11px] font-extrabold">
                      {EVENT_DAY_LIST.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => onSelectDay(d.id)}
                          className={`rounded-full px-2.5 py-0.5 transition ${
                            selectedDay === d.id
                              ? d.id === '2026-12-03'
                                ? 'bg-amber-400 text-slate-950'
                                : d.id === '2026-12-04'
                                  ? 'bg-sky-400 text-slate-950'
                                  : 'bg-[#EC3986] text-white'
                              : 'text-muted'
                          }`}
                        >
                          {d.shortLabel} ({countByDay[d.id]})
                        </button>
                      ))}
                    </div>
                  </div>
                  {conflictSet.size > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-400">
                      <AlertTriangle className="h-3.5 w-3.5" /> Conflitos de horário
                    </span>
                  )}
                </div>

                {daySessions.length === 0 ? (
                  <p className="surface-card rounded-2xl border p-4 text-xs text-muted">
                    Nenhuma sessão salva para {dayMeta.shortLabel}. Toque no outro dia acima para alternar!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {daySessions.map((s) => {
                      const st = getStageStyle(s.local);
                      const done = planner.doneSessions.includes(s.id);
                      const conflict = conflictSet.has(s.id);
                      return (
                        <div
                          key={s.id}
                          className={`surface-card flex items-start justify-between gap-3 rounded-2xl border border-l-4 p-3.5 ${st.borderClass} ${
                            done ? 'opacity-60' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectDetail({ type: 'session', id: s.id })}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              <span className="font-mono-code font-extrabold text-sky-400">
                                {formatTimeRange(s.inicio, s.fim)}
                              </span>
                              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${st.badgeClass}`}>
                                {st.shortName}
                              </span>
                              {WORTH_VISITING_SESSIONS[s.id] && (
                                <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-400">
                                  <Flame className="h-2.5 w-2.5 fill-current" /> Destaque
                                </span>
                              )}
                              {conflict && (
                                <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-extrabold text-rose-400">
                                  Sobrepõe outro item
                                </span>
                              )}
                            </div>
                            <div className={`mt-1 text-sm font-extrabold ${done ? 'line-through' : ''}`}>
                              {s.titulo}
                            </div>
                          </button>
                          <div className="flex shrink-0 gap-1.5">
                            <button
                              type="button"
                              onClick={() => onToggleDoneSession(s.id)}
                              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                                done ? 'bg-emerald-400 text-slate-950' : 'surface-subtle border text-muted'
                              }`}
                              title="Marcar Já fui"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleSavedSession(s.id)}
                              className="surface-subtle flex h-9 w-9 items-center justify-center rounded-xl border text-muted hover:text-rose-400"
                              title="Remover"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Valley Route sorted A -> N */}
              {sortedArtists.length > 0 && (
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display flex items-center gap-1.5 text-base font-bold uppercase">
                      <Palette className="h-4 w-4 text-amber-400" /> Rota Artists’ Valley ({sortedArtists.length})
                    </h2>
                    <span className="text-[11px] font-semibold text-muted">Ordenado A → N</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {sortedArtists.map((a) => {
                      const visited = planner.visitedArtists.includes(a.id);
                      return (
                        <div
                          key={a.id}
                          className={`surface-card flex min-w-0 items-center justify-between gap-2 overflow-hidden rounded-2xl border p-3 ${
                            visited ? 'border-emerald-400/35 opacity-65' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectDetail({ type: 'artist', id: a.id })}
                            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                          >
                            <span
                              className={`font-mono-code shrink-0 rounded-lg px-2 py-1 text-xs font-black ${
                                a.isGuest ? 'bg-amber-400 text-slate-950' : 'bg-sky-400/20 text-sky-400'
                              }`}
                            >
                              {a.mesa}
                            </span>
                            <span className={`truncate text-sm font-bold ${visited ? 'line-through' : ''}`}>
                              {a.nome}
                            </span>
                            {WORTH_VISITING_ARTISTS[a.id] && (
                              <Flame
                                className="h-3.5 w-3.5 shrink-0 fill-amber-400/30 text-amber-400"
                                aria-label="Destaque"
                              />
                            )}
                          </button>
                          <div className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              onClick={() => onJumpToValleyTable(a.mesa)}
                              className="surface-subtle flex h-8 w-8 items-center justify-center rounded-lg border text-sky-400"
                              title="Ver no mapa"
                            >
                              <MapPin className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleVisitedArtist(a.id)}
                              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                                visited ? 'bg-emerald-400 text-slate-950' : 'surface-subtle border text-muted'
                              }`}
                              title="Marcar visitado"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleSavedArtist(a.id)}
                              className="surface-subtle flex h-8 w-8 items-center justify-center rounded-lg border text-muted hover:text-rose-400"
                              title="Remover"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Saved Activations */}
              {savedActivations.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="font-display flex items-center gap-1.5 text-base font-bold uppercase">
                    <Sparkles className="h-4 w-4 text-[#EC3986]" /> Ativações Salvas ({savedActivations.length})
                  </h2>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {savedActivations.map((act) => {
                      const done = planner.doneActivations.includes(act.id);
                      const urgent = act.accessCategory === 'reserva' || act.accessCategory === 'senhas';
                      return (
                        <div
                          key={act.id}
                          className={`surface-card flex min-w-0 items-start justify-between gap-2 overflow-hidden rounded-2xl border p-3.5 ${
                            done ? 'opacity-60' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectDetail({ type: 'activation', id: act.id })}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-extrabold text-sky-400 uppercase">{act.marca}</span>
                              {WORTH_VISITING_ACTIVATIONS[act.id] && (
                                <Flame
                                  className="h-3 w-3 shrink-0 fill-amber-400/30 text-amber-400"
                                  aria-label="Vale a visita"
                                />
                              )}
                              {urgent && (
                                <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-extrabold text-amber-400">
                                  Fazer cedo: {act.acesso}
                                </span>
                              )}
                            </div>
                            <div className={`mt-1 text-sm font-bold ${done ? 'line-through' : ''}`}>
                              {act.titulo}
                            </div>
                            {act.local && <div className="mt-0.5 text-xs text-muted">{act.local}</div>}
                          </button>
                          <div className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              onClick={() => onToggleDoneActivation(act.id)}
                              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                                done ? 'bg-emerald-400 text-slate-950' : 'surface-subtle border text-muted'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleSavedActivation(act.id)}
                              className="surface-subtle flex h-8 w-8 items-center justify-center rounded-lg border text-muted hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Saved Stores */}
              {savedOrgs.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="font-display text-base font-bold uppercase">
                    Lojas & Estandes Salvos ({savedOrgs.length})
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {savedOrgs.map((org) => {
                      const pin = getMapPinsForOrg(org.id)[0];
                      return (
                        <div
                          key={org.id}
                          className="surface-card flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold"
                        >
                          <button type="button" onClick={() => onSelectDetail({ type: 'org', id: org.id })}>
                            {pin ? `Pin ${pin.id} • ` : ''}
                            {org.nome}
                            {org.local ? ` (${org.local})` : ''}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleSavedOrg(org.id)}
                            className="text-muted hover:text-rose-400"
                            aria-label={`Remover ${org.nome}`}
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {/* SECTION 2: ONE-TAP STARTER ROUTES */}
      {section === 'modelos' && (
        <div className="space-y-3">
          <p className="text-xs text-muted">
            Não sabe por onde começar? Escolha um perfil abaixo para adicionar automaticamente painéis, mesas do Valley e ativações ao seu roteiro (você pode ajustar ou remover depois!):
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {STARTER_ROUTES.map((route) => {
              const resolved = resolveStarterRoute(route);
              const total =
                resolved.sessionIds.length + resolved.artistIds.length + resolved.activationIds.length;
              return (
                <div
                  key={route.id}
                  className="surface-card flex flex-col justify-between rounded-3xl border p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-black text-slate-950 uppercase"
                        style={{ backgroundColor: route.color }}
                      >
                        {route.dayLabel}
                      </span>
                      <span className="font-mono-code text-xs font-bold text-muted">{total} itens</span>
                    </div>
                    <h3 className="font-display mt-2.5 text-base font-bold">{route.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{route.subtitle}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold text-muted">
                      {resolved.sessionIds.length > 0 && (
                        <span className="surface-subtle rounded-md border px-2 py-0.5">
                          {resolved.sessionIds.length} painéis
                        </span>
                      )}
                      {resolved.artistIds.length > 0 && (
                        <span className="surface-subtle rounded-md border px-2 py-0.5">
                          {resolved.artistIds.length} mesas Valley
                        </span>
                      )}
                      {resolved.activationIds.length > 0 && (
                        <span className="surface-subtle rounded-md border px-2 py-0.5">
                          {resolved.activationIds.length} ativações
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onMergeBatch(resolved);
                      if (route.targetDay) onSelectDay(route.targetDay);
                      onChangeSection('plano', true);
                      onToast(`Roteiro "${route.title}" adicionado ao seu plano!`);
                    }}
                    className="mt-4 w-full rounded-2xl bg-[#EC3986] py-2.5 text-xs font-extrabold text-white shadow transition hover:brightness-110"
                  >
                    + Adicionar ao Meu Roteiro
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3: NOTES & BACKUP */}
      {section === 'notas' && (
        <div className="space-y-4">
          <div className="surface-card space-y-3 rounded-3xl border p-5">
            <div>
              <label htmlFor="meeting-point" className="text-xs font-extrabold tracking-wider text-sky-400 uppercase">
                Ponto de Encontro / Estacionamento
              </label>
              <input
                id="meeting-point"
                type="text"
                value={planner.meetingPoint}
                onChange={(e) => onSetMeetingPoint(e.target.value)}
                placeholder="Ex: Em frente ao Castelo da Panini (Setor 5E) ou Vaga B2..."
                className="surface-subtle mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label htmlFor="quick-notes" className="text-xs font-extrabold tracking-wider text-amber-400 uppercase">
                Anotações Rápidas / Lista de Compras
              </label>
              <textarea
                id="quick-notes"
                rows={5}
                value={planner.notes}
                onChange={(e) => onSetNotes(e.target.value)}
                placeholder="Ex: Comprar edição especial da JBC, orçamento R$ 300 no Artists' Valley, horário do ônibus..."
                className="surface-subtle mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="surface-card space-y-3 rounded-3xl border p-5">
            <h3 className="font-display text-base font-bold">Backup & Transferência</h3>
            <p className="text-xs text-muted">
              Exporte seu roteiro em arquivo para enviar para amigos ou restaurar em outro celular.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={exportJson}
                className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-extrabold hover:border-sky-400"
              >
                <Download className="h-4 w-4 text-sky-400" /> Exportar JSON
              </button>
              <label className="surface-subtle inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-extrabold hover:border-emerald-400">
                <Upload className="h-4 w-4 text-emerald-400" /> Importar JSON
                <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
              </label>
              {totalSaved > 0 && (
                confirmClear ? (
                  <div className="ml-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClearPlan();
                        setConfirmClear(false);
                        onToast('Roteiro limpo.');
                      }}
                      className="rounded-xl bg-rose-500 px-3 py-2 text-xs font-extrabold text-white"
                    >
                      Confirmar limpeza
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="surface-subtle rounded-xl border px-3 py-2 text-xs font-bold text-muted"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-extrabold text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" /> Limpar tudo
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
