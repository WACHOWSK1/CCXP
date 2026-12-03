import { type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Maximize2,
  MapPin,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
  Search,
  X
} from 'lucide-react';
import { normalizeText, ORGANIZATIONS_BY_ID } from '../../data/ccxpData';
import {
  MAP_GATES,
  MAP_GROUP_META,
  MAP_PIN_BY_ID,
  MAP_ZONES,
  type MapPinGroup,
  type MapPinItem,
  OFFICIAL_MAP_PINS
} from '../../data/map26';
import { WORTH_VISITING_ORGS } from '../../data/worthVisiting';
import { usePinchZoom } from '../../hooks/usePinchZoom';
import type { DetailSelection } from '../shared/DetailSheet';

export interface VenuePinFocusTarget {
  pinId: number;
  nonce: number;
}

interface OfficialVenueMapProps {
  focusPin: VenuePinFocusTarget | null;
  onClearFocus: () => void;
  onSelectDetail: (sel: DetailSelection) => void;
  onJumpToValleyTable: (mesa: string) => void;
  isFullscreen: boolean;
  onOpenFullscreen: () => void;
  onCloseFullscreen: () => void;
  onOpenOrgFromFullscreen: (orgId: string) => void;
}

const GROUP_ORDER: MapPinGroup[] = ['acessos', 'areas', 'experiencias', 'marcas', 'estudios', 'lojas'];
const DEFAULT_MAP_WIDTH = 1550;
const MIN_MAP_WIDTH = 850;
const MAX_MAP_WIDTH = 3400;

