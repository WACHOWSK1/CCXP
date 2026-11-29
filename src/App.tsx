import { useCallback, useEffect, useState } from 'react';
import { AppHeader } from './components/shared/AppHeader';
import { BottomNav } from './components/shared/BottomNav';
import { DetailSheet, type DetailSelection } from './components/shared/DetailSheet';
import { GlobalSearchModal } from './components/shared/GlobalSearchModal';
import { InstallPwaModal } from './components/shared/InstallPwaModal';
import { type VenuePinFocusTarget } from './components/map/OfficialVenueMap';
import { type TableFocusTarget } from './components/valley/ValleyMap';
import { type ActivationFilterValue, ExploreView } from './components/views/ExploreView';
import { ItineraryView } from './components/views/ItineraryView';
import { ScheduleView } from './components/views/ScheduleView';
import { TodayView } from './components/views/TodayView';
import { ValleyView } from './components/views/ValleyView';
import { usePlatform } from './hooks/usePlatform';
import { usePwaInstall } from './hooks/usePwaInstall';
import { useLiveClock, usePlanner } from './store/usePlanner';
import type { EventDayId, ExploreSubTab, MainTab } from './types/ccxp';

export default function App() {
  const {
    state: planner,
    toggleSavedSession,
    toggleDoneSession,
    toggleSavedArtist,
    toggleVisitedArtist,
    toggleSavedActivation,
    toggleDoneActivation,
    toggleSavedOrg,
    toggleGincanaStamp,
    toggleChecklist,
    setNotes,
    setMeetingPoint,
    toggleTheme,
    mergeBatch,
    importState,
    clearSavedPlan
  } = usePlanner();

  const { clock, setIsSimulated, setSimDay, setSimMinutes } = useLiveClock();
  const platform = usePlatform();
  const pwa = usePwaInstall();

  const [activeTab, setActiveTab] = useState<MainTab>('hoje');
  const [selectedDay, setSelectedDay] = useState<EventDayId>(() => clock.nowDay ?? '2026-12-03');
  const [exploreSubTab, setExploreSubTab] = useState<ExploreSubTab>('ativacoes');
  const [exploreAccessFilter, setExploreAccessFilter] = useState<ActivationFilterValue>('all');
  const [valleyFocus, setValleyFocus] = useState<TableFocusTarget | null>(null);
  const [venuePinFocus, setVenuePinFocus] = useState<VenuePinFocusTarget | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [detail, setDetail] = useState<DetailSelection>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Keep simulation day synced when user switches days in the header
  const handleSelectDay = useCallback(
    (day: EventDayId) => {
      setSelectedDay(day);
      if (clock.isSimulated) {
        setSimDay(day);
      }
    },
    [clock.isSimulated, setSimDay]
  );

  // Keyboard shortcut `/` to open global search quickly on desktop
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !searchOpen &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  const handleNavigate = useCallback(
    (tab: MainTab, exploreSub?: ExploreSubTab, actFilter?: 'reserva' | 'senhas') => {
      setActiveTab(tab);
      if (exploreSub) setExploreSubTab(exploreSub);
      if (actFilter) setExploreAccessFilter(actFilter);
      else if (tab === 'explorar' && !exploreSub) setExploreAccessFilter('all');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleFocusValleyTable = useCallback((mesa: string | null) => {
    setValleyFocus(mesa ? { mesa, nonce: Date.now() } : null);
  }, []);

  const handleJumpToValleyTable = useCallback((mesa: string) => {
    setValleyFocus({ mesa, nonce: Date.now() });
    setActiveTab('valley');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToVenuePin = useCallback((pinId: number) => {
    setVenuePinFocus({ pinId, nonce: Date.now() });
    setActiveTab('explorar');
    setExploreSubTab('guia');
  }, []);

  const savedBadgeCount =
    planner.savedSessions.length +
    planner.savedArtists.length +
    planner.savedActivations.length +
    planner.savedOrgs.length;

  return (
    <div
      className="min-h-screen"
      style={{ paddingBottom: 'calc(5.25rem + var(--safe-bottom, 0px))' }}
    >
      <AppHeader
        selectedDay={selectedDay}
        onSelectDay={handleSelectDay}
        onOpenSearch={() => setSearchOpen(true)}
        theme={planner.theme}
        onToggleTheme={toggleTheme}
        isInstalled={pwa.isInstalled}
        isOnline={pwa.isOnline}
        isIos={platform.isIos}
        onTriggerInstall={pwa.triggerInstall}
        onGoHome={() => handleNavigate('hoje')}
      />

      <main className="app-main-offset">
        {activeTab === 'hoje' && (
          <TodayView
            selectedDay={selectedDay}
            onSelectDay={handleSelectDay}
            clock={clock}
            onToggleSim={setIsSimulated}
            onSetSimDay={setSimDay}
            onSetSimMinutes={setSimMinutes}
            planner={planner}
            onToggleSavedSession={toggleSavedSession}
            onOpenSearch={() => setSearchOpen(true)}
            onSelectDetail={setDetail}
            onNavigate={handleNavigate}
            isInstalled={pwa.isInstalled}
            onTriggerInstall={pwa.triggerInstall}
          />
        )}

        {activeTab === 'agenda' && (
          <ScheduleView
            selectedDay={selectedDay}
            clock={clock}
            planner={planner}
            onToggleSavedSession={toggleSavedSession}
            onToggleDoneSession={toggleDoneSession}
            onSelectDetail={setDetail}
          />
        )}

        {activeTab === 'valley' && (
          <ValleyView
            planner={planner}
            focusTarget={valleyFocus}
            onFocusTable={handleFocusValleyTable}
            onSelectDetail={setDetail}
            onToggleSavedArtist={toggleSavedArtist}
            onToggleVisitedArtist={toggleVisitedArtist}
            onToggleGincanaStamp={toggleGincanaStamp}
          />
        )}

        {activeTab === 'explorar' && (
          <ExploreView
            subTab={exploreSubTab}
            onChangeSubTab={setExploreSubTab}
            accessFilter={exploreAccessFilter}
            onChangeAccessFilter={setExploreAccessFilter}
            planner={planner}
            onToggleSavedActivation={toggleSavedActivation}
            onToggleDoneActivation={toggleDoneActivation}
            onToggleSavedOrg={toggleSavedOrg}
            onToggleChecklist={toggleChecklist}
            onSelectDetail={setDetail}
            onJumpToValleyTable={handleJumpToValleyTable}
            focusPin={venuePinFocus}
            onClearFocusPin={() => setVenuePinFocus(null)}
            onJumpToVenuePin={handleJumpToVenuePin}
          />
        )}

        {activeTab === 'roteiro' && (
          <ItineraryView
            selectedDay={selectedDay}
            onSelectDay={handleSelectDay}
            planner={planner}
            onToggleSavedSession={toggleSavedSession}
            onToggleDoneSession={toggleDoneSession}
            onToggleSavedArtist={toggleSavedArtist}
            onToggleVisitedArtist={toggleVisitedArtist}
            onToggleSavedActivation={toggleSavedActivation}
            onToggleDoneActivation={toggleDoneActivation}
            onToggleSavedOrg={toggleSavedOrg}
            onSetNotes={setNotes}
            onSetMeetingPoint={setMeetingPoint}
            onMergeBatch={mergeBatch}
            onImportState={importState}
            onClearPlan={clearSavedPlan}
            onSelectDetail={setDetail}
            onJumpToValleyTable={handleJumpToValleyTable}
            onToast={showToast}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChangeTab={(tab) => handleNavigate(tab)}
        savedCount={savedBadgeCount}
      />

      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={setDetail}
        onJumpToVenuePin={handleJumpToVenuePin}
      />

      <DetailSheet
        selection={detail}
        onClose={() => setDetail(null)}
        onSelect={setDetail}
        onJumpToValleyTable={handleJumpToValleyTable}
        onJumpToVenuePin={handleJumpToVenuePin}
        planner={planner}
        onToggleSavedSession={toggleSavedSession}
        onToggleDoneSession={toggleDoneSession}
        onToggleSavedArtist={toggleSavedArtist}
        onToggleVisitedArtist={toggleVisitedArtist}
        onToggleSavedActivation={toggleSavedActivation}
        onToggleDoneActivation={toggleDoneActivation}
        onToggleSavedOrg={toggleSavedOrg}
        onToggleGincanaStamp={toggleGincanaStamp}
      />

      <InstallPwaModal
        isOpen={pwa.showIosModal}
        onClose={() => pwa.setShowIosModal(false)}
        isIos={platform.isIos}
      />

      {toast && (
        <div
          role="status"
          style={{ bottom: 'calc(5rem + var(--safe-bottom, 0px))' }}
          className="fixed left-1/2 z-50 w-max max-w-[92vw] -translate-x-1/2 rounded-full bg-slate-950/95 px-4 py-2.5 text-center text-xs font-extrabold text-white shadow-2xl ring-1 ring-[#EC3986]/50 backdrop-blur"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
