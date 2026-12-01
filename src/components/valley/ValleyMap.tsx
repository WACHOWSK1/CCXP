import { useEffect, useMemo, useRef, useState } from 'react';
import { LocateFixed, Maximize2, Minus, MoveHorizontal, Plus, RotateCcw, Stamp } from 'lucide-react';
import {
  ALL_ARTISTS,
  ARTISTS_BY_TABLE,
  GINCANA_TABLES,
  parseTableSlot,
  VALLEY_ROWS
} from '../../data/ccxpData';
import { usePinchZoom } from '../../hooks/usePinchZoom';
import type { PlannerState } from '../../store/usePlanner';

export interface TableFocusTarget {
  mesa: string;
  nonce: number;
}

interface ValleyMapProps {
  planner: PlannerState;
  focusTarget: TableFocusTarget | null;
  onSelectTable: (mesa: string) => void;
  onClearFocus: () => void;
}

type MapHighlightMode = 'all' | 'guests' | 'saved' | 'gincana';

interface TableBox {
  mesa: string;
  row: string;
  x: number;
  y: number;
  w: number;
  h: number;
  isGuest: boolean;
  isReserved: boolean;
  isGincana: boolean;
  label: string;
  artistNames: string[];
  artistIds: string[];
}

const gincanaSet = new Set<string>(GINCANA_TABLES);

// Generously scaled SVG coordinate generator faithful to Page 10 of CCXP26 Artists' Valley official map
// Sized so single-slot tables are comfortable to read and tap on phones!
function buildValleyLayout(): {
  boxes: TableBox[];
  rowCenters: Record<string, { x: number; y: number }>;
  rowLabels: { row: string; x: number; y: number }[];
} {
  const boxes: TableBox[] = [];
  const rowCenters: Record<string, { x: number; y: number }> = {};
  const rowLabels: { row: string; x: number; y: number }[] = [];

  const tablesByRow: Record<string, Set<string>> = {};
  for (const r of VALLEY_ROWS) tablesByRow[r] = new Set();
  for (const a of ALL_ARTISTS) {
    tablesByRow[a.fileira]?.add(a.mesa);
  }
  tablesByRow['E'].add('E16');
  tablesByRow['N'].add('N01-02');

  const makeBox = (mesa: string, row: string, x: number, y: number, w: number, h: number): TableBox => {
    const artists = ARTISTS_BY_TABLE[mesa] || [];
    const isReserved = artists.length === 0;
    const isGuest = artists.some((a) => a.isGuest);
    const shortNum = mesa.slice(1).replace(/^0/, '').replace(/-0/, '-');
    return {
      mesa,
      row,
      x,
      y,
      w,
      h,
      isGuest,
      isReserved,
      isGincana: gincanaSet.has(mesa),
      label: shortNum,
      artistNames: artists.map((a) => a.nome),
      artistIds: artists.map((a) => a.id)
    };
  };

  const UNIT = 18;
  const BAR_H = 34;
  const GAP_MID = 18;
  const DOUBLE_GAP = 18;

  const addStandardRow = (row: string, startX: number, topY: number) => {
    const tables = Array.from(tablesByRow[row]);
    rowLabels.push({ row, x: startX - 24, y: topY + BAR_H + DOUBLE_GAP / 2 });
    rowCenters[row] = { x: startX + UNIT * 10 + GAP_MID / 2, y: topY + BAR_H + DOUBLE_GAP / 2 };

    for (const mesa of tables) {
      const { start, end } = parseTableSlot(mesa);
      const span = end - start + 1;
      const isBottom = start >= 21;
      const localStart = isBottom ? start - 21 : start - 1;
      const offset = localStart >= 10 ? GAP_MID : 0;
      const x = startX + localStart * UNIT + offset;
      const y = isBottom ? topY + BAR_H + DOUBLE_GAP : topY;
      const w = span * UNIT - 2;
      boxes.push(makeBox(mesa, row, x, y, w, BAR_H));
    }
  };

  const addSquareIsland = (row: string, cx: number, cy: number) => {
    rowCenters[row] = { x: cx, y: cy };
    rowLabels.push({ row, x: cx, y: cy });
    const sizeLong = 56;
    const thick = 28;
    const half = 32;
    const coords: Record<string, [number, number, number, number]> = {
      [`${row}01-02`]: [cx - sizeLong / 2, cy - half - thick, sizeLong, thick],
      [`${row}03-04`]: [cx + half, cy - sizeLong / 2, thick, sizeLong],
      [`${row}05-06`]: [cx - sizeLong / 2, cy + half, sizeLong, thick],
      [`${row}07-08`]: [cx - half - thick, cy - sizeLong / 2, thick, sizeLong]
    };
    for (const [mesa, [x, y, w, h]] of Object.entries(coords)) {
      boxes.push(makeBox(mesa, row, x, y, w, h));
    }
  };

  const addCenterBlock = (row: string, startX: number, topY: number, topBreakSlot: number) => {
    const cUnit = 26;
    const cH = 34;
    const cGap = 18;
    const tables = Array.from(tablesByRow[row]).sort(
      (a, b) => parseTableSlot(a).start - parseTableSlot(b).start
    );
    rowLabels.push({ row, x: startX - 22, y: topY + cH + cGap / 2 });
    rowCenters[row] = { x: startX + cUnit * 2.5, y: topY + cH + cGap / 2 };

    let topCursor = 0;
    let botCursor = 0;
    for (const mesa of tables) {
      const { start, end } = parseTableSlot(mesa);
      const span = end - start + 1;
      if (start <= topBreakSlot) {
        boxes.push(makeBox(mesa, row, startX + topCursor * cUnit, topY, span * cUnit - 2, cH));
        topCursor += span;
      } else {
        boxes.push(
          makeBox(mesa, row, startX + botCursor * cUnit, topY + cH + cGap, span * cUnit - 2, cH)
        );
        botCursor += span;
      }
    }
  };

  // Wing A & B: width = 20*18 + 18 = 378 (x: 56..434)
  addStandardRow('A', 56, 126);
  addStandardRow('B', 56, 266);

  // Island C: cx = 524 (x: 466..582)
  addSquareIsland('C', 524, 240);

  // Wing D & E: x: 640..1018
  addStandardRow('D', 640, 126);
  addStandardRow('E', 640, 266);

  // Center Plaza under Chiaroscuro: F/G (x: 1072..1202) & H/I (x: 1248..1378)
  addCenterBlock('F', 1072, 126, 5);
  addCenterBlock('G', 1072, 266, 4);
  addCenterBlock('H', 1248, 126, 5);
  addCenterBlock('I', 1248, 266, 5);

  // Wing J & K: x: 1436..1814
  addStandardRow('J', 1436, 126);
  addStandardRow('K', 1436, 266);

  // Island L: cx = 1904 (x: 1846..1962)
  addSquareIsland('L', 1904, 240);

  // Wing M & N: x: 2020..2398
  addStandardRow('M', 2020, 126);
  addStandardRow('N', 2020, 266);

  return { boxes, rowCenters, rowLabels };
}

