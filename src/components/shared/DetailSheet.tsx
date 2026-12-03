import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  MapPin,
  ShoppingBag,
  Sparkles,
  Stamp,
  Ticket,
  User,
  X
} from 'lucide-react';
import {
  ACTIVATIONS_BY_ID,
  ALL_ACTIVATIONS,
  ARTISTS_BY_ID,
  ARTISTS_BY_TABLE,
  EVENT_DAYS,
  FONTES,
  formatDaysShort,
  formatTimeRange,
  getPricingForSession,
  getStageStyle,
  GUESTS_BY_ID,
  normalizeText,
  ORGANIZATIONS_BY_ID,
  SESSIONS_BY_ACTIVATION_ID,
  SESSIONS_BY_ID
} from '../../data/ccxpData';
import {
  getMapPinForActivation,
  getMapPinForSessionVenue,
  getMapPinsForOrg,
  MAP_GROUP_META
} from '../../data/map26';
import {
  WORTH_VISITING_ACTIVATIONS,
  WORTH_VISITING_ARTISTS,
  WORTH_VISITING_ORGS,
  WORTH_VISITING_SESSIONS
} from '../../data/worthVisiting';
import type { PlannerState } from '../../store/usePlanner';
import { ArtworkPreview } from './ArtworkPreview';

export type DetailSelection =
  | { type: 'session'; id: string }
  | { type: 'artist'; id: string }
  | { type: 'table'; mesa: string }
  | { type: 'activation'; id: string }
  | { type: 'org'; id: string }
  | { type: 'guest'; id: string }
  | null;

interface DetailSheetProps {
  selection: DetailSelection;
  onClose: () => void;
  canGoBack?: boolean;
  onStepBack?: () => void;
  onSelect: (sel: DetailSelection) => void;
  onJumpToValleyTable: (mesa: string) => void;
  onJumpToVenuePin: (pinId: number) => void;
  planner: PlannerState;
  onToggleSavedSession: (id: string) => void;
  onToggleDoneSession: (id: string) => void;
  onToggleSavedArtist: (id: string) => void;
  onToggleVisitedArtist: (id: string) => void;
  onToggleSavedActivation: (id: string) => void;
  onToggleDoneActivation: (id: string) => void;
  onToggleSavedOrg: (id: string) => void;
  onToggleGincanaStamp: (tableCode: string) => void;
}

