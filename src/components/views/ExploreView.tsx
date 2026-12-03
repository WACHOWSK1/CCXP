import { useMemo, useState } from 'react';
import {
  Accessibility,
  AlertTriangle,
  Ban,
  Bookmark,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Gift,
  Image as ImageIcon,
  Info,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Ticket,
  Trophy,
  User,
  Utensils,
  X
} from 'lucide-react';
import {
  ALL_ACTIVATIONS,
  ALL_GUESTS,
  ALL_ORGANIZATIONS,
  CONFIRMED_LANDMARKS,
  EVENT_DAY_LIST,
  FONTES,
  formatDaysShort,
  METADADOS,
  normalizeText,
  PHOTO_PRICING,
  SCHEDULE_ALERTS
} from '../../data/ccxpData';
import {
  GUILDA_ALL_GROUPS,
  GUILDA_MISSIONS,
  GUILDA_OFFICIAL_URL
} from '../../data/guildaMissions';
import {
  getMapPinForActivation,
  getMapPinsForOrg,
  MAP_GROUP_META,
  OFFICIAL_BRING_LIST,
  OFFICIAL_COSPLAY_RULES,
  OFFICIAL_EVENT_TIPS,
  OFFICIAL_PCD_INFO,
  OFFICIAL_PROHIBITED_LIST,
  OFFICIAL_SERVICES_MEZANINO,
  OFFICIAL_SERVICES_TERREO
} from '../../data/map26';
import {
  BOOKING_QUEUE_RULES,
  FOOD_PRICES_SOURCE_URL,
  PAVILION_BUDGET_REFS,
  PAVILION_FOOD_PRICES,
  PRIORITY_FREEBIES,
  WORTH_VISITING_ACTIVATIONS,
  WORTH_VISITING_ORGS
} from '../../data/worthVisiting';
import type { PlannerState } from '../../store/usePlanner';
import type { AccessCategory, ExploreSubTab } from '../../types/ccxp';
import { OfficialVenueMap, type VenuePinFocusTarget } from '../map/OfficialVenueMap';
import { ArtworkPreview } from '../shared/ArtworkPreview';
import type { DetailSelection } from '../shared/DetailSheet';

export type ActivationFilterValue = AccessCategory | 'all' | 'located' | 'worth';

type RulesTab = 'proibido' | 'levar' | 'cosplay' | 'pcd' | 'servicos';

interface ExploreViewProps {
  subTab: ExploreSubTab;
  onChangeSubTab: (t: ExploreSubTab) => void;
  accessFilter: ActivationFilterValue;
  onChangeAccessFilter: (f: ActivationFilterValue) => void;
  planner: PlannerState;
  onToggleSavedActivation: (id: string) => void;
  onToggleDoneActivation: (id: string) => void;
  onToggleSavedOrg: (id: string) => void;
  onToggleChecklist: (id: string) => void;
  onSelectDetail: (sel: DetailSelection) => void;
  onJumpToValleyTable: (mesa: string) => void;
  focusPin: VenuePinFocusTarget | null;
  onClearFocusPin: () => void;
  onJumpToVenuePin: (pinId: number) => void;
  venueMapFullscreen: boolean;
  onOpenVenueMapFullscreen: () => void;
  onCloseVenueMapFullscreen: () => void;
  onOpenOrgFromMapFullscreen: (orgId: string) => void;
}