const LAYOUT = buildValleyLayout();
const GUEST_ARTIST_COUNT = ALL_ARTISTS.filter((a) => a.isGuest).length;
const SVG_W = 2460;
const SVG_H = 468;
const MIN_ZOOM = 0.32;
const MAX_ZOOM = 2.2;

export function ValleyMap({
  planner,
  focusTarget,
  onSelectTable,
  onClearFocus
}: ValleyMapProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number>(() =>
    typeof window !== 'undefined' && window.innerWidth >= 768 ? 0.65 : 0.95
  );
  const [mode, setMode] = useState<MapHighlightMode>('all');
  const [activeRow, setActiveRow] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  const { wasRecentlyPinching } = usePinchZoom({
    containerRef: scrollRef,
    scale: zoom,
    minScale: MIN_ZOOM,
    maxScale: MAX_ZOOM,
    roundStep: 0.005,
    onScaleChange: setZoom,
    onInteract: () => setHasInteracted(true)
  });

  const savedSet = useMemo(() => new Set(planner.savedArtists), [planner.savedArtists]);
  const visitedSet = useMemo(() => new Set(planner.visitedArtists), [planner.visitedArtists]);
  const stampSet = useMemo(() => new Set(planner.gincanaStamps), [planner.gincanaStamps]);

  const scrollToCoord = (svgX: number, svgY: number, targetZoom = zoom) => {
    const el = scrollRef.current;
    if (!el) return;
    const pixelX = svgX * targetZoom;
    const pixelY = svgY * targetZoom;
    el.scrollTo({
      left: Math.max(0, pixelX - el.clientWidth / 2),
      top: Math.max(0, pixelY - el.clientHeight / 2),
      behavior: 'smooth'
    });
  };

  useEffect(() => {
    if (!focusTarget) return;
    const box = LAYOUT.boxes.find((b) => b.mesa === focusTarget.mesa);
    if (!box) return;
    setActiveRow(box.row);
    setHasInteracted(true);
    // Ensure the focused table is never isolated in an unrelated filter mode
    if (
      (mode === 'gincana' && !box.isGincana) ||
      (mode === 'guests' && !box.isGuest) ||
      (mode === 'saved' && !box.artistIds.some((id) => savedSet.has(id)))
    ) {
      setMode('all');
    }
    const nextZoom = Math.max(zoom, 1.05);
    setZoom(nextZoom);
    const timer = window.setTimeout(() => {
      scrollToCoord(box.x + box.w / 2, box.y + box.h / 2, nextZoom);
    }, 80);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTarget]);

  const jumpToRow = (row: string) => {
    setActiveRow(row);
    setHasInteracted(true);
    onClearFocus();
    const center = LAYOUT.rowCenters[row];
    if (center) {
      const nextZoom = Math.max(zoom, 0.95);
      setZoom(nextZoom);
      window.setTimeout(() => scrollToCoord(center.x, center.y, nextZoom), 40);
    }
  };

  const fitOverview = () => {
    const el = scrollRef.current;
    if (!el) return;
    const fitZoom = Math.max(0.32, Math.min(0.65, Number((el.clientWidth / SVG_W).toFixed(2))));
    setZoom(fitZoom);
    setActiveRow(null);
    onClearFocus();
    el.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
  };

  const focusedMesa = focusTarget?.mesa ?? null;
  const focusedBox = focusedMesa ? LAYOUT.boxes.find((b) => b.mesa === focusedMesa) : null;

  return (
    <div className="space-y-3">
      {/* Mode selector + Zoom controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'all', label: 'Mapa Geral' },
              { id: 'guests', label: 'Convidados ★' },
              { id: 'saved', label: `Minha Lista (${planner.savedArtists.length})` },
              { id: 'gincana', label: `Gincana (${planner.gincanaStamps.length}/6)` }
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                  active
                    ? tab.id === 'gincana'
                      ? 'bg-emerald-400 text-slate-950'
                      : tab.id === 'guests'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-[#EC3986] text-white'
                    : 'surface-card border text-muted hover:text-current'
                }`}
              >
                {tab.id === 'gincana' && <Stamp className="mr-1 inline h-3 w-3" />}
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="surface-card flex items-center gap-1 rounded-xl border p-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, Number((z - 0.2).toFixed(2))))}
            className="rounded-lg p-1.5 text-muted hover:bg-slate-500/15 hover:text-current"
            aria-label="Diminuir zoom"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="font-mono-code min-w-[42px] text-center text-[11px] font-bold">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, Number((z + 0.2).toFixed(2))))}
            className="rounded-lg p-1.5 text-muted hover:bg-slate-500/15 hover:text-current"
            aria-label="Aumentar zoom"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={fitOverview}
            className="rounded-lg p-1.5 text-muted hover:bg-slate-500/15 hover:text-current"
            aria-label="Ver mapa inteiro"
            title="Ver visão geral"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(typeof window !== 'undefined' && window.innerWidth >= 768 ? 0.65 : 0.95);
              setActiveRow(null);
              onClearFocus();
              scrollRef.current?.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
            }}
            className="rounded-lg p-1.5 text-muted hover:bg-slate-500/15 hover:text-current"
            aria-label="Resetar zoom"
            title="Resetar mapa"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Row Jump Bar A-N */}
      <div className="surface-card no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-2xl border px-2.5 py-2">
        <span className="shrink-0 pl-1 text-[11px] font-extrabold text-muted uppercase">Fileira:</span>
        {VALLEY_ROWS.map((row) => (
          <button
            key={row}
            type="button"
            onClick={() => jumpToRow(row)}
            className={`font-mono-code flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold transition ${
              activeRow === row
                ? 'bg-sky-400 text-slate-950 shadow-sm'
                : 'surface-subtle text-muted hover:text-current'
            }`}
          >
            {row}
          </button>
        ))}
      </div>

      {/* Interactive SVG Map Viewport */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-[#152E96] bg-[#091233] shadow-2xl">
        <div className="flex items-center justify-between gap-2 bg-[#152E96] px-4 py-2 text-xs font-extrabold text-white">
          <span>PLANTA DE MESAS • ARTISTS’ VALLEY CCXP26</span>
          <span className="hidden text-[11px] font-semibold text-sky-200 sm:inline">
            Arraste, use pinça (2 dedos) ou toque numa fileira acima • Toque em qualquer mesa
          </span>
        </div>

        {!hasInteracted && (
          <div className="flex items-center justify-center gap-1.5 bg-[#0F1E5C] px-3 py-1 text-[11px] font-bold text-sky-200 sm:hidden">
            <MoveHorizontal className="h-3.5 w-3.5 text-amber-300" />
            Arraste, faça pinça com 2 dedos p/ ampliar ou toque em A–N
          </div>
        )}

        <div
          ref={scrollRef}
          onScroll={() => {
            if (!hasInteracted) setHasInteracted(true);
          }}
          className="pinch-map-viewport max-h-[470px] w-full cursor-grab overflow-auto active:cursor-grabbing"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <svg
            width={SVG_W * zoom}
            height={SVG_H * zoom}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="block select-none"
            role="img"
            aria-label="Mapa interativo de mesas do Artists' Valley da CCXP26"
          >
            <rect x={0} y={0} width={SVG_W} height={SVG_H} fill="#0B1437" />

            <defs>
              <pattern id="av-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(56,189,248,0.06)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect x={0} y={0} width={SVG_W} height={SVG_H} fill="url(#av-grid)" />

            {/* Chiaroscuro Studios Landmark */}
            <g>
              <rect
                x={1088}
                y={22}
                width={274}
                height={50}
                rx={12}
                fill="#152E96"
                stroke="#38BDF8"
                strokeWidth={2}
              />
              <text
                x={1225}
                y={52}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={16}
                fontWeight={800}
                letterSpacing={0.8}
              >
                CHIAROSCURO STUDIOS
              </text>
            </g>

            {/* Wing Guide Labels */}
            <text x={245} y={96} textAnchor="middle" fill="#7DD3FC" fontSize={13} fontWeight={800} opacity={0.75}>
              ALA ESQUERDA (A • B)
            </text>
            <text x={829} y={96} textAnchor="middle" fill="#7DD3FC" fontSize={13} fontWeight={800} opacity={0.75}>
              ALA CENTRO-ESQUERDA (D • E)
            </text>
            <text x={1625} y={96} textAnchor="middle" fill="#7DD3FC" fontSize={13} fontWeight={800} opacity={0.75}>
              ALA CENTRO-DIREITA (J • K)
            </text>
            <text x={2209} y={96} textAnchor="middle" fill="#7DD3FC" fontSize={13} fontWeight={800} opacity={0.75}>
              ALA DIREITA (M • N)
            </text>

            {/* Row Badge Markers A..N */}
            {LAYOUT.rowLabels.map((lbl) => {
              const isSelectedRow = activeRow === lbl.row;
              return (
                <g key={lbl.row} onClick={() => jumpToRow(lbl.row)} className="cursor-pointer">
                  <rect
                    x={lbl.x - 16}
                    y={lbl.y - 16}
                    width={32}
                    height={32}
                    rx={8}
                    fill={isSelectedRow ? '#EC3986' : '#1E3A8A'}
                    stroke={isSelectedRow ? '#FFFFFF' : '#38BDF8'}
                    strokeWidth={1.6}
                  />
                  <text
                    x={lbl.x}
                    y={lbl.y + 5.5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={16}
                    fontWeight={900}
                  >
                    {lbl.row}
                  </text>
                </g>
              );
            })}

            {/* Every Single Table Box */}
            {LAYOUT.boxes.map((box) => {
              const hasSaved = box.artistIds.some((id) => savedSet.has(id));
              const allVisited =
                box.artistIds.length > 0 && box.artistIds.every((id) => visitedSet.has(id));
              const isFocused = focusedMesa === box.mesa;
              const isStamped = stampSet.has(box.mesa);

              let dimmed = false;
              if (mode === 'guests' && !box.isGuest) dimmed = true;
              if (mode === 'saved' && !hasSaved) dimmed = true;
              if (mode === 'gincana' && !box.isGincana) dimmed = true;

              let fill = '#1E40AF';
              let stroke = '#38BDF8';
              let textColor = '#F8FAFC';

              if (box.isReserved) {
                fill = '#1E293B';
                stroke = '#475569';
                textColor = '#94A3B8';
              } else if (mode === 'gincana' && box.isGincana) {
                fill = isStamped ? '#10B981' : '#34D399';
                stroke = '#FFFFFF';
                textColor = '#022C22';
              } else if (allVisited) {
                fill = '#10B981';
                stroke = '#A7F3D0';
                textColor = '#022C22';
              } else if (hasSaved) {
                fill = '#EC3986';
                stroke = '#FDE047';
                textColor = '#FFFFFF';
              } else if (box.isGuest) {
                fill = '#FFBA00';
                stroke = '#FEF08A';
                textColor = '#0F172A';
              }

              return (
                <g
                  key={box.mesa}
                  onClick={() => {
                    if (wasRecentlyPinching()) return;
                    onSelectTable(box.mesa);
                  }}
                  className="cursor-pointer transition-opacity"
                  opacity={dimmed && !isFocused ? 0.16 : 1}
                >
                  <title>
                    {box.mesa}: {box.artistNames.length > 0 ? box.artistNames.join(' & ') : 'RESERVADO'}
                  </title>
                  {isFocused && (
                    <rect
                      x={box.x - 5}
                      y={box.y - 5}
                      width={box.w + 10}
                      height={box.h + 10}
                      rx={8}
                      fill="none"
                      stroke="#EC3986"
                      strokeWidth={4}
                    />
                  )}
                  <rect
                    x={box.x}
                    y={box.y}
                    width={box.w}
                    height={box.h}
                    rx={4.5}
                    fill={fill}
                    stroke={isFocused ? '#FFFFFF' : stroke}
                    strokeWidth={isFocused ? 2.5 : 1.1}
                  />
                  <text
                    x={box.x + box.w / 2}
                    y={box.y + box.h / 2 + 4}
                    textAnchor="middle"
                    fill={textColor}
                    fontSize={box.w < 20 ? 9.5 : 11.5}
                    fontWeight={800}
                  >
                    {box.label}
                  </text>
                  {box.isGincana && mode === 'all' && (
                    <circle
                      cx={box.x + box.w - 4.5}
                      cy={box.y + 4.5}
                      r={4}
                      fill="#10B981"
                      stroke="#FFFFFF"
                      strokeWidth={1.1}
                    />
                  )}
                </g>
              );
            })}

            {/* Public Entrance Landmark */}
            <g>
              <rect
                x={2210}
                y={392}
                width={196}
                height={48}
                rx={12}
                fill="#EC3986"
                stroke="#FFFFFF"
                strokeWidth={1.8}
              />
              <text
                x={2308}
                y={421}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={14}
                fontWeight={900}
                letterSpacing={0.6}
              >
                ENTRADA PÚBLICO ↑
              </text>
            </g>
          </svg>
        </div>

        {/* Focused table floating callout bar */}
        {focusedBox && (
          <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#152E96]/95 px-4 py-2.5 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <LocateFixed className="h-4 w-4 shrink-0 text-amber-300" />
              <div className="min-w-0">
                <span className="font-mono-code mr-2 rounded bg-amber-400 px-1.5 py-0.5 text-xs font-extrabold text-slate-950">
                  {focusedBox.mesa}
                </span>
                <span className="truncate text-xs font-bold">
                  {focusedBox.artistNames.join(' • ') || 'RESERVADO'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectTable(focusedBox.mesa)}
              className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-slate-950"
            >
              Detalhes
            </button>
          </div>
        )}
      </div>

      {/* Compact Legend */}
      <div className="surface-card flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border px-3.5 py-2.5 text-[11px] font-semibold">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#FFBA00]" /> Convidado ({GUEST_ARTIST_COUNT})
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-sky-400 bg-[#1E40AF]" /> Expositor
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-yellow-300 bg-[#EC3986]" /> Na minha lista
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-emerald-400" /> Visitado / Gincana
        </span>
        <span className="flex items-center gap-1.5 text-muted">
          <span className="h-3 w-3 rounded bg-slate-700" /> Reservado (E16, N01-02)
        </span>
      </div>
    </div>
  );
}
