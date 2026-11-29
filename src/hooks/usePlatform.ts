import { useEffect, useState } from 'react';

export type DevicePlatform = 'ios' | 'android' | 'desktop';

export interface PlatformInfo {
  platform: DevicePlatform;
  isIos: boolean;
  isAndroid: boolean;
  isStandalone: boolean;
}

export function detectPlatform(): PlatformInfo {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { platform: 'desktop', isIos: false, isAndroid: false, isStandalone: false };
  }

  const ua = navigator.userAgent || '';
  const uaLower = ua.toLowerCase();
  const isTouchMac = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const isIos = /iphone|ipad|ipod/.test(uaLower) || isTouchMac;
  const isAndroid = !isIos && /android/.test(uaLower);
  const platform: DevicePlatform = isIos ? 'ios' : isAndroid ? 'android' : 'desktop';

  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  return { platform, isIos, isAndroid, isStandalone };
}

export function usePlatform(): PlatformInfo {
  const [info, setInfo] = useState<PlatformInfo>(() => detectPlatform());

  useEffect(() => {
    const sync = () => {
      const next = detectPlatform();
      setInfo(next);
      const root = document.documentElement;
      root.dataset.platform = next.platform;
      root.dataset.standalone = next.isStandalone ? 'true' : 'false';
    };

    sync();

    const mq = window.matchMedia?.('(display-mode: standalone)');
    const onChange = () => sync();
    mq?.addEventListener?.('change', onChange);
    window.addEventListener('appinstalled', onChange);

    return () => {
      mq?.removeEventListener?.('change', onChange);
      window.removeEventListener('appinstalled', onChange);
    };
  }, []);

  return info;
}
