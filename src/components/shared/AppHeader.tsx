import { Download, Moon, Search, Sun, WifiOff } from 'lucide-react';
import { EVENT_DAY_LIST } from '../../data/ccxpData';
import type { EventDayId } from '../../types/ccxp';

interface AppHeaderProps {
  selectedDay: EventDayId;
  onSelectDay: (day: EventDayId) => void;
  onOpenSearch: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  isInstalled: boolean;
  isOnline: boolean;
  onTriggerInstall: () => void;
  onGoHome: () => void;
}

export function AppHeader({
  selectedDay,
  onSelectDay,
  onOpenSearch,
  theme,
  onToggleTheme,
  isInstalled,
  isOnline,
  onTriggerInstall,
  onGoHome
}: AppHeaderProps) {
  return (
    <header className="surface-header sticky top-0 z-40 border-b backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        {/* Official CCXP26 wordmark */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EC3986]"
          aria-label="Ir para o início do Guia CCXP26"
        >
          <div className="flex items-center rounded-lg bg-[#07080F] px-2 py-1 ring-1 ring-white/10">
            <img
              src="/assets/ccxp26-wordmark.png"
              alt="CCXP26"
              className="h-5 w-auto sm:h-6"
            />
          </div>
          <span className="hidden text-xs font-semibold tracking-wider text-muted uppercase sm:inline">
            Guia Rápido
          </span>
        </button>

        {/* Compact Day Switcher always accessible */}
        <div
          className="surface-subtle flex items-center rounded-full border p-0.5 text-xs font-bold"
          role="tablist"
          aria-label="Dia do evento"
        >
          {EVENT_DAY_LIST.map((day) => {
            const active = selectedDay === day.id;
            const activeStyle =
              day.id === '2026-12-04'
                ? 'bg-sky-400 text-slate-950 shadow-sm shadow-sky-400/30'
                : 'bg-[#EC3986] text-white shadow-sm shadow-[#EC3986]/30';
            return (
              <button
                key={day.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectDay(day.id)}
                className={`rounded-full px-2.5 py-1 transition-all sm:px-3.5 ${
                  active ? activeStyle : 'text-muted hover:text-current'
                }`}
              >
                {day.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Utility Actions */}
        <div className="flex items-center gap-1.5">
          {!isOnline && (
            <span
              title="Modo Offline ativo — todos os dados seguem disponíveis"
              className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-400 ring-1 ring-amber-400/30"
            >
              <WifiOff className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Offline</span>
            </span>
          )}

          <button
            type="button"
            onClick={onOpenSearch}
            className="surface-subtle flex h-9 w-9 items-center justify-center rounded-xl border text-muted transition hover:border-[#EC3986]/50 hover:text-current sm:w-auto sm:gap-2 sm:px-3"
            aria-label="Buscar em todo o evento"
          >
            <Search className="h-4 w-4" />
            <span className="hidden text-xs font-semibold sm:inline">Buscar</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="surface-subtle flex h-9 w-9 items-center justify-center rounded-xl border text-muted transition hover:border-sky-400/50 hover:text-current"
            aria-label={theme === 'dark' ? 'Ativar modo claro (melhor no sol)' : 'Ativar modo escuro'}
            title={theme === 'dark' ? 'Modo Claro (melhor sob luz forte)' : 'Modo Escuro (economiza bateria)'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {!isInstalled && (
            <button
              type="button"
              onClick={onTriggerInstall}
              className="flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#EC3986] to-[#FF6B00] px-2.5 text-xs font-bold text-white shadow-md shadow-[#EC3986]/25 transition hover:brightness-110 active:scale-95 sm:px-3.5"
              title="Instalar como aplicativo na tela inicial"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden min-[380px]:inline">Instalar</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
