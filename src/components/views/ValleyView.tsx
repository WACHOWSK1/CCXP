import { useMemo, useState } from 'react';
import {
  ArrowDownAZ,
  Bookmark,
  CheckCircle2,
  Flame,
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
import { WORTH_VISITING_ARTISTS } from '../../data/worthVisiting';
import type { PlannerState } from '../../store/usePlanner';
import { ArtworkPreview } from '../shared/ArtworkPreview';
import type { DetailSelection } from '../shared/DetailSheet';
import { type TableFocusTarget, ValleyMap } from '../valley/ValleyMap';

interface ValleyViewProps {
  subView: 'map' | 'list';
  onChangeSubView: (v: 'map' | 'list') => void;
  planner: PlannerState;
  focusTarget: TableFocusTarget | null;
  onFocusTable: (mesa: string | null) => void;
  onSelectDetail: (sel: DetailSelection) => void;
  onToggleSavedArtist: (id: string) => void;
  onToggleVisitedArtist: (id: string) => void;
  onToggleGincanaStamp: (tableCode: string) => void;
}

type ListFilter = 'all' | 'guests' | 'gincana' | 'saved' | 'remaining';
type SortMode = 'row' | 'alpha';

export function ValleyView({
  subView,
  onChangeSubView,
  planner,
  focusTarget,
  onFocusTable,
  onSelectDetail,
  onToggleSavedArtist,
  onToggleVisitedArtist,
  onToggleGincanaStamp
}: ValleyViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ListFilter>('all');
  const [rowFilter, setRowFilter] = useState<string>('all');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('row');
  const [visibleLimit, setVisibleLimit] = useState(60);
  const [showCardArt, setShowCardArt] = useState(false);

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
      if (sortMode === 'alpha') {
        return a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' });
      }
      if (a.fileira !== b.fileira) return a.fileira.localeCompare(b.fileira);
      if (a.slotStart !== b.slotStart) return a.slotStart - b.slotStart;
      return a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' });
    });
  }, [search, filter, rowFilter, genreFilter, sortMode, planner.savedArtists, planner.visitedArtists]);

  const guestArtistCount = useMemo(() => ALL_ARTISTS.filter((a) => a.isGuest).length, []);
  const gincanaDoneCount = planner.gincanaStamps.length;

  return (
    <div className="mx-auto max-w-5xl space-y-4 overflow-x-clip px-3.5 pt-4 pb-8 sm:px-5">
      {/* Artists' Valley Banner with Official Mascot */}
      <div className="relative overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#152E96] via-[#0F1E5C] to-[#0B112B] p-4 text-white sm:p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black text-slate-950 uppercase">
              Artists’ Valley CCXP26
            </span>
            <h1 className="font-display text-xl font-bold leading-tight sm:text-2xl">
              {ALL_ARTISTS.length} Artistas • Fileiras A até N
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
              onClick={() => onChangeSubView('map')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 transition ${
                subView === 'map' ? 'bg-amber-400 text-slate-950 shadow' : 'text-sky-100 hover:text-white'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" /> Mapa Interativo
            </button>
            <button
              type="button"
              onClick={() => onChangeSubView('list')}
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
              Gincana do Carimbo ({gincanaDoneCount}/{GINCANA_TABLES.length} mesas → Ecobag!)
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
                  onClick={() => onFocusTable(code)}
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
              <Search className="h-4 w-4 shrink-0 text-sky-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar artista ou mesa para localizar no mapa (ex: Bendis, Laerte, L01)..."
                className="min-w-0 flex-1 bg-transparent text-xs font-medium outline-none placeholder:text-slate-500 sm:text-sm"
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
                    className="surface-subtle flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition hover:border-amber-400"
                  >
                    <span
                      className={`font-mono-code shrink-0 rounded px-1.5 py-0.5 text-[10px] font-black ${
                        a.isGuest ? 'bg-amber-400 text-slate-950' : 'bg-sky-400/20 text-sky-400'
                      }`}
                    >
                      {a.mesa}
                    </span>
                    <span className="truncate">{a.nome}</span>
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
              <div className="surface-subtle flex min-w-0 flex-1 items-center gap-2 rounded-xl border px-3 py-2">
                <Search className="h-4 w-4 shrink-0 text-muted" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleLimit(60);
                  }}
                  placeholder="Nome, mesa (ex: N29), obra (ex: Spawn) ou estilo..."
                  className="min-w-0 flex-1 bg-transparent text-xs font-medium outline-none placeholder:text-slate-500 sm:text-sm"
                />
                {search && (
                  <button type="button" onClick={() => setSearch('')} aria-label="Limpar busca">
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
                className="surface-subtle w-full rounded-xl border px-3 py-2 text-xs font-bold outline-none sm:w-52"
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

            {/* Wrap row selector cleanly so ALL 14 rows A-N stay visible without clipping */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setRowFilter('all');
                  setVisibleLimit(60);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                  rowFilter === 'all' ? 'bg-sky-400 text-slate-950' : 'surface-subtle text-muted'
                }`}
              >
                Todas
              </button>
              {VALLEY_ROWS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRowFilter(r);
                    setVisibleLimit(60);
                  }}
                  className={`font-mono-code h-7 w-7 rounded-lg text-xs font-extrabold transition ${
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
              Mostrando {Math.min(visibleLimit, filteredArtists.length)} de {filteredArtists.length} artistas (
              {sortMode === 'alpha' ? 'ordem A → Z' : 'fileiras A → N'})
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSortMode((m) => (m === 'row' ? 'alpha' : 'row'));
                  setVisibleLimit(60);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                  sortMode === 'alpha'
                    ? 'bg-[#EC3986] text-white'
                    : 'surface-card border text-muted hover:text-current'
                }`}
                title="Alternar ordenação entre Fileiras (A–N) e Alfabética (A–Z)"
              >
                <ArrowDownAZ className="h-3.5 w-3.5" />
                {sortMode === 'alpha' ? 'Ordem: A → Z' : 'Ordem: Fileira'}
              </button>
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
                {showCardArt ? 'Miniaturas: ON' : 'Miniaturas (Wi-Fi)'}
              </button>
            </div>
          </div>

          {/* Explicit grid-cols-1 + min-w-0 prevents ANY horizontal card overflow on mobile! */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {filteredArtists.slice(0, visibleLimit).map((a) => {
              const saved = planner.savedArtists.includes(a.id);
              const visited = planner.visitedArtists.includes(a.id);
              const worth = WORTH_VISITING_ARTISTS[a.id];
              return (
                <div
                  key={a.id}
                  className={`surface-card flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border p-3.5 transition ${
                    visited
                      ? 'border-emerald-400/35 opacity-75'
                      : worth
                        ? 'border-amber-400/40'
                        : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDetail({ type: 'artist', id: a.id })}
                    className="flex w-full min-w-0 items-start gap-3 text-left"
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
                        {worth && (
                          <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-400">
                            <Flame className="h-2.5 w-2.5 fill-current" /> Destaque
                          </span>
                        )}
                        {a.isGincana && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                            Gincana
                          </span>
                        )}
                        {a.datas_confirmadas.length === 1 && a.datas_confirmadas[0] === '2026-12-03' && (
                          <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                            Só Qui 03/12
                          </span>
                        )}
                        {a.status === 'datas_pendentes' && (
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                            Dia pendente
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 break-words text-sm font-extrabold leading-snug">{a.nome}</h3>
                      {a.descricao && (
                        <p className="mt-0.5 line-clamp-2 break-words text-xs leading-relaxed text-muted">
                          {a.descricao}
                        </p>
                      )}
                      {a.generos.length > 0 && (
                        <p className="mt-1 line-clamp-1 break-words text-[11px] font-semibold text-sky-400/80">
                          {a.generos.slice(0, 4).join(' · ')}
                        </p>
                      )}
                    </div>
                  </button>

                  {/* Clean full-width bottom action strip (never overflows narrow screens!) */}
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-500/15 pt-2.5">
                    <button
                      type="button"
                      onClick={() => onFocusTable(a.mesa)}
                      className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold text-sky-400 transition hover:border-sky-400"
                      aria-label={`Ver mesa ${a.mesa} no mapa`}
                    >
                      <MapPin className="h-3.5 w-3.5" /> Ver no mapa
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleSavedArtist(a.id)}
                        className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                          saved ? 'bg-[#EC3986] text-white' : 'surface-subtle border text-muted'
                        }`}
                        aria-label={saved ? 'Remover artista da lista' : 'Salvar artista'}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                        {saved ? 'Salvo' : 'Salvar'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleVisitedArtist(a.id)}
                        className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
                          visited ? 'bg-emerald-400 text-slate-950' : 'surface-subtle border text-muted'
                        }`}
                        aria-label="Marcar visitado"
                        title={visited ? 'Visitado' : 'Marcar como visitado'}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    </div>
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
