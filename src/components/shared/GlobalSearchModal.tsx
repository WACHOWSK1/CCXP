import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Flame, MapPin, Palette, Search, Sparkles, Store, User, X } from 'lucide-react';
import {
  ALL_ACTIVATIONS,
  ALL_ARTISTS,
  ALL_GUESTS,
  ALL_ORGANIZATIONS,
  ALL_SESSIONS,
  EVENT_DAYS,
  formatDaysShort,
  formatTimeRange,
  getStageStyle,
  normalizeText
} from '../../data/ccxpData';
import { getMapPinsForOrg, MAP_GROUP_META, OFFICIAL_MAP_PINS } from '../../data/map26';
import {
  WORTH_VISITING_ACTIVATIONS,
  WORTH_VISITING_ARTISTS,
  WORTH_VISITING_ORGS,
  WORTH_VISITING_SESSIONS
} from '../../data/worthVisiting';
import type { DetailSelection } from './DetailSheet';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (sel: DetailSelection) => void;
  onJumpToVenuePin: (pinId: number) => void;
}

const QUICK_SUGGESTIONS = [
  'Vought Rising',
  'Doutor Destino',
  'Brian Bendis',
  'Inio Asano',
  'Harry Potter',
  'Sketch Robot',
  'Capcom',
  'Senhor dos Anéis',
  'Pôster Absolute',
  'Patties'
];

