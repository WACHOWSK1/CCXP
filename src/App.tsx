import { useCallback, useEffect, useRef, useState } from 'react';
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
import {
  type AppRouteState,
  INITIAL_ROUTE,
  isSameDetail,
  useAppHistory
} from './hooks/useAppHistory';
import { usePlatform } from './hooks/usePlatform';
import { usePwaInstall } from './hooks/usePwaInstall';
import { useLiveClock, usePlanner } from './store/usePlanner';
import type { EventDayId, ExploreSubTab, ItinerarySubTab, MainTab } from './types/ccxp';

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

  const [selectedDay, setSelectedDay] = useState<EventDayId>(() => clock.nowDay ?? '2026-12-03');
  const [valleyFocus, setValleyFocus] = useState<TableFocusTarget | null>(null);
  const [venuePinFocus, setVenuePinFocus] = useState<VenuePinFocusTarget | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const lastItineraryPrevRef = useRef<ItinerarySubTab | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const handleReachRootByBack = useCallback(() => {
    showToast('Você voltou para o Início • Toque em Voltar novamente para sair');
  }, [showToast]);

  const { route, routeRef, depthRef, pushRoute, replaceRoute, goBack, goHome } = useAppHistory({
    onReachRootByBack: handleReachRootByBack
  });

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Clear one-shot map focus highlights whenever the user navigates away from those map views
  useEffect(() => {
    if (route.tab !== 'valley') {
      setValleyFocus(null);
    }
    if (route.tab !== 'explorar' || route.exploreSub !== 'guia') {
      setVenuePinFocus(null);
    }
    if (route.tab !== 'roteiro') {
      lastItineraryPrevRef.current = null;
    }
  }, [route.tab, route.exploreSub]);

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

  const handleGoHome = useCallback(() => {
    goHome();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [goHome]);

  const handleGoBack = useCallback(() => {
    goBack(1, INITIAL_ROUTE);
  }, [goBack]);

  const handleOpenSearch = useCallback(() => {
    const cur = routeRef.current;
    if (cur.searchOpen) return;
    pushRoute({
      ...cur,
      searchOpen: true,
      installOpen: false,
      venueMapFullscreen: false,
      detail: null,
      detailDepth: 0
    });
  }, [pushRoute, routeRef]);

  const handleCloseSearch = useCallback(() => {
    goBack(1, { ...routeRef.current, searchOpen: false });
  }, [goBack, routeRef]);

  // Keyboard shortcut `/` to open global search quickly on desktop
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const cur = routeRef.current;
      if (
        e.key === '/' &&
        !cur.searchOpen &&
        !cur.installOpen &&
        !cur.venueMapFullscreen &&
        !cur.detail &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        handleOpenSearch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleOpenSearch, routeRef]);

  const handleNavigate = useCallback(
    (
      tab: MainTab,
      exploreSub?: ExploreSubTab,
      actFilter?: ActivationFilterValue,
      itinerarySub?: ItinerarySubTab
    ) => {
      if (tab === 'hoje') {
        goHome();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const cur = routeRef.current;
      const nextExploreSub = exploreSub ?? cur.exploreSub;
      const nextAccessFilter: ActivationFilterValue = actFilter
        ? actFilter
        : tab === 'explorar' && !exploreSub
          ? 'all'
          : cur.accessFilter;
      const nextItinerarySub = itinerarySub ?? (tab === 'roteiro' ? 'plano' : cur.itinerarySub);

      const nextRoute: AppRouteState = {
        ...cur,
        tab,
        exploreSub: nextExploreSub,
        accessFilter: nextAccessFilter,
        itinerarySub: nextItinerarySub,
        detail: null,
        detailDepth: 0,
        searchOpen: false,
        installOpen: false,
        venueMapFullscreen: false
      };

      pushRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [goHome, pushRoute, routeRef]
  );

  // Material Design 3 BottomNav semantics:
  // - Tapping "Início" resets cleanly to root Home (depth 0).
  // - Switching directly between top-level tabs at depth 1 replaces in place so ONE tap of
  //   the phone's Back button always returns straight to Início instead of bouncing across 20 tabs!
  const handleSelectBottomTab = useCallback(
    (tab: MainTab) => {
      if (tab === 'hoje') {
        goHome();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const cur = routeRef.current;
      const hasOverlay =
        Boolean(cur.detail) || cur.searchOpen || cur.installOpen || cur.venueMapFullscreen;

      if (cur.tab === tab && !hasOverlay) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const nextRoute: AppRouteState = {
        ...cur,
        tab,
        accessFilter: tab === 'explorar' ? 'all' : cur.accessFilter,
        detail: null,
        detailDepth: 0,
        searchOpen: false,
        installOpen: false,
        venueMapFullscreen: false
      };

      if (depthRef.current === 1 && !hasOverlay) {
        replaceRoute(nextRoute);
      } else {
        pushRoute(nextRoute);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [depthRef, goHome, pushRoute, replaceRoute, routeRef]
  );

  const handleChangeExploreSubTab = useCallback(
    (sub: ExploreSubTab) => {
      const cur = routeRef.current;
      if (cur.tab === 'explorar' && cur.exploreSub === sub) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      pushRoute({
        ...cur,
        tab: 'explorar',
        exploreSub: sub,
        detail: null,
        detailDepth: 0,
        searchOpen: false,
        installOpen: false,
        venueMapFullscreen: false
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushRoute, routeRef]
  );

  const handleChangeAccessFilter = useCallback(
    (accessFilter: ActivationFilterValue) => {
      replaceRoute({ ...routeRef.current, accessFilter });
    },
    [replaceRoute, routeRef]
  );

  const handleChangeValleySubView = useCallback(
    (valleySub: 'map' | 'list') => {
      const cur = routeRef.current;
      if (cur.tab === 'valley' && cur.valleySub === valleySub) return;
      pushRoute({
        ...cur,
        tab: 'valley',
        valleySub,
        detail: null,
        detailDepth: 0,
        searchOpen: false,
        installOpen: false,
        venueMapFullscreen: false
      });
    },
    [pushRoute, routeRef]
  );

  const handleChangeItinerarySub = useCallback(
    (itinerarySub: ItinerarySubTab, replace = false) => {
      const cur = routeRef.current;
      if (cur.tab === 'roteiro' && cur.itinerarySub === itinerarySub) return;

      // After applying a starter route from 'modelos', avoid creating a duplicate 'plano' entry
      if (
        replace &&
        itinerarySub === 'plano' &&
        depthRef.current >= 2 &&
        lastItineraryPrevRef.current === 'plano'
      ) {
        lastItineraryPrevRef.current = null;
        goBack(1, { ...cur, tab: 'roteiro', itinerarySub: 'plano' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const nextRoute: AppRouteState = {
        ...cur,
        tab: 'roteiro',
        itinerarySub,
        detail: null,
        detailDepth: 0,
        searchOpen: false,
        installOpen: false,
        venueMapFullscreen: false
      };
      if (replace) {
        lastItineraryPrevRef.current = null;
        replaceRoute(nextRoute);
      } else {
        lastItineraryPrevRef.current = cur.tab === 'roteiro' ? cur.itinerarySub : null;
        pushRoute(nextRoute);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [depthRef, goBack, pushRoute, replaceRoute, routeRef]
  );

  const handleFocusValleyTable = useCallback(
    (mesa: string | null) => {
      setValleyFocus(mesa ? { mesa, nonce: Date.now() } : null);
      if (mesa && routeRef.current.valleySub !== 'map') {
        pushRoute({
          ...routeRef.current,
          tab: 'valley',
          valleySub: 'map',
          detail: null,
          detailDepth: 0,
          searchOpen: false,
          installOpen: false,
          venueMapFullscreen: false
        });
      }
    },
    [pushRoute, routeRef]
  );

  const handleJumpToValleyTable = useCallback(
    (mesa: string) => {
      setValleyFocus({ mesa, nonce: Date.now() });
      const cur = routeRef.current;
      if (cur.tab === 'valley' && cur.valleySub === 'map' && cur.detail && cur.detailDepth > 0) {
        goBack(cur.detailDepth, { ...cur, detail: null, detailDepth: 0 });
      } else {
        pushRoute({
          ...cur,
          tab: 'valley',
          valleySub: 'map',
          detail: null,
          detailDepth: 0,
          searchOpen: false,
          installOpen: false,
          venueMapFullscreen: false
        });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [goBack, pushRoute, routeRef]
  );

  const handleJumpToVenuePin = useCallback(
    (pinId: number) => {
      setVenuePinFocus({ pinId, nonce: Date.now() });
      const cur = routeRef.current;
      if (cur.tab === 'explorar' && cur.exploreSub === 'guia' && cur.detail && cur.detailDepth > 0) {
        goBack(cur.detailDepth, { ...cur, detail: null, detailDepth: 0 });
      } else {
        pushRoute({
          ...cur,
          tab: 'explorar',
          exploreSub: 'guia',
          detail: null,
          detailDepth: 0,
          searchOpen: false,
          installOpen: false,
          venueMapFullscreen: false
        });
      }
    },
    [goBack, pushRoute, routeRef]
  );

  const handleSelectFromSearch = useCallback(
    (sel: DetailSelection) => {
      replaceRoute({
        ...routeRef.current,
        searchOpen: false,
        installOpen: false,
        venueMapFullscreen: false,
        detail: sel,
        detailDepth: sel ? 1 : 0
      });
    },
    [replaceRoute, routeRef]
  );

  const handleJumpToVenuePinFromSearch = useCallback(
    (pinId: number) => {
      setVenuePinFocus({ pinId, nonce: Date.now() });
      const cur = routeRef.current;
      if (cur.tab === 'explorar' && cur.exploreSub === 'guia') {
        goBack(1, { ...cur, searchOpen: false });
      } else {
        replaceRoute({
          ...cur,
          searchOpen: false,
          installOpen: false,
          venueMapFullscreen: false,
          tab: 'explorar',
          exploreSub: 'guia',
          detail: null,
          detailDepth: 0
        });
      }
    },
    [goBack, replaceRoute, routeRef]
  );

  const handleCloseDetail = useCallback(() => {
    const cur = routeRef.current;
    const steps = Math.max(1, cur.detailDepth);
    goBack(steps, { ...cur, detail: null, detailDepth: 0 });
  }, [goBack, routeRef]);

  const handleStepBackDetail = useCallback(() => {
    goBack(1, { ...routeRef.current, detail: null, detailDepth: 0 });
  }, [goBack, routeRef]);

  const handleSelectDetail = useCallback(
    (sel: DetailSelection) => {
      if (!sel) {
        handleCloseDetail();
        return;
      }
      const cur = routeRef.current;
      if (isSameDetail(cur.detail, sel)) return;
      const nextDetailDepth = cur.detail ? cur.detailDepth + 1 : 1;
      pushRoute({
        ...cur,
        searchOpen: false,
        installOpen: false,
        venueMapFullscreen: false,
        detail: sel,
        detailDepth: nextDetailDepth
      });
    },
    [handleCloseDetail, pushRoute, routeRef]
  );

  const handleOpenVenueMapFullscreen = useCallback(() => {
    const cur = routeRef.current;
    if (cur.venueMapFullscreen) return;
    pushRoute({
      ...cur,
      venueMapFullscreen: true,
      searchOpen: false,
      installOpen: false,
      detail: null,
      detailDepth: 0
    });
  }, [pushRoute, routeRef]);

  const handleCloseVenueMapFullscreen = useCallback(() => {
    goBack(1, { ...routeRef.current, venueMapFullscreen: false });
  }, [goBack, routeRef]);

  const handleOpenOrgFromMapFullscreen = useCallback(
    (orgId: string) => {
      replaceRoute({
        ...routeRef.current,
        venueMapFullscreen: false,
        searchOpen: false,
        installOpen: false,
        detail: { type: 'org', id: orgId },
        detailDepth: 1
      });
    },
    [replaceRoute, routeRef]
  );

  const handleTriggerInstall = useCallback(async () => {
    const result = await pwa.triggerInstall();
    if (result === 'modal') {
      pushRoute({
        ...routeRef.current,
        installOpen: true,
        searchOpen: false,
        venueMapFullscreen: false,
        detail: null,
        detailDepth: 0
      });
    }
  }, [pwa, pushRoute, routeRef]);

  const handleCloseInstall = useCallback(() => {
    goBack(1, { ...routeRef.current, installOpen: false });
  }, [goBack, routeRef]);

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
        onOpenSearch={handleOpenSearch}
        theme={planner.theme}
        onToggleTheme={toggleTheme}
        isInstalled={pwa.isInstalled}
        isOnline={pwa.isOnline}
        isIos={platform.isIos}
        showBackButton={route.tab !== 'hoje'}
        onGoBack={handleGoBack}
        onTriggerInstall={handleTriggerInstall}
        onGoHome={handleGoHome}
      />

      <main className="app-main-offset">
        {route.tab === 'hoje' && (
          <TodayView
            selectedDay={selectedDay}
            onSelectDay={handleSelectDay}
            clock={clock}
            onToggleSim={setIsSimulated}
            onSetSimDay={setSimDay}
            onSetSimMinutes={setSimMinutes}
            planner={planner}
            onToggleSavedSession={toggleSavedSession}
            onOpenSearch={handleOpenSearch}
            onSelectDetail={handleSelectDetail}
            onNavigate={handleNavigate}
            isInstalled={pwa.isInstalled}
            onTriggerInstall={handleTriggerInstall}
          />
        )}

        {route.tab === 'agenda' && (
          <ScheduleView
            selectedDay={selectedDay}
            clock={clock}
            planner={planner}
            onToggleSavedSession={toggleSavedSession}
            onToggleDoneSession={toggleDoneSession}
            onSelectDetail={handleSelectDetail}
          />
        )}

        {route.tab === 'valley' && (
          <ValleyView
            subView={route.valleySub}
            onChangeSubView={handleChangeValleySubView}
            planner={planner}
            focusTarget={valleyFocus}
            onFocusTable={handleFocusValleyTable}
            onSelectDetail={handleSelectDetail}
            onToggleSavedArtist={toggleSavedArtist}
            onToggleVisitedArtist={toggleVisitedArtist}
            onToggleGincanaStamp={toggleGincanaStamp}
          />
        )}

        {route.tab === 'explorar' && (
          <ExploreView
            subTab={route.exploreSub}
            onChangeSubTab={handleChangeExploreSubTab}
            accessFilter={route.accessFilter}
            onChangeAccessFilter={handleChangeAccessFilter}
            planner={planner}
            onToggleSavedActivation={toggleSavedActivation}
            onToggleDoneActivation={toggleDoneActivation}
            onToggleSavedOrg={toggleSavedOrg}
            onToggleChecklist={toggleChecklist}
            onSelectDetail={handleSelectDetail}
            onJumpToValleyTable={handleJumpToValleyTable}
            focusPin={venuePinFocus}
            onClearFocusPin={() => setVenuePinFocus(null)}
            onJumpToVenuePin={handleJumpToVenuePin}
            venueMapFullscreen={route.venueMapFullscreen}
            onOpenVenueMapFullscreen={handleOpenVenueMapFullscreen}
            onCloseVenueMapFullscreen={handleCloseVenueMapFullscreen}
            onOpenOrgFromMapFullscreen={handleOpenOrgFromMapFullscreen}
          />
        )}

        {route.tab === 'roteiro' && (
          <ItineraryView
            section={route.itinerarySub}
            onChangeSection={handleChangeItinerarySub}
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
            onSelectDetail={handleSelectDetail}
            onJumpToValleyTable={handleJumpToValleyTable}
            onToast={showToast}
          />
        )}
      </main>

      <BottomNav
        activeTab={route.tab}
        onChangeTab={handleSelectBottomTab}
        savedCount={savedBadgeCount}
      />

      <GlobalSearchModal
        isOpen={route.searchOpen}
        onClose={handleCloseSearch}
        onSelect={handleSelectFromSearch}
        onJumpToVenuePin={handleJumpToVenuePinFromSearch}
      />

      <DetailSheet
        selection={route.detail}
        onClose={handleCloseDetail}
        canGoBack={route.detailDepth > 1}
        onStepBack={handleStepBackDetail}
        onSelect={handleSelectDetail}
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
        isOpen={route.installOpen}
        onClose={handleCloseInstall}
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
