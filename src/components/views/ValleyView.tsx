import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Image as ImageIcon,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  Stamp,
  Star,
  X
} from 'lucide-react';
import {
  ALL_ARTISTS,
  GINCANA_TABLES,
  normalizeText,
  VALLEY_ROWS,
  VALLEY_TOP_GENRES
} from '../../data/ccxpData';
import type { PlannerState } from '../../store/usePlanner';
import { ArtworkPreview } from '../shared/ArtworkPreview';
import type { DetailSelection } from '../shared/DetailSheet';
import { type TableFocusTarget, ValleyMap } from '../valley/ValleyMap';

interface ValleyViewProps {
  planner: PlannerState;
  focusTarget: TableFocusTarget | null;
  onFocusTable: (mesa: string | null) => void;
  onSelectDetail: (sel: DetailSelection) => void;
  onToggleSavedArtist: (id: string) => void;
  onToggleVisitedArtist: (id: string) => void;
  onToggleGincanaStamp: (tableCode: string) => void;
}

type ListFilter = 'all' | 'guests' | 'gincana' | 'saved' | 'remaining';

export function ValleyView({
  planner,
  focusTarget,
  onFocusTable,
  onSelectDetail,
  onToggleSavedArtist,
  onToggleVisitedArtist,
  onToggleGincanaStamp
}: ValleyViewProps) {
  const [subView, setSubView] = useState<'map' | 'list'>('map');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ListFilter>('all');
  const [rowFilter, setRowFilter] = useState<string>('all');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [visibleLimit, setVisibleLimit] = useState(60);
  const [showCardArt, setShowCardArt] = useState(false);

  // Switch automatically to Map whenever a table jump is triggered (even if user was in List view)
  useEffect(() => {
    if (focusTarget) {
      setSubView('map');
    }
  }, [focusTarget]);

  const filteredArtists = useMemo(() => {
    const q = normalizeText(search);
    return ALL_ARTISTS.filter((a) => {
      if (filter === 'guests' && !a.isGuest) return false;
      if (filter === 'gincana' && !a.isGincana) return false;
      if (filter === 'saved' && !planner.savedArtists.includes(a.id)) return false;
      if (
        filter === 'remaining' &&
        (!planner.savedArtists.includes(a.id) || planner.visitedArtists.includes(a.id))
      ) {
        return false;
      }
      if (rowFilter !== 'all' && a.fileira !== rowFilter) return false;
      if (genreFilter !== 'all' && !a.generos.includes(genreFilter)) return false;
      if (q && !a.searchBlob.includes(q)) return false;
      return true;
    }).sort((a, b) => {
      if (a.fileira !== b.fileira) return a.fileira.localeCompare(b.fileira);
      if (a.slotStart !== b.slotStart) return a.slotStart - b.slotStart;
      return a.nome.localeCompare(b.nome);
    });
  }, [search, filter, rowFilter, genreFilter, planner.savedArtists, planner.visitedArtists]);

  const guestArtistCount = useMemo(() => ALL_ARTISTS.filter((a) => a.isGuest).length, []);
  const gincanaDoneCount = planner.gincanaStamps.length;

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3.5 pt-4 pb-8 sm:px-5">
      {/* Artists' Valley Banner with Official Mascot */}
      <div className="relative overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#152E96] via-[#0F1E5C] to-[#0B112B] p-4 text-white sm:p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black text-slate-950 uppercase">
              Artists’ Valley CCXP26
            </span>
            <h1 className="font-display text-xl font-bold leading-tight sm:text-2xl">
              369 Artistas • Fileiras A até N
            </h1>
            <p className="max-w-lg text-xs text-sky-100/85">
              Toque em qualquer mesa do mapa para ver quem está lá, marcar artistas favoritos e traçar sua rota sem dar voltas!
            </p>
          </div>
          <img
            src="/assets/valley-mascot.png"
            alt="Mascote Artists' Valley"
            className="hidden h-20 w-auto shrink-0 drop-shadow-lg sm:block"
          />
        </div>

        {/* Sub-view Switcher */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex rounded-xl bg-black/30 p-1 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setSubView('map')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 transition ${
                subView === 'map' ? 'bg-amber-400 text-slate-950 shadow' : 'text-sky-100 hover:text-white'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" /> Mapa Interativo
            </button>
            <button
              type="button"
              onClick={() => setSubView('list')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 transition ${
                subView === 'list' ? 'bg-amber-400 text-slate-950 shadow' : 'text-sky-100 hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" /> Lista ({ALL_ARTISTS.length})
            </button>
          </div>

          <div className="text-xs font-bold text-sky-200">
            Salvos: <span className="text-amber-300">{planner.savedArtists.length}</span> • Visitados:{' '}
            <span className="text-emerald-300">{planner.visitedArtists.length}</span>
          </div>
        </div>
      </div>

      {/* Interactive Gincana do Carimbo Compact Tracker */}
      <div className="surface-card rounded-2xl border p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Stamp className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-extrabold">
              Gincana do Carimbo ({gincanaDoneCount}/6 mesas → Ecobag!)
            </span>
          </div>
          <span className="text-[11px] text-muted">Compras a partir de R$ 20 em cada mesa</span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {GINCANA_TABLES.map((code) => {
            const done = planner.gincanaStamps.includes(code);
            return (
              <div key={code} className="flex items-center overflow-hidden rounded-xl border border-slate-500/25">
                <button
                  type="button"
                  onClick={() => onToggleGincanaStamp(code)}
                  className={`font-mono-code flex items-center gap-1 px-2.5 py-1 text-xs font-extrabold transition ${
                    done ? 'bg-emerald-400 text-slate-950' : 'surface-subtle text-current'
                  }`}
                  title="Marcar ou desmarcar carimbo"
                >
                  {done && <CheckCircle2 className="h-3 w-3" />}
                  {code}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubView('map');
                    onFocusTable(code);
                  }}
                  className="bg-[#152E96]/80 px-2 py-1 text-[10px] font-bold text-sky-200 hover:bg-[#152E96]"
                  title={`Ver ${code} no mapa`}
                >
                  Mapa
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {subView === 'map' ? (
        <div className="space-y-4">
          {/* Quick search directly above map to jump straight to any artist's table! */}
          <div className="surface-card rounded-2xl border p-3">
            <div className="surface-subtle flex items-center gap-2 rounded-xl border px-3 py-2">
              <Search className="h-4 w-4 text-sky-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar artista ou mesa para localizar no mapa (ex: Bendis, Laerte, L01)..."
                className="w-full bg-transparent text-xs font-medium outline-none placeholder:text-slate-500 sm:text-sm"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} aria-label="Limpar busca">
                  <X className="h-4 w-4 text-muted" />
                </button>
              )}
            </div>

            {search.trim().length >= 2 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {filteredArtists.slice(0, 10).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onFocusTable(a.mesa)}
                    className="surface-subtle flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition hover:border-amber-400"
                  >
                    <span
                      className={`font-mono-code rounded px-1.5 py-0.5 text-[10px] font-black ${
                        a.isGuest ? 'bg-amber-400 text-slate-950' : 'bg-sky-400/20 text-sky-400'
                      }`}
                    >
                      {a.mesa}
                    </span>
                    <span>{a.nome}</span>
                  </button>
                ))}
                {filteredArtists.length === 0 && (
                  <span className="text-xs text-muted">Nenhum artista encontrado para “{search}”.</span>
                )}
              </div>
            )}
          </div>

          <ValleyMap
            planner={planner}
            focusTarget={focusTarget}
            onSelectTable={(mesa) => onSelectDetail({ type: 'table', mesa })}
            onClearFocus={() => onFocusTable(null)}
          />
        </div>
      ) : (
        <div className="space-y-3">
          {/* Directory filters */}
          <div className="no-scrollbar -mx-3.5 flex gap-2 overflow-x-auto px-3.5 sm:mx-0 sm:px-0">
            {(
              [
                { id: 'all', label: `Todos (${ALL_ARTISTS.length})` },
                { id: 'guests', label: `Convidados ★ (${guestArtistCount})` },
                { id: 'gincana', label: `Gincana (${GINCANA_TABLES.length})` },
                { id: 'saved', label: `Minha Lista (${planner.savedArtists.length})` },
                { id: 'remaining', label: 'Faltam Visitar' }
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setFilter(t.id);
                  setVisibleLimit(60);
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                  filter === t.id
                    ? 'bg-amber-400 text-slate-950'
                    : 'surface-card border text-muted hover:text-current'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="surface-card space-y-2.5 rounded-2xl border p-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="surface-subtle flex flex-1 items-center gap-2 rounded-xl border px-3 py-2">
                <Search className="h-4 w-4 text-muted" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleLimit(60);
                  }}
                  placeholder="Nome, mesa (ex: N29), obra (ex: Spawn, Batman) ou estilo..."
                  className="w-full bg-transparent text-xs font-medium outline-none placeholder:text-slate-500 sm:text-sm"
                />
                {search && (
                  <button type="button" onClick={() => setSearch('')}>
                    <X className="h-4 w-4 text-muted" />
                  </button>
                )}
              </div>

              <select
                value={genreFilter}
                onChange={(e) => {
                  setGenreFilter(e.target.value);
                  setVisibleLimit(60);
                }}
                className="surface-subtle rounded-xl border px-3 py-2 text-xs font-bold outline-none sm:w-52"
                aria-label="Filtrar por gênero"
              >
                <option value="all" className="surface-option">
                  Todos os gêneros
                </option>
                {VALLEY_TOP_GENRES.map((g) => (
                  <option key={g} value={g} className="surface-option">
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => setRowFilter('all')}
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                  rowFilter === 'all' ? 'bg-sky-400 text-slate-950' : 'surface-subtle text-muted'
                }`}
              >
                Todas
              </button>
              {VALLEY_ROWS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRowFilter(r)}
                  className={`font-mono-code h-7 w-7 shrink-0 rounded-lg text-xs font-extrabold ${
                    rowFilter === r ? 'bg-sky-400 text-slate-950' : 'surface-subtle text-muted'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-muted">
              Mostrando {Math.min(visibleLimit, filteredArtists.length)} de {filteredArtists.length} artistas (fileiras A → N)
            </div>
            <button
              type="button"
              onClick={() => setShowCardArt((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                showCardArt
                  ? 'bg-sky-400 text-slate-950'
                  : 'surface-card border text-muted hover:text-current'
              }`}
              title="Exibe miniaturas externas direto dos servidores da CCXP (sem gastar banda da hospedagem)"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              {showCardArt ? 'Miniaturas: ON' : 'Ver miniaturas (Wi-Fi)'}
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {filteredArtists.slice(0, visibleLimit).map((a) => {
              const saved = planner.savedArtists.includes(a.id);
              const visited = planner.visitedArtists.includes(a.id);
              return (
                <div
                  key={a.id}
                  className={`surface-card flex items-start justify-between gap-2.5 rounded-2xl border p-3.5 transition ${
                    visited ? 'border-emerald-400/35 opacity-75' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDetail({ type: 'artist', id: a.id })}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left"
                  >
                    {showCardArt && <ArtworkPreview artwork={a.imagem_trabalho} subjectName={a.nome} compact />}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`font-mono-code rounded-lg px-2 py-0.5 text-xs font-black ${
                            a.isGuest
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-sky-500/20 text-sky-400 ring-1 ring-sky-400/30'
                          }`}
                        >
                          {a.mesa}
                        </span>
                        {a.isGuest && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-amber-400">
                            <Star className="h-3 w-3 fill-current" /> Convidado
                          </span>
                        )}
                        {a.isGincana && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                            Gincana
                          </span>
                        )}
                        {a.status === 'fora_do_recorte' && (
                          <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-400">
                            Só 03/12
                          </span>
                        )}
                        {a.status === 'datas_pendentes' && (
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                            Dia pendente
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 truncate text-sm font-extrabold">{a.nome}</h3>
                      {a.descricao && (
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted">
                          {a.descricao}
                        </p>
                      )}
                      {a.generos.length > 0 && (
                        <p className="mt-1 truncate text-[11px] font-semibold text-sky-400/80">
                          {a.generos.slice(0, 4).join(' · ')}
                        </p>
                      )}
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSubView('map');
                        onFocusTable(a.mesa);
                      }}
                      className="surface-subtle flex h-9 w-9 items-center justify-center rounded-xl border text-sky-400 hover:border-sky-400"
                      title="Ver no mapa"
                      aria-label={`Ver mesa ${a.mesa} no mapa`}
                    >
                      <MapPin className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSavedArtist(a.id)}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                        saved ? 'bg-[#EC3986] text-white' : 'surface-subtle border text-muted'
                      }`}
                      aria-label="Salvar artista"
                    >
                      <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleVisitedArtist(a.id)}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                        visited ? 'bg-emerald-400 text-slate-950' : 'surface-subtle border text-muted'
                      }`}
                      aria-label="Marcar visitado"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {visibleLimit < filteredArtists.length && (
            <button
              type="button"
              onClick={() => setVisibleLimit((n) => n + 80)}
              className="surface-card w-full rounded-2xl border py-3 text-xs font-extrabold text-sky-400 hover:border-sky-400/60"
            >
              Carregar mais artistas ({filteredArtists.length - visibleLimit} restantes)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