export function OfficialVenueMap({
  focusPin,
  onClearFocus,
  onSelectDetail,
  onJumpToValleyTable,
  isFullscreen,
  onOpenFullscreen,
  onCloseFullscreen,
  onOpenOrgFromFullscreen
}: OfficialVenueMapProps) {
  const [groupFilter, setGroupFilter] = useState<'all' | MapPinGroup>('all');
  const [query, setQuery] = useState('');
  const [selectedPinId, setSelectedPinId] = useState<number | null>(null);
  const [mapWidth, setMapWidth] = useState<number>(DEFAULT_MAP_WIDTH);

  const inlineContainerRef = useRef<HTMLDivElement>(null);
  const modalContainerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  const inlinePinch = usePinchZoom({
    containerRef: inlineContainerRef,
    scale: mapWidth,
    minScale: MIN_MAP_WIDTH,
    maxScale: MAX_MAP_WIDTH,
    roundStep: 1,
    onScaleChange: setMapWidth,
    enabled: !isFullscreen
  });

  const modalPinch = usePinchZoom({
    containerRef: modalContainerRef,
    scale: mapWidth,
    minScale: MIN_MAP_WIDTH,
    maxScale: MAX_MAP_WIDTH,
    roundStep: 1,
    onScaleChange: setMapWidth,
    enabled: isFullscreen
  });

  const scrollPinIntoView = (pin: MapPinItem, widthPx: number, targetRef?: RefObject<HTMLDivElement | null>) => {
    const el = (targetRef ?? (isFullscreen ? modalContainerRef : inlineContainerRef)).current;
    if (!el || pin.points.length === 0) return;
    const pt = pin.points[0];
    const mapHeight = widthPx * (715 / 2200);
    const targetLeft = (pt.x / 100) * widthPx - el.clientWidth / 2;
    const targetTop = (pt.y / 100) * mapHeight - el.clientHeight / 2;
    el.scrollTo({
      left: Math.max(0, targetLeft),
      top: Math.max(0, targetTop),
      behavior: 'smooth'
    });
  };

  useEffect(() => {
    if (!focusPin) return;
    const pin = MAP_PIN_BY_ID[focusPin.pinId];
    if (!pin) return;
    setGroupFilter('all');
    setQuery('');
    setSelectedPinId(pin.id);
    const zoomed = Math.max(mapWidth, 1850);
    setMapWidth(zoomed);
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const timer = window.setTimeout(() => scrollPinIntoView(pin, zoomed, inlineContainerRef), 180);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusPin]);

  useEffect(() => {
    if (!isFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseFullscreen();
    };
    window.addEventListener('keydown', onKey);
    // Center currently selected pin inside the fullscreen viewport when opening
    let timer: number | undefined;
    if (selectedPinId && MAP_PIN_BY_ID[selectedPinId]) {
      timer = window.setTimeout(() => {
        scrollPinIntoView(MAP_PIN_BY_ID[selectedPinId], mapWidth, modalContainerRef);
      }, 100);
    }
    return () => {
      if (timer) window.clearTimeout(timer);
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFullscreen, onCloseFullscreen]);

  const matchingPinIds = useMemo(() => {
    const q = normalizeText(query);
    const set = new Set<number>();
    for (const pin of OFFICIAL_MAP_PINS) {
      if (groupFilter !== 'all' && pin.group !== groupFilter) continue;
      if (q) {
        const blob = normalizeText([String(pin.id), `pin ${pin.id}`, pin.name, ...(pin.aliases || [])].join(' '));
        if (!blob.includes(q)) continue;
      }
      set.add(pin.id);
    }
    return set;
  }, [groupFilter, query]);

  const filteredList = useMemo(
    () => OFFICIAL_MAP_PINS.filter((p) => matchingPinIds.has(p.id)),
    [matchingPinIds]
  );

  const selectedPin = selectedPinId ? MAP_PIN_BY_ID[selectedPinId] ?? null : null;
  const selectedOrg = selectedPin?.orgId ? ORGANIZATIONS_BY_ID[selectedPin.orgId] ?? null : null;

  const handleSelectPin = (pin: MapPinItem) => {
    if (inlinePinch.wasRecentlyPinching() || modalPinch.wasRecentlyPinching()) return;
    setSelectedPinId(pin.id);
    const nextWidth = Math.max(mapWidth, 1750);
    setMapWidth(nextWidth);
    const activeRef = isFullscreen ? modalContainerRef : inlineContainerRef;
    window.setTimeout(() => scrollPinIntoView(pin, nextWidth, activeRef), 80);
  };

  const handleOpenSelectedOrg = () => {
    if (!selectedOrg) return;
    if (isFullscreen) {
      onOpenOrgFromFullscreen(selectedOrg.id);
    } else {
      onSelectDetail({ type: 'org', id: selectedOrg.id });
    }
  };

  const isZoomedIn = mapWidth >= 1700;

  const mapHeightPx = Math.round(mapWidth * (715 / 2200));
  const zoomPercent = Math.round((mapWidth / DEFAULT_MAP_WIDTH) * 100);

  const renderMapViewport = (heightClass: string, refObj: RefObject<HTMLDivElement | null>) => (
    <div
      ref={refObj}
      className={`pinch-map-viewport relative overflow-auto rounded-2xl border border-amber-900/35 bg-[#F4E6C9] ${heightClass}`}
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      <div
        className="relative select-none"
        style={{ width: `${mapWidth}px`, height: `${mapHeightPx}px` }}
      >
        <img
          src="/assets/ccxp26-mapa-oficial.webp"
          alt="Mapa Oficial CCXP 2026 — São Paulo Expo"
          className="pointer-events-none block h-full w-full"
          draggable={false}
        />

        {/* Zone orientation badges */}
        {MAP_ZONES.map((z) => (
          <div
            key={z.label}
            style={{ left: `${z.x}%`, top: `${z.y}%` }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-slate-950/80 px-2 py-0.5 text-[9px] font-black tracking-wider text-white shadow ring-1 ring-white/25"
          >
            {z.label}
          </div>
        ))}

        {/* Purple Gate markers P1–P5 */}
        {MAP_GATES.map((g) => (
          <div
            key={g.id}
            title={g.title}
            style={{ left: `${g.x}%`, top: `${g.y}%` }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-md bg-violet-800 px-1.5 py-0.5 text-[9px] font-black text-white shadow ring-1 ring-white/75"
          >
            {g.label}
          </div>
        ))}

        {/* All 88 official interactive pins */}
        {OFFICIAL_MAP_PINS.map((pin) => {
          const isMatch = matchingPinIds.has(pin.id);
          const isSelected = selectedPinId === pin.id;
          const color = MAP_GROUP_META[pin.group].color;
          const isFiltering = groupFilter !== 'all' || query.trim().length > 0;

          const sizeClass = isSelected
            ? 'z-30 h-7 w-7 scale-125 text-[11px] ring-white animate-bounce'
            : isMatch && isFiltering
              ? 'z-20 h-6 w-6 text-[10px] ring-white'
              : isFiltering
                ? 'z-10 h-3.5 w-3.5 text-[7px] opacity-25 ring-white/50'
                : isZoomedIn
                  ? 'z-10 h-5 w-5 text-[9.5px] ring-white/90 hover:z-30 hover:scale-125'
                  : 'z-10 h-4 w-4 text-[8px] ring-white/90 hover:z-30 hover:scale-125';

          return pin.points.map((pt, idx) => (
            <button
              key={`${pin.id}-${idx}`}
              type="button"
              onClick={() => handleSelectPin(pin)}
              title={`${pin.id}. ${pin.name}`}
              aria-label={`Pin ${pin.id}: ${pin.name}`}
              style={{
                left: `${pt.x}%`,
                top: `${pt.y}%`,
                backgroundColor: color
              }}
              className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-mono-code font-black text-white shadow-md ring-2 transition ${sizeClass}`}
            >
              {pin.id}
            </button>
          ));
        })}
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      style={{ scrollMarginTop: 'calc(var(--app-header-h, 58px) + 12px)' }}
      className="surface-card rounded-3xl border p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black text-emerald-400 uppercase">
              Oficial 2026 • Interativo
            </span>
            <span className="text-[11px] font-bold text-muted">88 pontos numerados + 5 portões</span>
          </div>
          <h2 className="font-display mt-1 text-lg font-bold">Mapa Oficial do Pavilhão CCXP26</h2>
          <p className="mt-0.5 text-xs text-muted">
            Arraste o mapa, faça pinça com 2 dedos (ou use +/−) para ampliar e toque em qualquer número.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMapWidth((w) => Math.max(MIN_MAP_WIDTH, w - 300))}
            className="surface-subtle rounded-xl border p-2 text-current hover:border-sky-400"
            aria-label="Reduzir zoom do mapa"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="font-mono-code min-w-[40px] text-center text-[11px] font-bold text-muted">
            {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={() => setMapWidth((w) => Math.min(MAX_MAP_WIDTH, w + 300))}
            className="surface-subtle rounded-xl border p-2 text-current hover:border-sky-400"
            aria-label="Aumentar zoom do mapa"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMapWidth(DEFAULT_MAP_WIDTH);
              setSelectedPinId(null);
              setGroupFilter('all');
              setQuery('');
              onClearFocus();
            }}
            className="surface-subtle rounded-xl border p-2 text-muted hover:text-current"
            title="Resetar visualização"
            aria-label="Resetar mapa"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenFullscreen}
            className="inline-flex items-center gap-1 rounded-xl bg-[#EC3986] px-3 py-2 text-xs font-extrabold text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" /> Tela cheia
          </button>
        </div>
      </div>

      {/* Category color legend & filter pills */}
      <div className="no-scrollbar mt-3 -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => setGroupFilter('all')}
          className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
            groupFilter === 'all' ? 'bg-sky-400 text-slate-950' : 'surface-subtle border text-muted'
          }`}
        >
          Todos (88)
        </button>
        {GROUP_ORDER.map((g) => {
          const meta = MAP_GROUP_META[g];
          const active = groupFilter === g;
          return (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(active ? 'all' : g)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold transition ${
                active ? 'border-white bg-slate-900 text-white shadow' : 'surface-subtle text-muted hover:text-current'
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: meta.color }} />
              {meta.label}
            </button>
          );
        })}
      </div>

      {/* Selected pin info bar */}
      {selectedPin && (
        <div className="surface-subtle mt-2.5 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#EC3986]/45 p-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              style={{ backgroundColor: MAP_GROUP_META[selectedPin.group].color }}
              className="font-mono-code flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black text-white shadow"
            >
              {selectedPin.id}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold">{selectedPin.name}</div>
              <div className="text-[11px] text-muted">
                {MAP_GROUP_META[selectedPin.group].label}
                {selectedPin.points.length > 1 ? ` • ${selectedPin.points.length} pontos no pavilhão` : ''}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {selectedOrg && (
              <button
                type="button"
                onClick={handleOpenSelectedOrg}
                className="rounded-xl bg-[#EC3986] px-3 py-1.5 text-xs font-extrabold text-white"
              >
                Abrir ficha →
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSelectedPinId(null);
                onClearFocus();
              }}
              className="surface-card rounded-xl border p-1.5 text-muted hover:text-current"
              aria-label="Limpar seleção"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Map Canvas */}
      <div className="mt-3">{renderMapViewport('max-h-[420px]', inlineContainerRef)}</div>

      {/* Quick shortcut + Portão 4 Mezanino callout */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[11px] text-muted">
          <strong className="text-violet-400">P1–P5:</strong> Portões do pavilhão •{' '}
          <strong className="text-violet-400">Portão 4</strong> dá acesso ao Mezanino (Banheiro e Kits Epic Pass).
        </span>
        <button
          type="button"
          onClick={() => onJumpToValleyTable('F01-02')}
          className="rounded-xl bg-[#152E96] px-3.5 py-2 text-xs font-extrabold text-white hover:brightness-110"
        >
          Mapa Interativo do Artists’ Valley →
        </button>
      </div>

      {/* Searchable 88-pin Index */}
      <div className="mt-4 border-t border-slate-500/20 pt-4">
        <div className="surface-subtle flex items-center gap-2 rounded-xl border px-3 py-2">
          <Search className="h-4 w-4 text-sky-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Encontrar no mapa pelo nome ou nº (ex: Panini, HBO, Nintendo, 57, Metrô)..."
            className="w-full bg-transparent text-xs font-medium outline-none placeholder:text-slate-500 sm:text-sm"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Limpar busca do mapa">
              <X className="h-4 w-4 text-muted" />
            </button>
          )}
        </div>

        <div className="mt-2.5 grid max-h-60 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {filteredList.map((pin) => {
            const active = selectedPinId === pin.id;
            const isWorth = Boolean(pin.orgId && WORTH_VISITING_ORGS[pin.orgId]);
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => handleSelectPin(pin)}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                  active
                    ? 'border-[#EC3986] bg-[#EC3986]/15 font-extrabold'
                    : isWorth
                      ? 'surface-subtle border-amber-400/35 hover:border-amber-400/70'
                      : 'surface-subtle hover:border-sky-400/50'
                }`}
              >
                <span
                  style={{ backgroundColor: MAP_GROUP_META[pin.group].color }}
                  className="font-mono-code flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-black text-white"
                >
                  {pin.id}
                </span>
                <span className="min-w-0 flex-1 truncate font-semibold">{pin.name}</span>
                {isWorth && (
                  <Flame
                    className="h-3.5 w-3.5 shrink-0 fill-amber-400/30 text-amber-400"
                    aria-label="Vale a visita"
                  />
                )}
                <MapPin className="h-3.5 w-3.5 shrink-0 text-muted" />
              </button>
            );
          })}
          {filteredList.length === 0 && (
            <div className="col-span-full py-6 text-center text-xs text-muted">
              Nenhum ponto numerado encontrado para “{query}”.
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Map Modal */}
      {isFullscreen && (
        <div
          className="modal-safe-top fixed inset-0 z-50 flex flex-col bg-black/95 px-3 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Mapa Oficial CCXP26 em tela cheia"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 text-white">
            <div>
              <div className="text-sm font-extrabold">Mapa Oficial CCXP26 • São Paulo Expo</div>
              <div className="text-[11px] text-slate-400">
                Use 2 dedos (pinça) para ampliar, arraste para navegar e toque nos números (1 a 88)
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMapWidth((w) => Math.max(MIN_MAP_WIDTH, w - 350))}
                className="rounded-xl bg-white/15 p-2 text-white"
                aria-label="Reduzir zoom"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-mono-code min-w-[40px] text-center text-[11px] font-bold text-slate-300">
                {zoomPercent}%
              </span>
              <button
                type="button"
                onClick={() => setMapWidth((w) => Math.min(MAX_MAP_WIDTH, w + 350))}
                className="rounded-xl bg-white/15 p-2 text-white"
                aria-label="Aumentar zoom"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onCloseFullscreen}
                className="inline-flex items-center gap-1 rounded-xl bg-[#EC3986] px-3 py-1.5 text-xs font-extrabold text-white"
              >
                <Minimize2 className="h-3.5 w-3.5" /> Fechar
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden">{renderMapViewport('h-full', modalContainerRef)}</div>

          {selectedPin && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-slate-900/95 px-3.5 py-2.5 text-white">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  style={{ backgroundColor: MAP_GROUP_META[selectedPin.group].color }}
                  className="font-mono-code flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black text-white"
                >
                  {selectedPin.id}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-extrabold sm:text-sm">{selectedPin.name}</div>
                  <div className="text-[10px] text-slate-400">
                    {MAP_GROUP_META[selectedPin.group].label}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {selectedOrg && (
                  <button
                    type="button"
                    onClick={handleOpenSelectedOrg}
                    className="rounded-xl bg-[#EC3986] px-3 py-1.5 text-xs font-extrabold text-white"
                  >
                    Abrir ficha →
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedPinId(null)}
                  className="rounded-xl bg-white/10 p-1.5 text-slate-300 hover:text-white"
                  aria-label="Desmarcar pin"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
