import { useEffect, useRef } from 'react';
import { ArrowLeft, Download, Moon, Search, Sun, WifiOff } from 'lucide-react';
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
  isIos: boolean;
  showBackButton: boolean;
  onGoBack: () => void;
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
  isIos,
  showBackButton,
  onGoBack,
  onTriggerInstall,
  onGoHome
}: AppHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);

  // Measure actual header height (including iOS Notch / Dynamic Island safe area)
  // so sticky section headers and iOS main offset stay pixel-accurate on every device.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const updateHeight = () => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty('--app-header-h', `${h}px`);
      }
    };

    updateHeight();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateHeight);
      ro.observe(el);
      return () => ro.disconnect();
    }

    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [isIos, isInstalled]);

  const iconBtnSize = isIos ? 'h-10 w-10' : 'h-9 w-9';

  const renderDayButtons = (fullWidth: boolean) => (
    <div
      className={`surface-subtle items-center rounded-full border p-0.5 text-[11px] font-bold sm:text-xs ${
        fullWidth ? 'grid w-full grid-cols-3' : 'flex shrink-0'
      }`}
      role="tablist"
      aria-label="Dia do evento"
    >
      {EVENT_DAY_LIST.map((day) => {
        const active = selectedDay === day.id;
        const activeStyle =
          day.id === '2026-12-03'
            ? 'bg-amber-400 text-slate-950 shadow-sm shadow-amber-400/30'
            : day.id === '2026-12-04'
              ? 'bg-sky-400 text-slate-950 shadow-sm shadow-sky-400/30'
              : 'bg-[#EC3986] text-white shadow-sm shadow-[#EC3986]/30';
        return (
          <button
            key={day.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelectDay(day.id)}
            className={`whitespace-nowrap rounded-full text-center transition-all ${
              fullWidth ? (isIos ? 'py-1.5' : 'py-1') : 'px-3 py-1.5'
            } ${active ? activeStyle : 'text-muted hover:text-current'}`}
          >
            {day.shortLabel}
          </button>
        );
      })}
    </div>
  );

  return (
    <header
      ref={headerRef}
      className="app-header-bar surface-header sticky top-0 z-40 border-b backdrop-blur-xl"
    >
      <div className="mx-auto max-w-5xl px-3 py-2 sm:px-5 sm:py-2.5">
        {/* Top Row: (Back) + Logo + (Desktop Day Switcher) + Utility Actions */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex shrink-0 items-center gap-1.5">
            {showBackButton && (
              <button
                type="button"
                onClick={onGoBack}
                className={`surface-subtle flex ${iconBtnSize} items-center justify-center rounded-xl border text-current transition hover:border-[#EC3986]/50 active:scale-95`}
                aria-label="Voltar para a tela anterior"
                title="Voltar"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            {/* Official CCXP26 wordmark (always jumps to Home) */}
            <button
              type="button"
              onClick={onGoHome}
              className="flex shrink-0 items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EC3986]"
              aria-label="Ir para o início do Guia CCXP26"
              title="Ir para o Início"
            >
              <div className="flex items-center rounded-lg bg-[#07080F] px-2 py-1 ring-1 ring-white/10">
                <img
                  src="/assets/ccxp26-wordmark.png"
                  alt="CCXP26"
                  className="h-5 w-auto sm:h-6"
                />
              </div>
              <span className="hidden text-xs font-semibold tracking-wider text-muted uppercase md:inline">
                Guia Rápido
              </span>
            </button>
          </div>

          {/* Desktop 3-Day Switcher */}
          <div className="hidden sm:block">{renderDayButtons(false)}</div>

          {/* Utility Actions */}
          <div className="flex shrink-0 items-center gap-1.5">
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
              className={`surface-subtle flex ${iconBtnSize} items-center justify-center rounded-xl border text-muted transition hover:border-[#EC3986]/50 hover:text-current sm:w-auto sm:gap-2 sm:px-3`}
              aria-label="Buscar em todo o evento"
            >
              <Search className="h-4 w-4" />
              <span className="hidden text-xs font-semibold sm:inline">Buscar</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className={`surface-subtle flex ${iconBtnSize} items-center justify-center rounded-xl border text-muted transition hover:border-sky-400/50 hover:text-current`}
              aria-label={theme === 'dark' ? 'Ativar modo claro (melhor no sol)' : 'Ativar modo escuro'}
              title={theme === 'dark' ? 'Modo Claro (melhor sob luz forte)' : 'Modo Escuro (economiza bateria)'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={onTriggerInstall}
                className={`flex ${
                  isIos ? 'h-10' : 'h-9'
                } items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#EC3986] to-[#FF6B00] px-2.5 text-xs font-bold text-white shadow-md shadow-[#EC3986]/25 transition hover:brightness-110 active:scale-95 sm:px-3.5`}
                title="Instalar como aplicativo na tela inicial"
                aria-label="Instalar Guia CCXP26 na tela inicial"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span
                  className={
                    showBackButton && !isOnline
                      ? 'hidden min-[420px]:inline'
                      : showBackButton
                        ? 'hidden min-[380px]:inline'
                        : 'hidden min-[360px]:inline'
                  }
                >
                  Instalar
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Full-Width 3-Day Switcher (Zero overflow on 320px-639px iPhone & Android!) */}
        <div className="mt-2 sm:hidden">{renderDayButtons(true)}</div>
      </div>
    </header>
  );
}