export function GlobalSearchModal({
  isOpen,
  onClose,
  onSelect,
  onJumpToVenuePin
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = normalizeText(query);
    if (q.length < 2) return null;
    const tokens = q.split(/\s+/).filter(Boolean);
    const matches = (blob: string) => tokens.every((t) => blob.includes(t));

    return {
      sessions: ALL_SESSIONS.filter((s) => matches(s.searchBlob)).slice(0, 8),
      artists: ALL_ARTISTS.filter((a) => matches(a.searchBlob)).slice(0, 8),
      activations: ALL_ACTIVATIONS.filter((a) => matches(a.searchBlob)).slice(0, 8),
      orgs: ALL_ORGANIZATIONS.filter((o) => matches(o.searchBlob)).slice(0, 6),
      guests: ALL_GUESTS.filter((g) => matches(g.searchBlob)).slice(0, 6),
      mapPins: OFFICIAL_MAP_PINS.filter((p) =>
        matches(normalizeText([String(p.id), `pin ${p.id}`, p.name, ...(p.aliases || [])].join(' ')))
      ).slice(0, 6)
    };
  }, [query]);

  if (!isOpen) return null;

  const totalHits = results
    ? results.sessions.length +
      results.artists.length +
      results.activations.length +
      results.orgs.length +
      results.guests.length +
      results.mapPins.length
    : 0;

  return (
    <div
      className="modal-safe-top fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-3 backdrop-blur-md sm:pt-14"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Busca global na CCXP26"
    >
      <div
        className="surface-card flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-2.5 border-b border-slate-500/20 px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-[#EC3986]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar palco, artista, mesa (ex: L01), estande, brinde..."
            className="w-full bg-transparent text-base font-medium outline-none placeholder:text-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-lg p-1 text-muted hover:text-current"
              aria-label="Limpar busca"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="surface-subtle rounded-lg border px-2.5 py-1 text-xs font-bold text-muted hover:text-current"
          >
            Fechar
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {!results ? (
            <div>
              <p className="mb-2.5 text-xs font-bold tracking-wider text-muted uppercase">
                Buscas populares na CCXP26
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="surface-subtle rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:border-[#EC3986]/60"
                  >
                    {term}
                  </button>
                ))}
              </div>
              <p className="mt-5 text-xs text-muted">
                Dica: digite o número de uma mesa (ex: <span className="font-mono-code font-bold text-sky-400">N29</span> ou{' '}
                <span className="font-mono-code font-bold text-amber-400">F01</span>) para ir direto ao artista no mapa.
              </p>
            </div>
          ) : totalHits === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold">Nenhum resultado para “{query}”</p>
              <p className="mt-1 text-xs text-muted">
                Tente buscar por nome do estande, convidado, mesa ou tema (ex: anime, RPG, Marvel).
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {results.guests.length > 0 && (
                <section>
                  <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#EC3986] uppercase">
                    <User className="h-3.5 w-3.5" /> Convidados ({results.guests.length})
                  </h3>
                  <div className="space-y-1.5">
                    {results.guests.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => onSelect({ type: 'guest', id: g.id })}
                        className="surface-subtle flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition hover:border-[#EC3986]/50"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold">{g.nome}</div>
                          <div className="truncate text-xs text-muted">
                            {g.valleyTable ? `Mesa ${g.valleyTable} • ` : ''}
                            {g.descricao || g.locais.slice(0, 2).join(' · ')}
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#EC3986]/15 px-2 py-0.5 text-[11px] font-bold text-[#EC3986]">
                          {formatDaysShort(g.datas_confirmadas)}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {results.sessions.length > 0 && (
                <section>
                  <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-sky-400 uppercase">
                    <Calendar className="h-3.5 w-3.5" /> Programação ({results.sessions.length})
                  </h3>
                  <div className="space-y-1.5">
                    {results.sessions.map((s) => {
                      const st = getStageStyle(s.local);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => onSelect({ type: 'session', id: s.id })}
                          className="surface-subtle flex w-full items-start justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition hover:border-sky-400/50"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-sm font-bold leading-snug">
                              {WORTH_VISITING_SESSIONS[s.id] && (
                                <Flame className="h-3.5 w-3.5 shrink-0 fill-amber-400/30 text-amber-400" />
                              )}
                              <span>{s.titulo}</span>
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                              <span>{EVENT_DAYS[s.data].shortLabel}</span>
                              <span>•</span>
                              <span className="font-mono-code">{formatTimeRange(s.inicio, s.fim)}</span>
                              <span>•</span>
                              <span>{st.shortName}</span>
                            </div>
                            {s.descricao && (
                              <div className="mt-0.5 line-clamp-1 text-[11px] text-muted">{s.descricao}</div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {results.artists.length > 0 && (
                <section>
                  <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-amber-400 uppercase">
                    <Palette className="h-3.5 w-3.5" /> Artists’ Valley ({results.artists.length})
                  </h3>
                  <div className="space-y-1.5">
                    {results.artists.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => onSelect({ type: 'artist', id: a.id })}
                        className="surface-subtle flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition hover:border-amber-400/50"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 truncate text-sm font-bold">
                            {WORTH_VISITING_ARTISTS[a.id] && (
                              <Flame className="h-3.5 w-3.5 shrink-0 fill-amber-400/30 text-amber-400" />
                            )}
                            <span className="truncate">{a.nome}</span>
                          </div>
                          <div className="truncate text-xs text-muted">
                            {a.descricao || `${a.isGuest ? 'Artista Convidado • ' : ''}${a.generos.slice(0, 3).join(', ') || `Fileira ${a.fileira}`}`}
                          </div>
                        </div>
                        <span
                          className={`font-mono-code shrink-0 rounded-lg px-2 py-1 text-xs font-extrabold ${
                            a.isGuest
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-sky-500/20 text-sky-400 ring-1 ring-sky-400/30'
                          }`}
                        >
                          {a.mesa}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {results.activations.length > 0 && (
                <section>
                  <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-emerald-400 uppercase">
                    <Sparkles className="h-3.5 w-3.5" /> Ativações & Experiências ({results.activations.length})
                  </h3>
                  <div className="space-y-1.5">
                    {results.activations.map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => onSelect({ type: 'activation', id: act.id })}
                        className="surface-subtle flex w-full items-start justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition hover:border-emerald-400/50"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-emerald-400 uppercase">
                            <span>{act.marca}</span>
                            {WORTH_VISITING_ACTIVATIONS[act.id] && (
                              <Flame className="h-3 w-3 shrink-0 fill-amber-400/30 text-amber-400" />
                            )}
                          </div>
                          <div className="text-sm font-bold leading-snug">{act.titulo}</div>
                          {act.local && (
                            <div className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                              <MapPin className="h-3 w-3" /> {act.local}
                            </div>
                          )}
                        </div>
                        {act.acesso && (
                          <span className="shrink-0 rounded-full bg-slate-500/15 px-2 py-0.5 text-[10px] font-bold text-muted">
                            {act.acesso.slice(0, 20)}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {results.orgs.length > 0 && (
                <section>
                  <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-purple-400 uppercase">
                    <Store className="h-3.5 w-3.5" /> Lojas & Marcas ({results.orgs.length})
                  </h3>
                  <div className="space-y-1.5">
                    {results.orgs.map((o) => {
                      const pins = getMapPinsForOrg(o.id);
                      return (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => onSelect({ type: 'org', id: o.id })}
                          className="surface-subtle flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition hover:border-purple-400/50"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 truncate text-sm font-bold">
                              {WORTH_VISITING_ORGS[o.id] && (
                                <Flame className="h-3.5 w-3.5 shrink-0 fill-amber-400/30 text-amber-400" />
                              )}
                              <span className="truncate">{o.nome}</span>
                            </div>
                            <div className="truncate text-xs text-muted">
                              {o.descricao || o.local || o.categoria}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {pins[0] && (
                              <span className="font-mono-code rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-extrabold text-sky-400">
                                Pin {pins[0].id}
                              </span>
                            )}
                            {o.hasSales && (
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-emerald-400">
                                Loja
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {results.mapPins.length > 0 && (
                <section>
                  <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-sky-400 uppercase">
                    <MapPin className="h-3.5 w-3.5" /> Mapa Oficial CCXP26 ({results.mapPins.length})
                  </h3>
                  <div className="space-y-1.5">
                    {results.mapPins.map((pin) => (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => onJumpToVenuePin(pin.id)}
                        className="surface-subtle flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition hover:border-sky-400/50"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            style={{ backgroundColor: MAP_GROUP_META[pin.group].color }}
                            className="font-mono-code flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-black text-white"
                          >
                            {pin.id}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold">{pin.name}</div>
                            <div className="truncate text-xs text-muted">
                              {MAP_GROUP_META[pin.group].label} • Ver no mapa oficial
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-extrabold text-sky-400">Mapa →</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