export function DetailSheet({
  selection,
  onClose,
  canGoBack = false,
  onStepBack,
  onSelect,
  onJumpToValleyTable,
  onJumpToVenuePin,
  planner,
  onToggleSavedSession,
  onToggleDoneSession,
  onToggleSavedArtist,
  onToggleVisitedArtist,
  onToggleSavedActivation,
  onToggleDoneActivation,
  onToggleSavedOrg,
  onToggleGincanaStamp
}: DetailSheetProps) {
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  const isValidSelection = Boolean(
    selection &&
      (selection.type === 'table' ||
        (selection.type === 'session' && SESSIONS_BY_ID[selection.id]) ||
        (selection.type === 'artist' && ARTISTS_BY_ID[selection.id]) ||
        (selection.type === 'activation' && ACTIVATIONS_BY_ID[selection.id]) ||
        (selection.type === 'org' && ORGANIZATIONS_BY_ID[selection.id]) ||
        (selection.type === 'guest' && GUESTS_BY_ID[selection.id]))
  );

  useEffect(() => {
    if (!isValidSelection) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isValidSelection, onClose]);

  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [selection]);

  if (!selection || !isValidSelection) return null;

  const findLinkedGuest = (pessoaIds: string[], name: string) => {
    const target = normalizeText(name).replace(/\./g, '');
    return pessoaIds
      .map((pid) => GUESTS_BY_ID[pid])
      .find((g) => g && normalizeText(g.nome).replace(/\./g, '') === target);
  };

  return (
    <div
      style={{ paddingTop: 'max(var(--safe-top, 0px), 14px)' }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="surface-card flex max-h-[86dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-slate-500/40" />
        </div>

        {canGoBack && onStepBack && (
          <div className="flex items-center justify-between gap-2 border-b border-slate-500/15 px-5 py-2">
            <button
              type="button"
              onClick={onStepBack}
              className="inline-flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-xs font-extrabold text-sky-400 transition hover:bg-sky-400/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Voltar ao item anterior
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-[11px] font-bold text-muted hover:text-current"
            >
              Fechar tudo
            </button>
          </div>
        )}

        <div
          ref={scrollBodyRef}
          style={{ paddingBottom: 'calc(1.5rem + var(--safe-bottom, 0px))' }}
          className="flex-1 overflow-y-auto px-5 pt-2 sm:pt-5"
        >
          {selection.type === 'session' && (() => {
            const s = SESSIONS_BY_ID[selection.id];
            if (!s) return null;
            const st = getStageStyle(s.local);
            const saved = planner.savedSessions.includes(s.id);
            const done = planner.doneSessions.includes(s.id);
            const pricing = getPricingForSession(s);
            const isFreePhotoSession =
              s.categoria === 'fotos_e_autografos' &&
              !pricing &&
              (s.local.includes('Creators') || normalizeText(s.titulo).includes('todd mcfarlane'));
            const linkedAct = s.ativacao_id ? ACTIVATIONS_BY_ID[s.ativacao_id] : null;
            const worthMeta = WORTH_VISITING_SESSIONS[s.id];
            const sessionPin = getMapPinForSessionVenue(s.local);
            const sessionValleyTable =
              s.mesa_sessao && ARTISTS_BY_TABLE[s.mesa_sessao] ? s.mesa_sessao : null;
            const conflicts = planner.savedSessions
              .filter((id) => id !== s.id)
              .map((id) => SESSIONS_BY_ID[id])
              .filter(
                (other) =>
                  other &&
                  other.data === s.data &&
                  other.startMinutes !== null &&
                  other.endMinutes !== null &&
                  s.startMinutes !== null &&
                  s.endMinutes !== null &&
                  s.startMinutes < other.endMinutes &&
                  other.startMinutes < s.endMinutes
              );

            return (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${st.badgeClass}`}>
                      {s.local}
                    </span>
                    <span className="surface-subtle rounded-full border px-2.5 py-0.5 text-xs font-bold">
                      {EVENT_DAYS[s.data].shortLabel}
                    </span>
                    {s.mesa_sessao && (
                      <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-400">
                        Mesa {s.mesa_sessao}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="surface-subtle rounded-full border p-1.5 text-muted hover:text-current"
                    aria-label="Fechar detalhes"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <h2 className="font-display text-xl font-bold leading-tight">{s.titulo}</h2>
                  <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-sky-400">
                    <Clock className="h-4 w-4" />
                    <span className="font-mono-code">{formatTimeRange(s.inicio, s.fim)}</span>
                    <span className="text-xs font-normal text-muted">(Horário de Brasília)</span>
                  </div>
                  {s.descricao && (
                    <p className="mt-3 text-sm leading-relaxed text-muted">{s.descricao}</p>
                  )}
                </div>

                {worthMeta && (
                  <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-500/12 via-orange-500/10 to-rose-500/10 p-3.5 text-xs leading-relaxed">
                    <div className="mb-1 flex flex-wrap items-center gap-1.5 font-extrabold text-amber-400 uppercase">
                      <Flame className="h-3.5 w-3.5 fill-amber-400/30" />
                      Vale a visita • {worthMeta.tag}
                    </div>
                    <p className="opacity-95">{worthMeta.reason}</p>
                  </div>
                )}

                {pricing && (
                  <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-extrabold text-amber-400 uppercase">
                        <Ticket className="h-4 w-4" /> Sessão Paga • Valores Oficiais
                      </span>
                      <a
                        href={pricing.reserva_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-extrabold text-amber-400 underline"
                      >
                        Mundo Ticket <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <div className="mt-2 space-y-1">
                      {Object.entries(pricing.valores_divulgados).map(([k, v]) => (
                        <div key={k} className="flex items-center justify-between">
                          <span>{k}</span>
                          <span className="font-mono-code font-extrabold text-amber-400">{v}</span>
                        </div>
                      ))}
                    </div>
                    {pricing.descricao && (
                      <p className="mt-2 border-t border-amber-400/20 pt-2 text-[11px] leading-relaxed text-muted">
                        {pricing.descricao}
                      </p>
                    )}
                  </div>
                )}

                {isFreePhotoSession && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-3.5 text-xs">
                    <div>
                      <div className="font-extrabold text-emerald-400 uppercase">
                        Gratuito com Reserva Individual
                      </div>
                      <p className="mt-0.5 text-muted">
                        Garanta a vaga gratuitamente na Mundo Ticket antes de ir para a fila.
                      </p>
                    </div>
                    <a
                      href={FONTES.ticket.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-400 px-3 py-1.5 font-extrabold text-slate-950"
                    >
                      Reservar <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}

                {(s.status !== 'confirmado' || s.nota) && (
                  <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
                    <div className="mb-1 flex items-center gap-1.5 font-extrabold text-amber-400 uppercase">
                      <AlertTriangle className="h-4 w-4" />
                      {s.status === 'horario_divergente'
                        ? 'Atenção: Horário Divergente'
                        : s.status === 'anuncio_complementar'
                          ? 'Anúncio Complementar'
                          : s.status === 'dia_sem_horario'
                            ? 'Dia Confirmado • Horário a Definir'
                            : s.status === 'a_confirmar'
                              ? 'A Confirmar'
                              : s.status === 'a_anunciar'
                                ? 'Atração a Anunciar'
                                : 'Observação'}
                    </div>
                    <p className="opacity-95">
                      {s.nota || 'Confira no aplicativo oficial da CCXP caso haja atualização de última hora.'}
                    </p>
                  </div>
                )}

                {conflicts.length > 0 && (
                  <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-300">
                    <div className="font-extrabold">Conflito no seu roteiro:</div>
                    <ul className="mt-1 space-y-1">
                      {conflicts.map((c) => (
                        <li key={c.id}>
                          • {c.titulo} ({formatTimeRange(c.inicio, c.fim)} — {getStageStyle(c.local).shortName})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {s.participantsList.length > 0 && (
                  <div>
                    <div className="mb-1.5 text-xs font-bold tracking-wider text-muted uppercase">
                      Participantes / Convidados
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {s.participantsList.map((name) => {
                        const linkedGuest = findLinkedGuest(s.pessoa_ids, name);
                        return linkedGuest ? (
                          <button
                            key={name}
                            type="button"
                            onClick={() => onSelect({ type: 'guest', id: linkedGuest.id })}
                            className="flex items-center gap-1 rounded-full bg-[#EC3986]/15 px-3 py-1 text-xs font-bold text-[#EC3986] ring-1 ring-[#EC3986]/35 hover:bg-[#EC3986]/25"
                          >
                            <User className="h-3 w-3" /> {name}
                          </button>
                        ) : (
                          <span
                            key={name}
                            className="surface-subtle rounded-full border px-3 py-1 text-xs font-semibold"
                          >
                            {name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {s.hostsList.length > 0 && (
                  <div>
                    <div className="mb-1.5 text-xs font-bold tracking-wider text-muted uppercase">
                      Apresentação
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {s.hostsList.map((name) => {
                        const linkedGuest = findLinkedGuest(s.pessoa_ids, name);
                        return linkedGuest ? (
                          <button
                            key={name}
                            type="button"
                            onClick={() => onSelect({ type: 'guest', id: linkedGuest.id })}
                            className="flex items-center gap-1 rounded-full bg-sky-400/15 px-3 py-1 text-xs font-bold text-sky-400 ring-1 ring-sky-400/35 hover:bg-sky-400/25"
                          >
                            <User className="h-3 w-3" /> {name}
                          </button>
                        ) : (
                          <span
                            key={name}
                            className="surface-subtle rounded-full border px-3 py-1 text-xs font-semibold"
                          >
                            {name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {linkedAct && (
                  <button
                    type="button"
                    onClick={() => onSelect({ type: 'activation', id: linkedAct.id })}
                    className="surface-subtle flex w-full items-center justify-between gap-2 rounded-2xl border p-3 text-left transition hover:border-sky-400/50"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-extrabold text-sky-400 uppercase">
                        Ativação Vinculada • {linkedAct.marca}
                      </div>
                      <div className="truncate text-xs font-bold">{linkedAct.titulo}</div>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-sky-400">Abrir →</span>
                  </button>
                )}

                {sessionValleyTable && (
                  <button
                    type="button"
                    onClick={() => onJumpToValleyTable(sessionValleyTable)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#152E96] py-2.5 text-xs font-extrabold text-white shadow transition hover:brightness-110"
                  >
                    <MapPin className="h-4 w-4 text-amber-300" /> Localizar Mesa {sessionValleyTable} no Mapa do Valley
                  </button>
                )}

                {sessionPin && (
                  <button
                    type="button"
                    onClick={() => onJumpToVenuePin(sessionPin.id)}
                    className="surface-subtle flex w-full items-center justify-center gap-2 rounded-2xl border border-sky-400/40 py-2.5 text-xs font-extrabold text-sky-400 transition hover:bg-sky-400/10"
                  >
                    <MapPin className="h-4 w-4" /> Ver Pin {sessionPin.id} ({sessionPin.name}) no Mapa Oficial CCXP26
                  </button>
                )}

                {s.temas.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {s.temas.map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-slate-500/15 px-2 py-0.5 text-[11px] font-semibold text-muted"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onToggleSavedSession(s.id)}
                    className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold transition active:scale-[0.98] ${
                      saved
                        ? 'bg-[#EC3986] text-white shadow-lg shadow-[#EC3986]/25'
                        : 'surface-subtle border hover:border-[#EC3986]'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                    {saved ? 'No Meu Roteiro' : 'Salvar no Roteiro'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleDoneSession(s.id)}
                    className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold transition active:scale-[0.98] ${
                      done
                        ? 'bg-emerald-500 text-slate-950'
                        : 'surface-subtle border hover:border-emerald-400'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {done ? 'Já fui!' : 'Marcar Já fui'}
                  </button>
                </div>

                {s.fonte_url && (
                  <a
                    href={s.fonte_url}
                    target="_blank"
                    rel="noreferrer"
                    className="surface-subtle flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold text-muted transition hover:text-current"
                  >
                    Ver ficha oficial da CCXP <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            );
          })()}

          {(selection.type === 'artist' || selection.type === 'table') && (() => {
            const mesa =
              selection.type === 'table'
                ? selection.mesa
                : ARTISTS_BY_ID[selection.id]?.mesa || '';
            const artistsAtTable = ARTISTS_BY_TABLE[mesa] || [];
            if (artistsAtTable.length === 0) {
              return (
                <div className="space-y-3 py-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code rounded-xl bg-slate-500/20 px-3 py-1 text-base font-extrabold">
                      Mesa {mesa}
                    </span>
                    <button
                      type="button"
                      onClick={onClose}
                      className="surface-subtle rounded-full border p-1.5 text-muted"
                      aria-label="Fechar"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-muted">
                    Esta mesa consta como <strong>RESERVADO</strong> na lista oficial do Artists’ Valley, sem expositor divulgado até 03/12/2026.
                  </p>
                </div>
              );
            }
            const first = artistsAtTable[0];
            const stamped = planner.gincanaStamps.includes(mesa);

            return (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-mono-code rounded-xl px-3 py-1 text-base font-extrabold ${
                        first.isGuest
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-sky-400 text-slate-950'
                      }`}
                    >
                      Mesa {mesa}
                    </span>
                    <span className="surface-subtle rounded-full border px-2.5 py-1 text-xs font-bold">
                      Fileira {first.fileira}
                    </span>
                    {first.isGuest && (
                      <span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-xs font-extrabold text-amber-400">
                        Artista Convidado
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="surface-subtle rounded-full border p-1.5 text-muted hover:text-current"
                    aria-label="Fechar"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {first.isGincana && (
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-3">
                    <div className="text-xs">
                      <div className="flex items-center gap-1.5 font-extrabold text-emerald-400">
                        <Stamp className="h-4 w-4" /> Gincana do Carimbo!
                      </div>
                      <p className="mt-0.5 text-muted">
                        Compra a partir de R$ 20 nesta mesa vale 1 carimbo para a ecobag.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleGincanaStamp(mesa)}
                      className={`shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                        stamped
                          ? 'bg-emerald-400 text-slate-950'
                          : 'surface-subtle border border-emerald-400/40 text-emerald-400'
                      }`}
                    >
                      {stamped ? 'Carimbado ✓' : 'Marcar carimbo'}
                    </button>
                  </div>
                )}

                <div className="space-y-3">
                  {artistsAtTable.map((artist) => {
                    const saved = planner.savedArtists.includes(artist.id);
                    const visited = planner.visitedArtists.includes(artist.id);
                    const linkedGuest = artist.guestId ? GUESTS_BY_ID[artist.guestId] : null;
                    const artistWorth = WORTH_VISITING_ARTISTS[artist.id];
                    return (
                      <div key={artist.id} className="surface-subtle space-y-3 rounded-2xl border p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-lg font-bold leading-snug">{artist.nome}</h3>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                              {artist.status === 'datas_confirmadas' && artist.datas_confirmadas.length === 1 && artist.datas_confirmadas[0] === '2026-12-03' && (
                                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-bold text-amber-400">
                                  Somente Qui 03/12
                                </span>
                              )}
                              {artist.status === 'datas_confirmadas' && !(artist.datas_confirmadas.length === 1 && artist.datas_confirmadas[0] === '2026-12-03') && (
                                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-400">
                                  Confirmado {formatDaysShort(artist.datas_confirmadas)}
                                </span>
                              )}
                              {artist.status === 'datas_pendentes' && (
                                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-bold text-amber-400">
                                  Dia pendente de confirmação
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {artist.descricao && (
                          <p className="text-xs leading-relaxed text-muted sm:text-sm">{artist.descricao}</p>
                        )}

                        {artistWorth && (
                          <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-2.5 text-xs leading-relaxed">
                            <div className="mb-0.5 flex items-center gap-1 font-extrabold text-amber-400 uppercase">
                              <Flame className="h-3 w-3 fill-amber-400/30" />
                              Vale a visita • {artistWorth.tag}
                            </div>
                            <p className="opacity-95">{artistWorth.reason}</p>
                          </div>
                        )}

                        <ArtworkPreview artwork={artist.imagem_trabalho} subjectName={artist.nome} />

                        {artist.generos.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {artist.generos.map((g) => (
                              <span
                                key={g}
                                className="rounded-md bg-slate-500/15 px-2 py-0.5 text-[11px] font-semibold text-muted"
                              >
                                {g}
                              </span>
                            ))}
                          </div>
                        )}

                        {artist.nota && <p className="text-xs text-muted">{artist.nota}</p>}

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleSavedArtist(artist.id)}
                            className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${
                              saved
                                ? 'bg-[#EC3986] text-white'
                                : 'surface-card border hover:border-[#EC3986]'
                            }`}
                          >
                            <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                            {saved ? 'Na minha lista' : 'Quero visitar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleVisitedArtist(artist.id)}
                            className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${
                              visited
                                ? 'bg-emerald-400 text-slate-950'
                                : 'surface-card border hover:border-emerald-400'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {visited ? 'Visitado ✓' : 'Marcar visitado'}
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-0.5">
                          {linkedGuest && linkedGuest.sessionIds.length > 0 && (
                            <button
                              type="button"
                              onClick={() => onSelect({ type: 'guest', id: linkedGuest.id })}
                              className="flex items-center gap-1 rounded-lg bg-[#EC3986]/15 px-2.5 py-1.5 text-xs font-bold text-[#EC3986]"
                            >
                              <Calendar className="h-3.5 w-3.5" /> Ver {linkedGuest.sessionIds.length} painel(éis)
                            </button>
                          )}
                          {artist.perfil_url && (
                            <a
                              href={artist.perfil_url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 rounded-lg bg-slate-500/15 px-2.5 py-1.5 text-xs font-bold text-muted hover:text-current"
                            >
                              Perfil CCXP <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToValleyTable(mesa)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#152E96] py-3 text-sm font-extrabold text-white shadow-lg transition hover:brightness-110"
                >
                  <MapPin className="h-4 w-4 text-amber-300" /> Localizar Mesa {mesa} no Mapa do Valley
                </button>
              </div>
            );
          })()}

          {selection.type === 'activation' && (() => {
            const act = ACTIVATIONS_BY_ID[selection.id];
            if (!act) return null;
            const saved = planner.savedActivations.includes(act.id);
            const done = planner.doneActivations.includes(act.id);
            const org = act.marca_id ? ORGANIZATIONS_BY_ID[act.marca_id] : null;
            const needsBooking = act.accessCategory === 'reserva' || act.accessCategory === 'senhas';
            const linkedSessions = SESSIONS_BY_ACTIVATION_ID[act.id] || [];
            const bookingUrl =
              act.reserva_url || (normalizeText(act.marca) === 'hbo max' ? FONTES.hboreserva.url : null);
            const mapPin = getMapPinForActivation(act.marca_id, act.titulo);
            const actWorth = WORTH_VISITING_ACTIVATIONS[act.id];
            const isGincana = act.id === 'at-carimbo';
            const isCacaArtes = act.id === 'at-lwgot7ng6qulnwdy34wzngx1';
            const isAbsolutePoster = act.id === 'at-nov04-poster-absolute';

            return (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {org ? (
                      <button
                        type="button"
                        onClick={() => onSelect({ type: 'org', id: org.id })}
                        className="rounded-full bg-[#EC3986]/15 px-3 py-1 text-xs font-extrabold text-[#EC3986] ring-1 ring-[#EC3986]/35"
                      >
                        {act.marca} →
                      </button>
                    ) : (
                      <span className="rounded-full bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-400">
                        {act.marca}
                      </span>
                    )}
                    {mapPin && (
                      <button
                        type="button"
                        onClick={() => onJumpToVenuePin(mapPin.id)}
                        style={{ backgroundColor: MAP_GROUP_META[mapPin.group].color }}
                        className="font-mono-code inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black text-white shadow"
                      >
                        <MapPin className="h-3 w-3" /> Mapa Nº {mapPin.id}
                      </button>
                    )}
                    {act.datas_confirmadas.length > 0 && (
                      <span className="surface-subtle rounded-full border px-2.5 py-1 text-xs font-bold">
                        {formatDaysShort(act.datas_confirmadas)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="surface-subtle rounded-full border p-1.5 text-muted"
                    aria-label="Fechar"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h2 className="font-display text-xl font-bold leading-tight">{act.titulo}</h2>
                <p className="text-sm leading-relaxed text-muted">{act.descricao || act.resumo}</p>

                {actWorth && (
                  <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-500/12 via-orange-500/10 to-rose-500/10 p-3.5 text-xs leading-relaxed">
                    <div className="mb-1 flex flex-wrap items-center gap-1.5 font-extrabold text-amber-400 uppercase">
                      <Flame className="h-3.5 w-3.5 fill-amber-400/30" />
                      Vale a visita • {actWorth.tag}
                    </div>
                    <p className="opacity-95">{actWorth.reason}</p>
                  </div>
                )}

                <div className="space-y-2 rounded-2xl border border-slate-500/20 p-3.5 text-xs">
                  <div className="flex items-start gap-2">
                    <Ticket className={`mt-0.5 h-4 w-4 shrink-0 ${needsBooking ? 'text-amber-400' : 'text-emerald-400'}`} />
                    <div>
                      <span className="font-bold">Como participar: </span>
                      <span className={needsBooking ? 'font-bold text-amber-400' : 'text-muted'}>
                        {act.acesso || 'Consulte a orientação no estande'}
                      </span>
                    </div>
                  </div>
                  {(act.local || act.local_relacionado) && (
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                      <div>
                        <span className="font-bold">Local: </span>
                        <span>{[act.local, act.local_relacionado].filter(Boolean).join(' • ')}</span>
                      </div>
                    </div>
                  )}
                  {act.horarios.length > 0 && (
                    <div className="flex items-start gap-2">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#EC3986]" />
                      <div>
                        <span className="font-bold">Horários: </span>
                        <span className="font-mono-code">{act.horarios.join(' • ')}</span>
                      </div>
                    </div>
                  )}
                </div>

                {mapPin && (
                  <button
                    type="button"
                    onClick={() => onJumpToVenuePin(mapPin.id)}
                    className="surface-subtle flex w-full items-center justify-center gap-2 rounded-2xl border border-sky-400/40 py-2.5 text-xs font-extrabold text-sky-400 transition hover:bg-sky-400/10"
                  >
                    <MapPin className="h-4 w-4" /> Ver Pin {mapPin.id} ({mapPin.name}) no Mapa Oficial CCXP26
                  </button>
                )}

                {bookingUrl && (
                  <a
                    href={bookingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-[#EC3986] py-3 text-xs font-extrabold text-white shadow-lg"
                  >
                    <Ticket className="h-4 w-4" /> Abrir Site Oficial de Agendamento ({act.marca}){' '}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}

                {isGincana && (
                  <button
                    type="button"
                    onClick={() => onJumpToValleyTable('B11-12')}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#152E96] py-3 text-xs font-extrabold text-white shadow-lg"
                  >
                    <Stamp className="h-4 w-4 text-emerald-300" /> Ver as 6 Mesas da Gincana no Mapa do Valley
                  </button>
                )}

                {isCacaArtes && (
                  <button
                    type="button"
                    onClick={() => onJumpToValleyTable('F01-02')}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#152E96] py-3 text-xs font-extrabold text-white shadow-lg"
                  >
                    <MapPin className="h-4 w-4 text-amber-300" /> Abrir Mapa do Artists’ Valley para Caça às Artes
                  </button>
                )}

                {isAbsolutePoster && (
                  <button
                    type="button"
                    onClick={() => onJumpToValleyTable('F01-02')}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#152E96] py-3 text-xs font-extrabold text-white shadow-lg"
                  >
                    <MapPin className="h-4 w-4 text-amber-300" /> Abrir Mapa do Artists’ Valley (Autógrafos • Mesa 1)
                  </button>
                )}

                {linkedSessions.length > 0 && (
                  <div>
                    <div className="mb-1.5 text-xs font-extrabold tracking-wider text-muted uppercase">
                      Horários na Agenda ({linkedSessions.length})
                    </div>
                    <div className="space-y-1.5">
                      {linkedSessions.slice(0, 6).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => onSelect({ type: 'session', id: s.id })}
                          className="surface-subtle flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs hover:border-sky-400/50"
                        >
                          <span className="truncate font-bold">{s.titulo}</span>
                          <span className="font-mono-code shrink-0 text-sky-400">
                            {EVENT_DAYS[s.data].shortLabel} {s.inicio || ''}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleSavedActivation(act.id)}
                    className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold transition ${
                      saved ? 'bg-[#EC3986] text-white' : 'surface-subtle border hover:border-[#EC3986]'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                    {saved ? 'Salvo' : 'Quero fazer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleDoneActivation(act.id)}
                    className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold transition ${
                      done ? 'bg-emerald-400 text-slate-950' : 'surface-subtle border hover:border-emerald-400'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {done ? 'Concluído ✓' : 'Já fiz'}
                  </button>
                </div>

                {act.fonte_url && (
                  <a
                    href={act.fonte_url}
                    target="_blank"
                    rel="noreferrer"
                    className="surface-subtle flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold text-muted hover:text-current"
                  >
                    Ver ficha / matéria de referência <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            );
          })()}

          {selection.type === 'org' && (() => {
            const org = ORGANIZATIONS_BY_ID[selection.id];
            if (!org) return null;
            const saved = planner.savedOrgs.includes(org.id);
            const brandActs = ALL_ACTIVATIONS.filter((a) => a.marca_id === org.id);
            const orgPins = getMapPinsForOrg(org.id);
            const orgWorth = WORTH_VISITING_ORGS[org.id];

            return (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="surface-subtle rounded-full border px-2.5 py-0.5 text-xs font-bold">
                      {org.categoria}
                    </span>
                    {org.hasSales && (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-extrabold text-emerald-400">
                        <ShoppingBag className="h-3 w-3" /> Venda no evento
                      </span>
                    )}
                    {orgPins.map((pin) => (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => onJumpToVenuePin(pin.id)}
                        style={{ backgroundColor: MAP_GROUP_META[pin.group].color }}
                        className="font-mono-code inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-black text-white shadow"
                      >
                        <MapPin className="h-3 w-3" /> Mapa Nº {pin.id}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="surface-subtle rounded-full border p-1.5 text-muted"
                    aria-label="Fechar"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <h2 className="font-display text-xl font-bold">{org.nome}</h2>
                  {org.local && (
                    <div className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-sky-400">
                      <MapPin className="h-4 w-4" /> {org.local}
                    </div>
                  )}
                </div>

                {org.descricao && <p className="text-sm leading-relaxed text-muted">{org.descricao}</p>}

                {orgWorth && (
                  <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-500/12 via-orange-500/10 to-rose-500/10 p-3.5 text-xs leading-relaxed">
                    <div className="mb-1 flex flex-wrap items-center gap-1.5 font-extrabold text-amber-400 uppercase">
                      <Flame className="h-3.5 w-3.5 fill-amber-400/30" />
                      Vale a visita • {orgWorth.tag}
                    </div>
                    <p className="opacity-95">{orgWorth.reason}</p>
                  </div>
                )}

                {orgPins.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {orgPins.map((pin) => (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => onJumpToVenuePin(pin.id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#152E96] px-4 py-2.5 text-xs font-extrabold text-white shadow transition hover:brightness-110"
                      >
                        <MapPin className="h-4 w-4 text-amber-300" /> Localizar Pin {pin.id} ({pin.name}) no Mapa
                      </button>
                    ))}
                  </div>
                )}

                {brandActs.length > 0 && (
                  <div>
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-muted uppercase">
                      <Sparkles className="h-3.5 w-3.5 text-[#EC3986]" /> Ativações desta marca ({brandActs.length})
                    </div>
                    <div className="space-y-2">
                      {brandActs.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => onSelect({ type: 'activation', id: a.id })}
                          className="surface-subtle flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left transition hover:border-[#EC3986]/50"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-bold">{a.titulo}</div>
                            <div className="truncate text-xs text-muted">{a.acesso || a.resumo}</div>
                          </div>
                          <span className="text-xs font-bold text-[#EC3986]">Ver →</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleSavedOrg(org.id)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold transition ${
                      saved ? 'bg-[#EC3986] text-white' : 'surface-subtle border hover:border-[#EC3986]'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                    {saved ? 'Loja salva' : 'Salvar loja / marca'}
                  </button>
                  {org.site_marca && (
                    <a
                      href={org.site_marca}
                      target="_blank"
                      rel="noreferrer"
                      className="surface-subtle flex items-center gap-1.5 rounded-2xl border px-4 py-3 text-xs font-bold text-muted hover:text-current"
                    >
                      Site <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })()}

          {selection.type === 'guest' && (() => {
            const g = GUESTS_BY_ID[selection.id];
            if (!g) return null;
            const guestSessions = g.sessionIds.map((sid) => SESSIONS_BY_ID[sid]).filter(Boolean);

            return (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {g.datas_confirmadas.map((d) => (
                      <span
                        key={d}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          d === '2026-12-03'
                            ? 'bg-amber-400/20 text-amber-400'
                            : d === '2026-12-04'
                              ? 'bg-sky-400/20 text-sky-400'
                              : 'bg-[#EC3986]/20 text-[#EC3986]'
                        }`}
                      >
                        {d === '2026-12-03' ? 'Qui 03/12' : d === '2026-12-04' ? 'Sex 04/12' : 'Sáb 05/12'}
                      </span>
                    ))}
                    {g.valleyTable && (
                      <span className="font-mono-code rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-extrabold text-slate-950">
                        Mesa {g.valleyTable}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="surface-subtle rounded-full border p-1.5 text-muted"
                    aria-label="Fechar"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-bold">{g.nome}</h2>
                  {g.categorias.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {g.categorias.map((c) => (
                        <span key={c} className="rounded-md bg-slate-500/15 px-2 py-0.5 text-xs font-semibold text-muted">
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                  {g.descricao && (
                    <p className="mt-3 text-sm leading-relaxed text-muted">{g.descricao}</p>
                  )}
                </div>

                <ArtworkPreview artwork={g.imagem_trabalho} subjectName={g.nome} />

                {g.valleyTable && (
                  <button
                    type="button"
                    onClick={() => onJumpToValleyTable(g.valleyTable!)}
                    className="flex w-full items-center justify-between rounded-2xl bg-[#152E96] px-4 py-3 text-left text-white shadow-lg transition hover:brightness-110"
                  >
                    <div>
                      <div className="text-xs font-bold text-sky-300 uppercase">Artists’ Valley</div>
                      <div className="text-sm font-extrabold">Ver Mesa {g.valleyTable} no Mapa Interativo</div>
                    </div>
                    <MapPin className="h-5 w-5 text-amber-300" />
                  </button>
                )}

                {g.photoPricing && (
                  <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold tracking-wider text-amber-400 uppercase">
                        Fotos & Autógrafos (Valores)
                      </span>
                      <a
                        href={g.photoPricing.reserva_url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-xs font-extrabold text-amber-400 underline"
                      >
                        Mundo Ticket <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {Object.entries(g.photoPricing.valores_divulgados).map(([k, v]) => (
                        <div key={k} className="flex items-center justify-between text-xs">
                          <span>{k}</span>
                          <span className="font-mono-code font-bold text-amber-400">{v}</span>
                        </div>
                      ))}
                    </div>
                    {g.photoPricing.descricao && (
                      <p className="mt-2 border-t border-amber-400/20 pt-2 text-[11px] leading-relaxed text-muted">
                        {g.photoPricing.descricao}
                      </p>
                    )}
                  </div>
                )}

                {guestSessions.length > 0 && (
                  <div>
                    <div className="mb-2 text-xs font-extrabold tracking-wider text-muted uppercase">
                      Sessões na programação ({guestSessions.length})
                    </div>
                    <div className="space-y-2">
                      {guestSessions.map((s) => {
                        const saved = planner.savedSessions.includes(s.id);
                        return (
                          <div
                            key={s.id}
                            className="surface-subtle flex items-center justify-between gap-2 rounded-xl border p-3"
                          >
                            <button
                              type="button"
                              onClick={() => onSelect({ type: 'session', id: s.id })}
                              className="min-w-0 flex-1 text-left"
                            >
                              <div className="text-sm font-bold leading-snug">{s.titulo}</div>
                              <div className="mt-0.5 text-xs text-muted">
                                {EVENT_DAYS[s.data].shortLabel} •{' '}
                                <span className="font-mono-code">{formatTimeRange(s.inicio, s.fim)}</span> •{' '}
                                {getStageStyle(s.local).shortName}
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleSavedSession(s.id)}
                              className={`shrink-0 rounded-xl p-2 transition ${
                                saved ? 'bg-[#EC3986] text-white' : 'surface-card border text-muted'
                              }`}
                              aria-label="Salvar sessão no roteiro"
                            >
                              <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {g.perfis[0] && (
                  <a
                    href={g.perfis[0]}
                    target="_blank"
                    rel="noreferrer"
                    className="surface-subtle flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold text-muted hover:text-current"
                  >
                    Abrir perfil oficial no site da CCXP <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
