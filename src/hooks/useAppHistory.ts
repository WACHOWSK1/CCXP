import { useCallback, useEffect, useRef, useState } from 'react';
import type { DetailSelection } from '../components/shared/DetailSheet';
import type { ActivationFilterValue } from '../components/views/ExploreView';
import type { ExploreSubTab, ItinerarySubTab, MainTab } from '../types/ccxp';

export interface AppRouteState {
  tab: MainTab;
  exploreSub: ExploreSubTab;
  accessFilter: ActivationFilterValue;
  valleySub: 'map' | 'list';
  itinerarySub: ItinerarySubTab;
  searchOpen: boolean;
  installOpen: boolean;
  venueMapFullscreen: boolean;
  detail: DetailSelection;
  detailDepth: number;
}

interface HistoryPayload {
  __ccxpNav: true;
  depth: number;
  scrollY?: number;
  route: AppRouteState;
}

export const INITIAL_ROUTE: AppRouteState = {
  tab: 'hoje',
  exploreSub: 'ativacoes',
  accessFilter: 'all',
  valleySub: 'map',
  itinerarySub: 'plano',
  searchOpen: false,
  installOpen: false,
  venueMapFullscreen: false,
  detail: null,
  detailDepth: 0
};

export function isSameDetail(a: DetailSelection, b: DetailSelection): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  if (a.type !== b.type) return false;
  if (a.type === 'table' && b.type === 'table') return a.mesa === b.mesa;
  if ('id' in a && 'id' in b) return a.id === b.id;
  return false;
}

function isSameRoute(a: AppRouteState, b: AppRouteState): boolean {
  return (
    a.tab === b.tab &&
    a.exploreSub === b.exploreSub &&
    a.accessFilter === b.accessFilter &&
    a.valleySub === b.valleySub &&
    a.itinerarySub === b.itinerarySub &&
    a.searchOpen === b.searchOpen &&
    a.installOpen === b.installOpen &&
    a.venueMapFullscreen === b.venueMapFullscreen &&
    a.detailDepth === b.detailDepth &&
    isSameDetail(a.detail, b.detail)
  );
}

function isSameScreen(a: AppRouteState, b: AppRouteState): boolean {
  return (
    a.tab === b.tab &&
    a.exploreSub === b.exploreSub &&
    a.valleySub === b.valleySub &&
    a.itinerarySub === b.itinerarySub
  );
}

function isCleanHome(r: AppRouteState): boolean {
  return (
    r.tab === 'hoje' &&
    !r.detail &&
    !r.searchOpen &&
    !r.installOpen &&
    !r.venueMapFullscreen
  );
}

function isHistoryPayload(val: unknown): val is HistoryPayload {
  return (
    typeof val === 'object' &&
    val !== null &&
    (val as Partial<HistoryPayload>).__ccxpNav === true &&
    typeof (val as Partial<HistoryPayload>).depth === 'number' &&
    typeof (val as Partial<HistoryPayload>).route === 'object' &&
    (val as Partial<HistoryPayload>).route !== null
  );
}

interface UseAppHistoryOptions {
  onReachRootByBack?: () => void;
}

/**
 * Synchronizes all app tabs, subtabs, and overlays with window.history so the
 * phone's hardware/gesture Back button always steps cleanly back inside the PWA
 * (modals -> subtabs -> Home) instead of exiting the app prematurely.
 */
