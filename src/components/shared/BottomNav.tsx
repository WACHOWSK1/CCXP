import { Bookmark, Calendar, Compass, Map, Sparkles } from 'lucide-react';
import type { MainTab } from '../../types/ccxp';

interface BottomNavProps {
  activeTab: MainTab;
  onChangeTab: (tab: MainTab) => void;
  savedCount: number;
}

const NAV_ITEMS: { id: MainTab; label: string; icon: typeof Sparkles }[] = [
  { id: 'hoje', label: 'Hoje', icon: Sparkles },
  { id: 'agenda', label: 'Agenda', icon: Calendar },
  { id: 'valley', label: 'Valley', icon: Map },
  { id: 'explorar', label: 'Explorar', icon: Compass },
  { id: 'roteiro', label: 'Roteiro', icon: Bookmark }
];

export function BottomNav({ activeTab, onChangeTab, savedCount }: BottomNavProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="surface-header fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-xl"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 4px)' }}
    >
      <div className="mx-auto grid max-w-5xl grid-cols-5 px-1 pt-1.5 pb-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-all ${
                active
                  ? 'text-[#EC3986]'
                  : 'text-muted hover:text-current'
              }`}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-gradient-to-r from-sky-400 to-[#EC3986]" />
              )}
              <div className="relative">
                <Icon className={`h-5 w-5 transition-transform ${active ? 'scale-110 stroke-[2.4]' : 'stroke-[1.9]'}`} />
                {item.id === 'roteiro' && savedCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EC3986] px-1 text-[10px] font-extrabold text-white shadow">
                    {savedCount > 99 ? '99+' : savedCount}
                  </span>
                )}
              </div>
              <span className={`text-[11px] leading-tight ${active ? 'font-extrabold' : 'font-semibold'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