export function ExploreView({
  subTab,
  onChangeSubTab,
  accessFilter,
  onChangeAccessFilter,
  planner,
  onToggleSavedActivation,
  onToggleDoneActivation,
  onToggleSavedOrg,
  onToggleChecklist,
  onSelectDetail,
  onJumpToValleyTable,
  focusPin,
  onClearFocusPin,
  onJumpToVenuePin,
  venueMapFullscreen,
  onOpenVenueMapFullscreen,
  onCloseVenueMapFullscreen,
  onOpenOrgFromMapFullscreen
}: ExploreViewProps) {
  const [search, setSearch] = useState('');
  const [orgMode, setOrgMode] = useState<'sales' | 'worth' | 'all'>('sales');
  const [guestFilter, setGuestFilter] = useState<'all' | '03' | '04' | '05' | 'valley' | 'paid'>('all');
  const [showGuestArt, setShowGuestArt] = useState(false);
  const [rulesTab, setRulesTab] = useState<RulesTab>('proibido');
  const [fieldGuideTab, setFieldGuideTab] = useState<'brindes' | 'filas'>('brindes');
  const [guildaDayFilter, setGuildaDayFilter] = useState<'all' | '03' | '04' | '05' | '06'>('all');

  const filteredGuildaMissions = useMemo(
    () =>
      guildaDayFilter === 'all'
        ? GUILDA_MISSIONS
        : GUILDA_MISSIONS.filter((m) => m.dayCodes.includes(guildaDayFilter)),
    [guildaDayFilter]
  );

  const worthActCount = useMemo(
    () => ALL_ACTIVATIONS.filter((a) => Boolean(WORTH_VISITING_ACTIVATIONS[a.id])).length,
    []
  );

  const filteredActivations = useMemo(() => {
    const q = normalizeText(search);
    return ALL_ACTIVATIONS.filter((a) => {
      if (accessFilter === 'worth' && !WORTH_VISITING_ACTIVATIONS[a.id]) {
        return false;
      }
      if (accessFilter === 'located' && !a.local && !getMapPinForActivation(a.marca_id, a.titulo)) {
        return false;
      }
      if (
        accessFilter !== 'all' &&
        accessFilter !== 'located' &&
        accessFilter !== 'worth' &&
        a.accessCategory !== accessFilter
      ) {
        return false;
      }
      if (q && !a.searchBlob.includes(q)) return false;
      return true;
    });
  }, [search, accessFilter]);

  const salesOrgCount = useMemo(
    () => ALL_ORGANIZATIONS.filter((o) => o.hasSales).length,
    []
  );

  const worthOrgCount = useMemo(
    () => ALL_ORGANIZATIONS.filter((o) => Boolean(WORTH_VISITING_ORGS[o.id])).length,
    []
  );

  const filteredOrgs = useMemo(() => {
    const q = normalizeText(search);
    return ALL_ORGANIZATIONS.filter((o) => {
      if (orgMode === 'sales' && !o.hasSales) return false;
      if (orgMode === 'worth' && !WORTH_VISITING_ORGS[o.id]) return false;
      if (q && !o.searchBlob.includes(q)) return false;
      return true;
    }).sort((a, b) => {
      const aWorth = WORTH_VISITING_ORGS[a.id] ? 1 : 0;
      const bWorth = WORTH_VISITING_ORGS[b.id] ? 1 : 0;
      if (orgMode !== 'sales' && aWorth !== bWorth) return bWorth - aWorth;
      const aPin = getMapPinsForOrg(a.id).length > 0 ? 1 : 0;
      const bPin = getMapPinsForOrg(b.id).length > 0 ? 1 : 0;
      if (aPin !== bPin) return bPin - aPin;
      if (a.local && !b.local) return -1;
      if (!a.local && b.local) return 1;
      return a.nome.localeCompare(b.nome);
    });
  }, [search, orgMode]);

  const filteredGuests = useMemo(() => {
    const q = normalizeText(search);
    return ALL_GUESTS.filter((g) => {
      if (guestFilter === '03' && !g.datas_confirmadas.includes('2026-12-03')) return false;
      if (guestFilter === '04' && !g.datas_confirmadas.includes('2026-12-04')) return false;
      if (guestFilter === '05' && !g.datas_confirmadas.includes('2026-12-05')) return false;
      if (guestFilter === 'valley' && !g.valleyTable) return false;
      if (guestFilter === 'paid' && !g.photoPricing) return false;
      if (q && !g.searchBlob.includes(q)) return false;
      return true;
    });
  }, [search, guestFilter]);

  const accessBadgeStyle = (cat: AccessCategory) => {
    switch (cat) {
      case 'reserva':
        return 'bg-[#EC3986]/15 text-[#EC3986] border-[#EC3986]/35';
      case 'senhas':
        return 'bg-amber-500/15 text-amber-400 border-amber-400/35';
      case 'validacao':
        return 'bg-purple-500/15 text-purple-300 border-purple-400/35';
      case 'chegada':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-400/35';
      default:
        return 'bg-slate-500/15 text-muted border-slate-500/25';
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3.5 pt-4 pb-8 sm:px-5">
      {/* Sub-navigation pills */}
      <div className="surface-card grid grid-cols-4 gap-1 rounded-2xl border p-1 text-xs font-extrabold">
        {(
          [
            { id: 'ativacoes', label: 'Ativações', icon: Sparkles },
            { id: 'lojas', label: 'Lojas', icon: Store },
            { id: 'convidados', label: 'Convidados', icon: User },
            { id: 'guia', label: 'Guia & Mapa', icon: Info }
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                onChangeSubTab(t.id);
                setSearch('');
              }}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 transition sm:flex-row sm:gap-1.5 ${
                active ? 'bg-[#EC3986] text-white shadow' : 'text-muted hover:text-current'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="text-[11px] sm:text-xs">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ATIVAÇÕES */}
      {subTab === 'ativacoes' && (
        <div className="space-y-3.5">
          <div>
            <h1 className="font-display text-xl font-bold">Ativações, Brindes & Experiências</h1>
            <p className="text-xs text-muted">
              {ALL_ACTIVATIONS.length} experiências mapeadas — toque no Pin para ver no Mapa Oficial CCXP26!
            </p>
          </div>

          <div className="no-scrollbar -mx-3.5 flex gap-2 overflow-x-auto px-3.5 sm:mx-0 sm:px-0">
            {(
              [
                { id: 'all', label: `Todas (${ALL_ACTIVATIONS.length})` },
                { id: 'worth', label: `Vale a visita (${worthActCount})` },
                { id: 'reserva', label: 'Reserva / QR / App' },
                { id: 'senhas', label: 'Distribuição de Senhas' },
                { id: 'chegada', label: 'Ordem de Chegada' },
                { id: 'validacao', label: 'Guildas & Gincana' },
                { id: 'located', label: 'Com Pin / Local' }
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onChangeAccessFilter(f.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                  accessFilter === f.id
                    ? f.id === 'worth'
                      ? 'bg-amber-400 text-slate-950 shadow'
                      : 'bg-sky-400 text-slate-950'
                    : f.id === 'worth'
                      ? 'surface-card border border-amber-400/40 text-amber-400 hover:bg-amber-500/10'
                      : 'surface-card border text-muted hover:text-current'
                }`}
              >
                {f.id === 'worth' && <Flame className="h-3.5 w-3.5 fill-current" />}
                {f.label}
              </button>
            ))}
          </div>

          <div className="surface-card flex items-center gap-2 rounded-2xl border px-3.5 py-2.5">
            <Search className="h-4 w-4 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar Harry Potter, One Piece, Capcom, brinde, escape room..."
              className="w-full bg-transparent text-xs font-medium outline-none placeholder:text-slate-500 sm:text-sm"
            />
            {search && (
              <button type="button" onClick={() => setSearch('')}>
                <X className="h-4 w-4 text-muted" />
              </button>
            )}
          </div>

          <div className="text-xs font-semibold text-muted">{filteredActivations.length} ativações encontradas</div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {filteredActivations.map((act) => {
              const saved = planner.savedActivations.includes(act.id);
              const done = planner.doneActivations.includes(act.id);
              const mapPin = getMapPinForActivation(act.marca_id, act.titulo);
              const worth = WORTH_VISITING_ACTIVATIONS[act.id];
              return (
                <div
                  key={act.id}
                  className={`surface-card flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border p-4 transition ${
                    done
                      ? 'border-emerald-400/35 opacity-70'
                      : worth
                        ? 'border-amber-400/40'
                        : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDetail({ type: 'activation', id: act.id })}
                    className="text-left"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-extrabold tracking-wide text-sky-400 uppercase">
                          {act.marca}
                        </span>
                        {worth && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-400">
                            <Flame className="h-2.5 w-2.5 fill-current" /> Vale a visita
                          </span>
                        )}
                      </div>
                      {act.acesso && (
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${accessBadgeStyle(act.accessCategory)}`}>
                          {act.acesso}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-sm font-extrabold leading-snug">{act.titulo}</h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {act.descricao || act.resumo}
                    </p>
                    {(act.local || act.local_relacionado || act.horarios.length > 0) && (
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold">
                        {(act.local || act.local_relacionado) && (
                          <span className="flex items-center gap-1 text-amber-400">
                            <MapPin className="h-3 w-3" />{' '}
                            {[act.local, act.local_relacionado].filter(Boolean).join(' • ')}
                          </span>
                        )}
                        {act.horarios.length > 0 && (
                          <span className="font-mono-code flex items-center gap-1 text-muted">
                            <Clock className="h-3 w-3" /> {act.horarios.slice(0, 3).join(' · ')}
                          </span>
                        )}
                      </div>
                    )}
                  </button>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-500/15 pt-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {mapPin && (
                        <button
                          type="button"
                          onClick={() => onJumpToVenuePin(mapPin.id)}
                          style={{ backgroundColor: MAP_GROUP_META[mapPin.group].color }}
                          className="font-mono-code inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black text-white shadow-sm hover:brightness-110"
                        >
                          <MapPin className="h-2.5 w-2.5" /> Pin {mapPin.id}
                        </button>
                      )}
                      {act.datas_confirmadas.length > 0 ? (
                        <span className="rounded-md bg-slate-500/15 px-2 py-0.5 text-[10px] font-bold text-muted">
                          {formatDaysShort(act.datas_confirmadas)}
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-muted">Na edição</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleSavedActivation(act.id)}
                        className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                          saved ? 'bg-[#EC3986] text-white' : 'surface-subtle border text-muted'
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                        {saved ? 'Salvo' : 'Salvar'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleDoneActivation(act.id)}
                        className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
                          done ? 'bg-emerald-400 text-slate-950' : 'surface-subtle border text-muted'
                        }`}
                        aria-label="Marcar como concluída"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: LOJAS & MARCAS */}
      {subTab === 'lojas' && (
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="font-display text-xl font-bold">Lojas, Editoras & Expositores</h1>
              <p className="text-xs text-muted">
                {salesOrgCount} pontos com venda documentada + diretório completo de {ALL_ORGANIZATIONS.length} marcas com descrições e nº no mapa.
              </p>
            </div>
            <div className="surface-subtle flex flex-wrap rounded-xl border p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setOrgMode('sales')}
                className={`rounded-lg px-2.5 py-1.5 transition ${
                  orgMode === 'sales' ? 'bg-emerald-400 text-slate-950' : 'text-muted'
                }`}
              >
                Lojas ({salesOrgCount})
              </button>
              <button
                type="button"
                onClick={() => setOrgMode('worth')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
                  orgMode === 'worth' ? 'bg-amber-400 text-slate-950' : 'text-amber-400'
                }`}
              >
                <Flame className="h-3 w-3 fill-current" /> Vale a visita ({worthOrgCount})
              </button>
              <button
                type="button"
                onClick={() => setOrgMode('all')}
                className={`rounded-lg px-2.5 py-1.5 transition ${
                  orgMode === 'all' ? 'bg-sky-400 text-slate-950' : 'text-muted'
                }`}
              >
                Todas ({ALL_ORGANIZATIONS.length})
              </button>
            </div>
          </div>

          <div className="surface-card flex items-center gap-2 rounded-2xl border px-3.5 py-2.5">
            <Search className="h-4 w-4 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar Panini, Iron Studios, Funko, Piticas, editora, comida..."
              className="w-full bg-transparent text-xs font-medium outline-none placeholder:text-slate-500 sm:text-sm"
            />
            {search && (
              <button type="button" onClick={() => setSearch('')}>
                <X className="h-4 w-4 text-muted" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {filteredOrgs.map((org) => {
              const saved = planner.savedOrgs.includes(org.id);
              const pins = getMapPinsForOrg(org.id);
              const worth = WORTH_VISITING_ORGS[org.id];
              return (
                <div
                  key={org.id}
                  className={`surface-card flex min-w-0 items-start justify-between gap-3 overflow-hidden rounded-2xl border p-4 ${
                    worth ? 'border-amber-400/40' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onSelectDetail({ type: 'org', id: org.id })}
                      className="w-full text-left"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="surface-subtle rounded-md border px-2 py-0.5 text-[10px] font-bold text-muted">
                          {org.categoria}
                        </span>
                        {worth && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-400">
                            <Flame className="h-2.5 w-2.5 fill-current" /> Vale a visita
                          </span>
                        )}
                        {org.hasSales && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-emerald-400">
                            <ShoppingBag className="h-2.5 w-2.5" /> Loja / Venda
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-sm font-extrabold">{org.nome}</h3>
                      {org.local && (
                        <div className="mt-0.5 flex items-center gap-1 text-xs font-bold text-sky-400">
                          <MapPin className="h-3 w-3" /> {org.local}
                        </div>
                      )}
                      {org.descricao && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                          {org.descricao}
                        </p>
                      )}
                    </button>

                    {pins.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {pins.slice(0, 3).map((pin) => (
                          <button
                            key={pin.id}
                            type="button"
                            onClick={() => onJumpToVenuePin(pin.id)}
                            style={{ backgroundColor: MAP_GROUP_META[pin.group].color }}
                            className="font-mono-code inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black text-white shadow-sm hover:brightness-110"
                          >
                            <MapPin className="h-2.5 w-2.5" /> Mapa Nº {pin.id}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSavedOrg(org.id)}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                      saved ? 'bg-[#EC3986] text-white' : 'surface-subtle border text-muted'
                    }`}
                    aria-label="Salvar loja"
                  >
                    <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                  </button>
                </div>
              );
            })}
            {filteredOrgs.length === 0 && (
              <div className="surface-card col-span-full rounded-2xl border py-8 text-center text-xs">
                <p className="font-bold">
                  Nenhum resultado em {orgMode === 'sales' ? 'Lojas com venda' : orgMode === 'worth' ? 'Vale a visita' : 'Todas as marcas'}
                  {search ? ` para “${search}”` : ''}.
                </p>
                {orgMode !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setOrgMode('all')}
                    className="mt-2.5 inline-flex items-center gap-1 rounded-xl bg-sky-400 px-3.5 py-2 text-xs font-extrabold text-slate-950"
                  >
                    Buscar em todas as {ALL_ORGANIZATIONS.length} marcas e estandes
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CONVIDADOS */}
      {subTab === 'convidados' && (
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="font-display text-xl font-bold">Convidados & Talentos ({ALL_GUESTS.length})</h1>
              <p className="text-xs text-muted">
                Toque em qualquer convidado para ver descrição, referência visual, painéis, mesa do Valley e valores.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowGuestArt((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition ${
                showGuestArt
                  ? 'bg-sky-400 text-slate-950'
                  : 'surface-card border text-muted hover:text-current'
              }`}
              title="Exibe miniaturas externas direto dos servidores da CCXP (0 bytes de banda na hospedagem)"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              {showGuestArt ? 'Miniaturas: ON' : 'Ver miniaturas (Wi-Fi)'}
            </button>
          </div>

          <div className="no-scrollbar -mx-3.5 flex gap-2 overflow-x-auto px-3.5 sm:mx-0 sm:px-0">
            {(
              [
                { id: 'all', label: `Todos (${ALL_GUESTS.length})` },
                { id: '03', label: 'Quinta 03/12' },
                { id: '04', label: 'Sexta 04/12' },
                { id: '05', label: 'Sábado 05/12' },
                { id: 'valley', label: 'Com Mesa no Valley' },
                { id: 'paid', label: 'Foto & Autógrafo Pago' }
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setGuestFilter(f.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                  guestFilter === f.id
                    ? 'bg-[#EC3986] text-white'
                    : 'surface-card border text-muted hover:text-current'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="surface-card flex items-center gap-2 rounded-2xl border px-3.5 py-2.5">
            <Search className="h-4 w-4 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar Stallone, Elijah Wood, obra (ex: Tulsa King, Punpun), dubladores..."
              className="w-full bg-transparent text-xs font-medium outline-none placeholder:text-slate-500 sm:text-sm"
            />
            {search && (
              <button type="button" onClick={() => setSearch('')}>
                <X className="h-4 w-4 text-muted" />
              </button>
            )}
          </div>

          <div className="text-xs font-semibold text-muted">{filteredGuests.length} convidados encontrados</div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGuests.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onSelectDetail({ type: 'guest', id: g.id })}
                className="surface-card flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border p-3.5 text-left transition hover:border-[#EC3986]/50"
              >
                <div className="flex items-start gap-2.5">
                  {showGuestArt && <ArtworkPreview artwork={g.imagem_trabalho} subjectName={g.nome} compact />}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex gap-1">
                        {g.datas_confirmadas.map((d) => (
                          <span
                            key={d}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              d === '2026-12-03'
                                ? 'bg-amber-400/20 text-amber-400'
                                : d === '2026-12-04'
                                  ? 'bg-sky-400/20 text-sky-400'
                                  : 'bg-[#EC3986]/20 text-[#EC3986]'
                            }`}
                          >
                            {d.slice(8)}/12
                          </span>
                        ))}
                      </div>
                      {g.valleyTable && (
                        <span className="font-mono-code rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                          {g.valleyTable}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-sm font-extrabold">{g.nome}</h3>
                    {g.descricao ? (
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-muted">
                        {g.descricao}
                      </p>
                    ) : (
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                        {g.locais.slice(0, 2).join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-slate-500/15 pt-2 text-[11px] font-semibold text-muted">
                  <span>
                    {g.sessionIds.length > 0
                      ? `${g.sessionIds.length} sessão(ões)`
                      : g.valleyTable
                        ? 'Artists’ Valley'
                        : 'Line-up oficial'}
                  </span>
                  {g.photoPricing ? (
                    <span className="font-extrabold text-amber-400">Foto/Autógrafo R$</span>
                  ) : g.imagem_trabalho ? (
                    <span className="text-[10px] font-bold text-sky-400">Ver obra →</span>
                  ) : null}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: GUIA PRÁTICO, MAPA OFICIAL CCXP26, REGRAS & PREÇOS */}
      {subTab === 'guia' && (
        <div className="space-y-5">
          {/* Interactive Official CCXP26 Pavilion Map (88 Pins!) */}
          <OfficialVenueMap
            focusPin={focusPin}
            onClearFocus={onClearFocusPin}
            onSelectDetail={onSelectDetail}
            onJumpToValleyTable={onJumpToValleyTable}
            isFullscreen={venueMapFullscreen}
            onOpenFullscreen={onOpenVenueMapFullscreen}
            onCloseFullscreen={onCloseVenueMapFullscreen}
            onOpenOrgFromFullscreen={onOpenOrgFromMapFullscreen}
          />

          {/* Field Guide Post-Day 1 (03/12 evening): Priority Freebies & Booking/Queue Rules */}
          <section className="surface-card rounded-3xl border border-amber-400/25 p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-black text-amber-400 uppercase">
                    <Flame className="h-3 w-3 fill-current" /> Pós-Dia 1 • 04 e 05/12
                  </span>
                  <span className="text-[11px] font-bold text-muted">Conferido em 03/12 às 19h34</span>
                </div>
                <h2 className="font-display mt-1 text-lg font-bold">Guia Rápido: Melhores Brindes & Regras de Fila</h2>
                <p className="mt-0.5 text-xs text-muted">
                  Top 3 paradas indicadas: <strong>Vought Rising (Pin 53)</strong>, <strong>Duna (Pin 60)</strong> e <strong>Artists’ Valley</strong>.
                </p>
              </div>
              <div className="surface-subtle flex rounded-xl border p-0.5 text-xs font-extrabold">
                <button
                  type="button"
                  onClick={() => setFieldGuideTab('brindes')}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 transition ${
                    fieldGuideTab === 'brindes' ? 'bg-amber-400 text-slate-950 shadow' : 'text-muted hover:text-current'
                  }`}
                >
                  <Gift className="h-3.5 w-3.5" /> Top 10 Brindes
                </button>
                <button
                  type="button"
                  onClick={() => setFieldGuideTab('filas')}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 transition ${
                    fieldGuideTab === 'filas' ? 'bg-[#EC3986] text-white shadow' : 'text-muted hover:text-current'
                  }`}
                >
                  <Ticket className="h-3.5 w-3.5" /> Reservas & Filas
                </button>
              </div>
            </div>

            {fieldGuideTab === 'brindes' ? (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PRIORITY_FREEBIES.map((fb, idx) => (
                  <div
                    key={fb.id}
                    className="surface-subtle flex min-w-0 flex-col justify-between rounded-2xl border p-3 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDetail(fb.target)}
                      className="text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-amber-400">
                          #{idx + 1} · {fb.spot}
                        </span>
                        <span className="shrink-0 text-[10px] font-bold text-sky-400">Abrir →</span>
                      </div>
                      <div className="mt-0.5 text-sm font-extrabold leading-snug">{fb.gift}</div>
                      <p className="mt-1 leading-relaxed text-muted">{fb.howToGet}</p>
                    </button>
                    {fb.pinId ? (
                      <div className="mt-2 flex justify-end border-t border-slate-500/15 pt-1.5">
                        <button
                          type="button"
                          onClick={() => onJumpToVenuePin(fb.pinId!)}
                          className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#EC3986] hover:underline"
                        >
                          <MapPin className="h-3 w-3" /> Ver Pin {fb.pinId} no mapa ↑
                        </button>
                      </div>
                    ) : fb.id === 'fb-absolute' ? (
                      <div className="mt-2 flex justify-end border-t border-slate-500/15 pt-1.5">
                        <button
                          type="button"
                          onClick={() => onJumpToValleyTable('F01-02')}
                          className="inline-flex items-center gap-1 text-[11px] font-extrabold text-sky-400 hover:underline"
                        >
                          <MapPin className="h-3 w-3" /> Abrir Mapa do Valley →
                        </button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {BOOKING_QUEUE_RULES.map((qr) => (
                  <div
                    key={qr.id}
                    className="surface-subtle flex min-w-0 flex-col justify-between rounded-2xl border p-3 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDetail(qr.target)}
                      className="text-left"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-sm font-extrabold">{qr.spot}</span>
                        <span className="rounded-full bg-[#EC3986]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#EC3986]">
                          {qr.mode}
                        </span>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-muted">{qr.details}</p>
                    </button>
                    {qr.pinId && (
                      <div className="mt-2 flex justify-end border-t border-slate-500/15 pt-1.5">
                        <button
                          type="button"
                          onClick={() => onJumpToVenuePin(qr.pinId!)}
                          className="inline-flex items-center gap-1 text-[11px] font-extrabold text-sky-400 hover:underline"
                        >
                          <MapPin className="h-3 w-3" /> Ver Pin {qr.pinId} no mapa ↑
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Official CCXP26 Rules & Survival Guide (Transcribed cleanly from official CCXP26 cards!) */}
          <section className="surface-card rounded-3xl border p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold">Manual Oficial de Regras CCXP26</h2>
                <p className="mt-0.5 text-xs text-muted">
                  Orientações oficiais publicadas pela CCXP — confira antes de arrumar a mochila!
                </p>
              </div>
              <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-[10px] font-black text-rose-400 uppercase">
                Squeeze proibida!
              </span>
            </div>

            <div className="no-scrollbar mt-3 -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
              {(
                [
                  { id: 'proibido', label: 'O que NÃO levar', icon: Ban },
                  { id: 'levar', label: 'O que levar', icon: ShieldCheck },
                  { id: 'cosplay', label: 'Cosplay', icon: Sparkles },
                  { id: 'pcd', label: 'PCD & Acesso', icon: Accessibility },
                  { id: 'servicos', label: 'Serviços & Dicas', icon: Info }
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = rulesTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setRulesTab(t.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                      active
                        ? t.id === 'proibido'
                          ? 'bg-rose-500 text-white shadow'
                          : 'bg-sky-400 text-slate-950 shadow'
                        : 'surface-subtle border text-muted hover:text-current'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3">
              {rulesTab === 'proibido' && (
                <div className="space-y-3">
                  <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <div>
                      <div className="font-extrabold text-rose-400 uppercase">
                        Atenção Crítica na Revista de Entrada
                      </div>
                      <p className="mt-0.5 leading-relaxed opacity-95">
                        <strong>NÃO há guarda-volumes para itens barrados na revista!</strong> Deixe em casa{' '}
                        <strong>squeezes</strong>, <strong>tupperware/potes rígidos</strong>,{' '}
                        <strong>guarda-chuva</strong> e <strong>tripé/pau de selfie</strong> para não precisar descartar na porta.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {OFFICIAL_PROHIBITED_LIST.map((item) => (
                      <div
                        key={item}
                        className="surface-subtle flex items-start gap-2 rounded-xl border border-rose-500/15 px-3 py-2 text-xs"
                      >
                        <Ban className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {rulesTab === 'levar' && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {OFFICIAL_BRING_LIST.map((item) => (
                    <div key={item.title} className="surface-subtle rounded-2xl border p-3 text-xs">
                      <div className="font-extrabold">{item.title}</div>
                      <p className="mt-0.5 leading-relaxed text-muted">{item.note}</p>
                    </div>
                  ))}
                </div>
              )}

              {rulesTab === 'cosplay' && (
                <div className="space-y-2">
                  {OFFICIAL_COSPLAY_RULES.map((rule) => (
                    <div key={rule} className="surface-subtle flex items-start gap-2.5 rounded-xl border p-3 text-xs">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-400" />
                      <span className="leading-relaxed">{rule}</span>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => onJumpToVenuePin(7)}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-extrabold text-white"
                  >
                    <MapPin className="h-3.5 w-3.5" /> Localizar Camarins Cosplay / Coshelp (Pin 7)
                  </button>
                </div>
              )}

              {rulesTab === 'pcd' && (
                <div className="space-y-2">
                  {OFFICIAL_PCD_INFO.map((info) => (
                    <div key={info} className="surface-subtle flex items-start gap-2.5 rounded-xl border p-3 text-xs">
                      <Accessibility className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                      <span className="leading-relaxed">{info}</span>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => onJumpToVenuePin(3)}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-extrabold text-slate-950"
                  >
                    <MapPin className="h-3.5 w-3.5" /> Localizar Entrada Preferencial (Pin 3)
                  </button>
                </div>
              )}

              {rulesTab === 'servicos' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="surface-subtle rounded-2xl border p-3.5 text-xs">
                      <div className="font-extrabold text-sky-400 uppercase">Piso Térreo</div>
                      <ul className="mt-2 space-y-1 text-muted">
                        {OFFICIAL_SERVICES_TERREO.map((s) => (
                          <li key={s}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="surface-subtle rounded-2xl border border-violet-400/30 p-3.5 text-xs">
                      <div className="font-extrabold text-violet-400 uppercase">Mezanino (Portão 4)</div>
                      <ul className="mt-2 space-y-1 text-muted">
                        {OFFICIAL_SERVICES_MEZANINO.map((s) => (
                          <li key={s}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="surface-subtle rounded-2xl border p-3.5 text-xs">
                    <div className="font-extrabold text-amber-400 uppercase">Dicas Durante o Evento</div>
                    <ul className="mt-2 space-y-1.5 text-muted">
                      {OFFICIAL_EVENT_TIPS.map((t) => (
                        <li key={t}>• {t}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Official Guilda CCXP Missions (NOVOS_02) */}
          <section className="surface-card rounded-3xl border p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-black text-amber-400 uppercase">
                    <Trophy className="h-3 w-3" /> Guilda CCXP • 03 a 06/12
                  </span>
                  <span className="text-[11px] font-bold text-muted">9 comunidades • 8 missões oficiais</span>
                </div>
                <h2 className="font-display mt-1 text-lg font-bold">Missões Oficiais da Guilda CCXP</h2>
                <p className="mt-0.5 text-xs text-muted">
                  Complete os desafios pelo pavilhão e valide no Ponto de Encontro da Guilda (Magic Market • Pin 9) para retirar brindes, fitas e prêmios colecionáveis.
                </p>
              </div>
              <a
                href={GUILDA_OFFICIAL_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#EC3986] px-3 py-2 text-xs font-extrabold text-white"
              >
                Site da Guilda <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* 9 Guilda Communities Pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {GUILDA_ALL_GROUPS.map((g) => (
                <span
                  key={g.name}
                  className="surface-subtle inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold"
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: g.color }} />
                  {g.name}
                </span>
              ))}
            </div>

            {/* Day Filter Pills */}
            <div className="no-scrollbar mt-3 -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
              {(
                [
                  { id: 'all', label: `Todas (${GUILDA_MISSIONS.length})` },
                  { id: '03', label: 'Qui 03/12' },
                  { id: '04', label: 'Sex 04/12' },
                  { id: '05', label: 'Sáb 05/12' },
                  { id: '06', label: 'Dom 06/12' }
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setGuildaDayFilter(d.id)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                    guildaDayFilter === d.id
                      ? 'bg-amber-400 text-slate-950 shadow'
                      : 'surface-subtle border text-muted hover:text-current'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filteredGuildaMissions.map((m) => {
                const primaryActId =
                  m.id === 'gm-trilha-heroi'
                    ? guildaDayFilter === '04'
                      ? m.activationIds[1]
                      : guildaDayFilter === '05'
                        ? m.activationIds[2]
                        : m.activationIds[0]
                    : m.activationIds[0];
                const isSaved = primaryActId ? planner.savedActivations.includes(primaryActId) : false;
                const isDone = primaryActId ? planner.doneActivations.includes(primaryActId) : false;
                return (
                  <div
                    key={m.id}
                    className={`surface-subtle flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border p-3.5 transition ${
                      isDone ? 'border-emerald-400/40 opacity-75' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => primaryActId && onSelectDetail({ type: 'activation', id: primaryActId })}
                      className="text-left"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: m.accentColor }}
                          />
                          Guilda {m.guild}
                        </span>
                        <span className="rounded-full bg-slate-500/15 px-2 py-0.5 text-[10px] font-extrabold text-sky-400">
                          {m.daysLabel}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-extrabold leading-snug">{m.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{m.summary}</p>
                      <p className="mt-1.5 text-[11px] font-bold text-amber-400">{m.rewardHint}</p>
                    </button>

                    {m.id === 'gm-trilha-heroi' && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {[
                          { label: 'Dia 1 (03/12)', id: m.activationIds[0] },
                          { label: 'Dia 2 (04/12)', id: m.activationIds[1] },
                          { label: 'Dia 3 (05/12)', id: m.activationIds[2] }
                        ].map((step) => (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => onSelectDetail({ type: 'activation', id: step.id })}
                            className="surface-card rounded-lg border px-2 py-0.5 text-[10px] font-bold text-sky-400 hover:border-sky-400"
                          >
                            {step.label}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-500/15 pt-2">
                      <span className="text-[10px] font-semibold text-muted">
                        {m.validationHint}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {m.id === 'gm-caca-artes' && (
                          <button
                            type="button"
                            onClick={() => onJumpToValleyTable('F01-02')}
                            className="rounded-lg bg-[#152E96] px-2 py-1 text-[10px] font-extrabold text-white"
                          >
                            Mapa Valley
                          </button>
                        )}
                        {primaryActId && (
                          <>
                            <button
                              type="button"
                              onClick={() => onToggleSavedActivation(primaryActId)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-extrabold transition ${
                                isSaved
                                  ? 'bg-[#EC3986] text-white'
                                  : 'surface-card border text-muted hover:text-current'
                              }`}
                            >
                              <Bookmark className={`h-3 w-3 ${isSaved ? 'fill-current' : ''}`} />
                              {isSaved ? 'Salva' : 'Salvar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleDoneActivation(primaryActId)}
                              className={`flex h-6 w-6 items-center justify-center rounded-lg transition ${
                                isDone
                                  ? 'bg-emerald-400 text-slate-950'
                                  : 'surface-card border text-muted hover:border-emerald-400'
                              }`}
                              aria-label="Marcar missão como concluída"
                              title={isDone ? 'Concluída' : 'Marcar Já fiz'}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onJumpToVenuePin(9)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-extrabold text-white"
              >
                <MapPin className="h-3.5 w-3.5" /> Localizar Magic Market / Guilda (Pin 9)
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeSubTab('ativacoes');
                  onChangeAccessFilter('validacao');
                }}
                className="surface-subtle rounded-xl border px-3.5 py-2 text-xs font-extrabold text-sky-400"
              >
                Ver todas na aba Ativações →
              </button>
            </div>
          </section>

          {/* Venue & Opening Hours */}
          <section className="surface-card rounded-3xl border p-5">
            <h1 className="font-display text-xl font-bold">Localização, Acesso & Horários</h1>
            <p className="mt-1 text-sm text-muted">{METADADOS.local}</p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {EVENT_DAY_LIST.map((day) => (
                <div
                  key={day.id}
                  className={`surface-subtle rounded-2xl border p-3.5 ${day.accentBorderClass}`}
                >
                  <div className={`text-xs font-black uppercase ${day.accentTextClass}`}>
                    {day.fullLabel}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-muted">Público Geral</span>
                    <span className="font-mono-code font-extrabold">{day.open} às {day.close}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <span className="text-muted">Entrada Epic Pass</span>
                    <span className="font-mono-code font-extrabold text-amber-400">A partir das {day.epicOpen}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href="https://www.google.com/maps/search/?api=1&query=S%C3%A3o+Paulo+Expo+Rodovia+dos+Imigrantes+km+1.5"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-3.5 py-2 text-xs font-extrabold text-slate-950"
              >
                <Navigation className="h-3.5 w-3.5" /> Abrir no Google Maps
              </a>
              <a
                href="https://waze.com/ul?q=S%C3%A3o%20Paulo%20Expo"
                target="_blank"
                rel="noreferrer"
                className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold"
              >
                <MapPin className="h-3.5 w-3.5 text-[#EC3986]" /> Abrir no Waze
              </a>
              <button
                type="button"
                onClick={() => onJumpToVenuePin(5)}
                className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold text-sky-400"
              >
                <MapPin className="h-3.5 w-3.5" /> Transfer Metrô (Pin 5)
              </button>
              <a
                href="https://ccxp.com.br/app-ccxp/"
                target="_blank"
                rel="noreferrer"
                className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold text-muted hover:text-current"
              >
                App oficial CCXP <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>

          {/* Confirmed CCXP26 Booth Coordinates */}
          <section className="surface-card rounded-3xl border p-5">
            <h2 className="font-display text-lg font-bold">Pontos de Referência Rápida na CCXP26</h2>
            <p className="mt-0.5 text-xs text-muted">
              Toque em qualquer card para abrir a marca ou no Pin para centralizar no mapa oficial:
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {CONFIRMED_LANDMARKS.map((lm) => (
                <div
                  key={lm.name}
                  className="surface-subtle flex flex-col justify-between rounded-2xl border p-3.5"
                >
                  <button
                    type="button"
                    onClick={() => lm.orgId && onSelectDetail({ type: 'org', id: lm.orgId })}
                    className="text-left"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-extrabold">{lm.name}</span>
                      <span className="font-mono-code rounded-lg bg-sky-400/15 px-2 py-0.5 text-[11px] font-bold text-sky-400">
                        {lm.location}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{lm.details}</p>
                  </button>
                  {lm.mapPinId && (
                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onJumpToVenuePin(lm.mapPinId!)}
                        className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#EC3986] hover:underline"
                      >
                        <MapPin className="h-3 w-3" /> Ver Pin {lm.mapPinId} no mapa ↑
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Pavilion Food Prices Reference (02/12 Spoiler Night survey) */}
          <section className="surface-card rounded-3xl border p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display flex items-center gap-2 text-lg font-bold">
                  <Utensils className="h-5 w-5 text-amber-400" /> Preços de Alimentação no Pavilhão
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Referência dos cardápios fotografados em 02/12 (Repórter Geek). Dica: leve garrafa plástica (não squeeze) para os pontos gratuitos de hidratação!
                </p>
              </div>
              <a
                href={FOOD_PRICES_SOURCE_URL}
                target="_blank"
                rel="noreferrer"
                className="surface-subtle inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold text-sky-400 hover:border-sky-400"
              >
                Cardápios completos <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {PAVILION_BUDGET_REFS.map((b) => (
                <div key={b.label} className="surface-subtle rounded-2xl border p-2.5 text-center">
                  <div className="text-[10px] font-extrabold tracking-wide text-muted uppercase">
                    {b.label}
                  </div>
                  <div className="font-mono-code mt-0.5 text-base font-black text-amber-400">
                    {b.total}
                  </div>
                  <div className="mt-0.5 text-[10px] leading-tight text-muted">{b.combo}</div>
                </div>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PAVILION_FOOD_PRICES.map((row) => (
                <div
                  key={`${row.vendor}-${row.item}`}
                  className="surface-subtle flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 font-extrabold">
                      <span>{row.vendor}</span>
                      {row.pinId && (
                        <button
                          type="button"
                          onClick={() => onJumpToVenuePin(row.pinId!)}
                          className="font-mono-code rounded-full bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-black text-sky-400 hover:bg-sky-500/30"
                        >
                          Pin {row.pinId}
                        </button>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-muted">{row.item}</div>
                  </div>
                  <span className="font-mono-code shrink-0 text-sm font-black text-amber-400">
                    {row.price}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Paid Photos & Autographs Pricing + Free Rules */}
          <section className="surface-card rounded-3xl border p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold">Fotos & Autógrafos — Preços e Regras</h2>
                <p className="text-xs text-muted">
                  Creators & Universe e Todd McFarlane são gratuitos (com reserva individual). Talentos internacionais abaixo têm venda via Mundo Ticket.
                </p>
              </div>
              <a
                href="https://mundo-ticket.com/events/ccxp26?tab=experiences"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950"
              >
                <Ticket className="h-3.5 w-3.5" /> Reservar na Mundo Ticket <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PHOTO_PRICING.map((p) => (
                <div key={p.sessao} className="surface-subtle rounded-2xl border p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold">{p.sessao}</span>
                    <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-400">
                      {formatDaysShort(p.datas_confirmadas)}
                    </span>
                  </div>
                  {p.descricao && (
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">{p.descricao}</p>
                  )}
                  <div className="mt-2 space-y-1 text-xs">
                    {Object.entries(p.valores_divulgados).map(([mode, price]) => (
                      <div key={mode} className="flex items-center justify-between gap-2">
                        <span className="text-muted">{mode}</span>
                        <span className="font-mono-code font-extrabold text-amber-400">{price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Schedule Alerts */}
          <section className="surface-card rounded-3xl border p-5">
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-amber-400">
              <AlertTriangle className="h-5 w-5" /> Avisos Importantes da Grade ({SCHEDULE_ALERTS.length})
            </h2>
            <div className="mt-3 space-y-2.5">
              {SCHEDULE_ALERTS.map((a) => (
                <div key={a.id} className="surface-subtle rounded-2xl border border-amber-400/20 p-3.5 text-xs">
                  <div className="font-extrabold">{a.title}</div>
                  <div className="text-[11px] font-bold text-amber-400">{a.day}</div>
                  <p className="mt-1 leading-relaxed text-muted">{a.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Survival Packing Checklist */}
          <section className="surface-card rounded-3xl border p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Checklist de Sobrevivência CCXP26</h2>
              <span className="font-mono-code text-xs font-extrabold text-emerald-400">
                {planner.checklist.filter((c) => c.done).length}/{planner.checklist.length}
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {planner.checklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleChecklist(item.id)}
                  className={`surface-subtle flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${
                    item.done ? 'border-emerald-400/35 opacity-70' : ''
                  }`}
                >
                  <CheckCircle2
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      item.done ? 'fill-emerald-400 text-slate-950' : 'text-muted'
                    }`}
                  />
                  <div>
                    <div className={`text-xs font-extrabold sm:text-sm ${item.done ? 'line-through' : ''}`}>
                      {item.label}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted">{item.tip}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Data Sources Footer */}
          <details className="surface-card rounded-2xl border p-4 text-xs">
            <summary className="cursor-pointer font-extrabold">
              Fontes e data da base ({METADADOS.versao} • {Object.keys(FONTES).length} fontes consultadas)
            </summary>
            <p className="mt-2 leading-relaxed text-muted">
              Base unificada de 03, 04 e 05/12/2026 com descrições completas, {ALL_GUESTS.length} convidados, {ALL_ORGANIZATIONS.length} lojas e marcas, mapa oficial CCXP26 (88 pontos numerados), regras oficiais de entrada e referências visuais externas dos artistas. Sujeito a alterações de última hora pela organização.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {Object.entries(FONTES)
                .sort((a, b) => (b[1].consultado_em || '').localeCompare(a[1].consultado_em || ''))
                .slice(0, 20)
                .map(([key, info]) => (
                  <a
                    key={key}
                    href={info.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-sky-400 hover:underline"
                  >
                    <span className="truncate">{info.titulo}</span>
                    <span className="flex shrink-0 items-center gap-1 text-[10px] text-muted">
                      {info.consultado_em ? info.consultado_em.slice(5).split('-').reverse().join('/') : ''}
                      <ExternalLink className="h-3 w-3" />
                    </span>
                  </a>
                ))}
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
