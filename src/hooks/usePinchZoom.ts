import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef } from 'react';

interface UsePinchZoomOptions {
  containerRef: RefObject<HTMLDivElement | null>;
  scale: number;
  minScale: number;
  maxScale: number;
  roundStep?: number;
  onScaleChange: (nextScale: number) => void;
  onInteract?: () => void;
  enabled?: boolean;
}

interface PinchAnchor {
  startDist: number;
  startScale: number;
  contentX: number;
  contentY: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function quantize(v: number, step?: number): number {
  if (!step || step <= 0) return v;
  return Number((Math.round(v / step) * step).toFixed(4));
}

function getTouchDistance(t1: Touch, t2: Touch): number {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
}

/**
 * Enables native-feeling two-finger pinch-to-zoom (iOS & Android) and Ctrl+Wheel
 * trackpad pinch around the exact focal point inside a scrollable map viewport,
 * while preserving silky 1-finger momentum panning.
 */
export function usePinchZoom({
  containerRef,
  scale,
  minScale,
  maxScale,
  roundStep,
  onScaleChange,
  onInteract,
  enabled = true
}: UsePinchZoomOptions) {
  const scaleRef = useRef(scale);
  scaleRef.current = scale;

  const onScaleChangeRef = useRef(onScaleChange);
  onScaleChangeRef.current = onScaleChange;

  const onInteractRef = useRef(onInteract);
  onInteractRef.current = onInteract;

  const anchorRef = useRef<PinchAnchor | null>(null);
  const pendingScrollRef = useRef<{ left: number; top: number } | null>(null);
  const lastPinchEndRef = useRef<number>(0);

  // Synchronously align scroll position right after DOM width/height updates so the
  // point under the user's fingers stays locked in place without visual jumping.
  useLayoutEffect(() => {
    const pending = pendingScrollRef.current;
    const el = containerRef.current;
    if (pending && el) {
      el.scrollLeft = pending.left;
      el.scrollTop = pending.top;
      pendingScrollRef.current = null;
    }
  }, [scale, containerRef]);

  useEffect(() => {
    // Always clear any stale anchor/scroll when toggling enabled (e.g., inline <-> fullscreen)
    anchorRef.current = null;
    pendingScrollRef.current = null;

    if (!enabled) return;
    const el = containerRef.current;
    if (!el) return;

    const beginPinch = (t1: Touch, t2: Touch) => {
      const dist = getTouchDistance(t1, t2);
      if (dist < 8) return;
      const rect = el.getBoundingClientRect();
      const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
      const midY = (t1.clientY + t2.clientY) / 2 - rect.top;
      const currentScale = scaleRef.current;
      anchorRef.current = {
        startDist: dist,
        startScale: currentScale,
        contentX: (el.scrollLeft + midX) / currentScale,
        contentY: (el.scrollTop + midY) / currentScale
      };
      onInteractRef.current?.();
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        beginPinch(e.touches[0], e.touches[1]);
      } else {
        anchorRef.current = null;
        pendingScrollRef.current = null;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;
      e.preventDefault();

      if (!anchorRef.current) {
        beginPinch(e.touches[0], e.touches[1]);
        return;
      }

      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      if (dist < 8) return;

      const anchor = anchorRef.current;
      const rawScale = clamp(anchor.startScale * (dist / anchor.startDist), minScale, maxScale);
      const nextScale = clamp(quantize(rawScale, roundStep), minScale, maxScale);

      const rect = el.getBoundingClientRect();
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;

      const targetLeft = Math.max(0, anchor.contentX * nextScale - midX);
      const targetTop = Math.max(0, anchor.contentY * nextScale - midY);

      if (Math.abs(nextScale - scaleRef.current) < 0.0001) {
        // Scale didn't change (e.g., clamped at min/max): pan smoothly in place
        // and do NOT leave a stale pendingScrollRef behind!
        pendingScrollRef.current = null;
        el.scrollLeft = targetLeft;
        el.scrollTop = targetTop;
        return;
      }

      pendingScrollRef.current = { left: targetLeft, top: targetTop };
      onScaleChangeRef.current(nextScale);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (anchorRef.current && e.touches.length < 2) {
        anchorRef.current = null;
        pendingScrollRef.current = null;
        lastPinchEndRef.current = Date.now();
      }
    };

    // Prevent iOS Safari native page pinch-zoom inside the map container
    const handleGesture = (e: Event) => {
      e.preventDefault();
    };

    // Desktop laptop trackpad pinch (Ctrl + Wheel)
    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const currentScale = scaleRef.current;
      const zoomFactor = Math.exp(-e.deltaY * 0.004);
      const rawScale = clamp(currentScale * zoomFactor, minScale, maxScale);
      const nextScale = clamp(quantize(rawScale, roundStep), minScale, maxScale);
      if (Math.abs(nextScale - currentScale) < 0.0001) return;

      const rect = el.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;
      const contentX = (el.scrollLeft + cursorX) / currentScale;
      const contentY = (el.scrollTop + cursorY) / currentScale;

      pendingScrollRef.current = {
        left: Math.max(0, contentX * nextScale - cursorX),
        top: Math.max(0, contentY * nextScale - cursorY)
      };

      onInteractRef.current?.();
      onScaleChangeRef.current(nextScale);
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    el.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    el.addEventListener('gesturestart', handleGesture, { passive: false });
    el.addEventListener('gesturechange', handleGesture, { passive: false });
    el.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      anchorRef.current = null;
      pendingScrollRef.current = null;
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
      el.removeEventListener('gesturestart', handleGesture);
      el.removeEventListener('gesturechange', handleGesture);
      el.removeEventListener('wheel', handleWheel);
    };
  }, [containerRef, minScale, maxScale, roundStep, enabled]);

  const wasRecentlyPinching = useCallback(() => {
    return anchorRef.current !== null || Date.now() - lastPinchEndRef.current < 220;
  }, []);

  return { wasRecentlyPinching };
}