export function useAppHistory({ onReachRootByBack }: UseAppHistoryOptions = {}) {
  const [route, setRoute] = useState<AppRouteState>(INITIAL_ROUTE);
  const [depth, setDepth] = useState(0);

  const routeRef = useRef<AppRouteState>(INITIAL_ROUTE);
  const depthRef = useRef(0);
  const rootKnownHomeRef = useRef(true);
  const programmaticBackRef = useRef(false);
  const pendingBackRef = useRef(false);
  const pendingTimerRef = useRef<number | null>(null);
  const onReachRootRef = useRef(onReachRootByBack);
  onReachRootRef.current = onReachRootByBack;

  const clearPendingBack = useCallback(() => {
    pendingBackRef.current = false;
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    // Initialize root history state once without pushing an untrusted extra entry
    const existing = window.history.state;
    if (isHistoryPayload(existing)) {
      const hasBackStack = existing.depth === 0 || window.history.length > existing.depth;
      const normalizedDepth = hasBackStack ? Math.max(0, existing.depth) : 0;
      const restoredRoute: AppRouteState = {
        ...INITIAL_ROUTE,
        ...existing.route
      };

      routeRef.current = restoredRoute;
      depthRef.current = normalizedDepth;
      rootKnownHomeRef.current = normalizedDepth === 0 ? isCleanHome(restoredRoute) : hasBackStack;
      setRoute(restoredRoute);
      setDepth(normalizedDepth);

      if (!hasBackStack) {
        try {
          const normalizedPayload: HistoryPayload = {
            __ccxpNav: true,
            depth: 0,
            scrollY: 0,
            route: restoredRoute
          };
          window.history.replaceState(normalizedPayload, '');
        } catch {
          // Ignore restricted history environments
        }
      }
    } else {
      rootKnownHomeRef.current = true;
      const rootPayload: HistoryPayload = {
        __ccxpNav: true,
        depth: 0,
        scrollY: 0,
        route: INITIAL_ROUTE
      };
      try {
        window.history.replaceState(rootPayload, '');
      } catch {
        // Ignore restricted history environments
      }
    }

    const onPopState = (e: PopStateEvent) => {
      const wasProgrammatic = programmaticBackRef.current;
      programmaticBackRef.current = false;
      clearPendingBack();

      const prevDepth = depthRef.current;
      const prevRoute = routeRef.current;

      if (isHistoryPayload(e.state)) {
        const nextPayload = e.state;
        const safeDepth = Math.max(0, nextPayload.depth);
        const safeRoute: AppRouteState = {
          ...INITIAL_ROUTE,
          ...nextPayload.route
        };
        const screenChanged = !isSameScreen(prevRoute, safeRoute);
        const savedScrollY = typeof nextPayload.scrollY === 'number' ? nextPayload.scrollY : 0;

        depthRef.current = safeDepth;
        routeRef.current = safeRoute;
        if (safeDepth === 0) {
          rootKnownHomeRef.current = isCleanHome(safeRoute);
        }
        setDepth(safeDepth);
        setRoute(safeRoute);

        // Restore scroll position cleanly when returning to a different screen,
        // while leaving scroll untouched when merely dismissing an overlay on the same screen.
        if (screenChanged) {
          window.requestAnimationFrame(() => {
            window.scrollTo({ top: Math.max(0, savedScrollY), behavior: 'auto' });
          });
        }

        // Notify only when the user used phone hardware/gesture Back to return from another tab to Home
        if (
          !wasProgrammatic &&
          prevDepth > 0 &&
          prevRoute.tab !== 'hoje' &&
          safeDepth === 0 &&
          isCleanHome(safeRoute)
        ) {
          onReachRootRef.current?.();
        }
      } else {
        // Fallback cleanly to Home if browser popped to an unknown state
        depthRef.current = 0;
        routeRef.current = INITIAL_ROUTE;
        rootKnownHomeRef.current = true;
        setDepth(0);
        setRoute(INITIAL_ROUTE);
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: 'auto' });
        });
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      clearPendingBack();
    };
  }, [clearPendingBack]);

  const pushRoute = useCallback(
    (next: AppRouteState) => {
      if (isSameRoute(routeRef.current, next)) return false;
      clearPendingBack();
      programmaticBackRef.current = false;

      // Snapshot current scrollY on the entry we are leaving so Back restores it accurately
      try {
        const currentPayload: HistoryPayload = {
          __ccxpNav: true,
          depth: depthRef.current,
          scrollY: Math.round(window.scrollY),
          route: routeRef.current
        };
        window.history.replaceState(currentPayload, '');
      } catch {
        // Ignore restricted history environments
      }

      const nextDepth = depthRef.current + 1;
      depthRef.current = nextDepth;
      routeRef.current = next;
      setDepth(nextDepth);
      setRoute(next);
      try {
        const payload: HistoryPayload = {
          __ccxpNav: true,
          depth: nextDepth,
          scrollY: 0,
          route: next
        };
        window.history.pushState(payload, '');
      } catch {
        // Ignore restricted history environments
      }
      return true;
    },
    [clearPendingBack]
  );

  const replaceRoute = useCallback(
    (next: AppRouteState) => {
      clearPendingBack();
      programmaticBackRef.current = false;

      routeRef.current = next;
      if (depthRef.current === 0) {
        rootKnownHomeRef.current = isCleanHome(next);
      }
      setRoute(next);
      try {
        const payload: HistoryPayload = {
          __ccxpNav: true,
          depth: depthRef.current,
          scrollY: Math.round(window.scrollY),
          route: next
        };
        window.history.replaceState(payload, '');
      } catch {
        // Ignore restricted history environments
      }
    },
    [clearPendingBack]
  );

  const goBack = useCallback(
    (steps = 1, fallbackRoute?: AppRouteState) => {
      // Prevent rapid double-taps from triggering an extra history.go before popstate settles
      if (pendingBackRef.current) return;

      const count = Math.max(1, steps);
      if (depthRef.current >= count) {
        programmaticBackRef.current = true;
        pendingBackRef.current = true;
        pendingTimerRef.current = window.setTimeout(() => {
          pendingBackRef.current = false;
          programmaticBackRef.current = false;
          pendingTimerRef.current = null;
        }, 350);
        window.history.go(-count);
        return;
      }

      // Fallback when already at depth 0 (e.g. cold restored tab)
      const target = fallbackRoute ?? {
        ...INITIAL_ROUTE,
        tab: 'hoje'
      };
      replaceRoute(target);
    },
    [replaceRoute]
  );

  const goHome = useCallback((): 'already_home' | 'navigated' => {
    if (isCleanHome(routeRef.current)) {
      return 'already_home';
    }
    if (depthRef.current > 0 && rootKnownHomeRef.current) {
      goBack(depthRef.current, INITIAL_ROUTE);
      return 'navigated';
    }
    replaceRoute(INITIAL_ROUTE);
    return 'navigated';
  }, [goBack, replaceRoute]);

  return {
    route,
    routeRef,
    depth,
    depthRef,
    canGoBack: depth > 0,
    pushRoute,
    replaceRoute,
    goBack,
    goHome
  };
}
