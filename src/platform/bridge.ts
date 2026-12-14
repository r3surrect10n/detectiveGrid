import vkBridge from '@vkontakte/vk-bridge';

export type PlatformKind = 'telegram' | 'vk' | 'browser';

interface TelegramSafeArea {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

interface TelegramWebAppLike {
  initData?: string;
  platform?: string;
  isExpanded?: boolean;
  isFullscreen?: boolean;
  viewportHeight?: number;
  viewportStableHeight?: number;
  safeAreaInset?: TelegramSafeArea;
  contentSafeAreaInset?: TelegramSafeArea;
  ready(): void;
  expand(): void;
  requestFullscreen?(): void;
  lockOrientation?(): void;
  setHeaderColor?(color: string): void;
  setBackgroundColor?(color: string): void;
  setBottomBarColor?(color: string): void;
  disableVerticalSwipes?(): void;
  openTelegramLink?(url: string): void;
  onEvent?(eventType: string, handler: () => void): void;
  HapticFeedback?: {
    impactOccurred(style: 'light' | 'medium' | 'heavy'): void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebAppLike };
    __GAME__?: { ready: boolean };
    __metrics?: Record<string, unknown>;
  }
}

export interface PlatformBridge {
  kind: PlatformKind;
  haptic(style?: 'light' | 'medium' | 'heavy'): void;
  shareText(text: string): Promise<boolean>;
}

function syncTelegramLayoutVars(tg: TelegramWebAppLike) {
  const root = document.documentElement.style;
  const topSafe = (tg.safeAreaInset?.top ?? 0) + (tg.contentSafeAreaInset?.top ?? 0);
  const bottomSafe = (tg.safeAreaInset?.bottom ?? 0) + (tg.contentSafeAreaInset?.bottom ?? 0);
  if (topSafe > 0) root.setProperty('--app-safe-top', `${topSafe}px`);
  if (bottomSafe > 0) root.setProperty('--app-safe-bottom', `${bottomSafe}px`);
  if (tg.viewportStableHeight && tg.viewportStableHeight > 0) {
    root.setProperty('--app-viewport-h', `${tg.viewportStableHeight}px`);
  } else if (tg.viewportHeight && tg.viewportHeight > 0) {
    root.setProperty('--app-viewport-h', `${tg.viewportHeight}px`);
  }
}

export function initPlatformBridge(): PlatformBridge {
  const tg = window.Telegram?.WebApp;
  const isRealTelegram = Boolean(
    tg &&
      ((tg.platform && tg.platform !== 'unknown') ||
        Boolean(tg.initData) ||
        /Telegram/i.test(navigator.userAgent)),
  );

  if (tg) {
    try {
      tg.ready();
      tg.expand();
    } catch {
      /* ignore */
    }
  }

  if (tg && isRealTelegram) {
    try {
      tg.setHeaderColor?.('#132122');
      tg.setBackgroundColor?.('#132122');
      tg.setBottomBarColor?.('#0d1718');
      tg.disableVerticalSwipes?.();
      // Bot API 8.0+ true edge-to-edge fullscreen (mobile + desktop Telegram)
      tg.requestFullscreen?.();
      if (tg.platform === 'ios' || tg.platform === 'android') {
        tg.lockOrientation?.();
      }
      syncTelegramLayoutVars(tg);
      tg.onEvent?.('viewportChanged', () => syncTelegramLayoutVars(tg));
      tg.onEvent?.('safeAreaChanged', () => syncTelegramLayoutVars(tg));
      tg.onEvent?.('contentSafeAreaChanged', () => syncTelegramLayoutVars(tg));
      tg.onEvent?.('fullscreenChanged', () => syncTelegramLayoutVars(tg));
    } catch {
      /* ignore unsupported methods on older TG versions */
    }

    return {
      kind: 'telegram',
      haptic(style = 'light') {
        try {
          tg.HapticFeedback?.impactOccurred(style);
        } catch {
          /* ignore */
        }
      },
      async shareText(text: string) {
        if (tg.openTelegramLink) {
          const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(text)}`;
          tg.openTelegramLink(shareUrl);
          return true;
        }
        return false;
      },
    };
  }

  const isVk = new URLSearchParams(window.location.search).has('vk_app_id');
  if (isVk) {
    void vkBridge.send('VKWebAppInit').catch(() => {});
    return {
      kind: 'vk',
      haptic(style = 'light') {
        void vkBridge.send('VKWebAppTapticImpactOccurred', { style }).catch(() => {});
      },
      async shareText(text: string) {
        try {
          await vkBridge.send('VKWebAppCopyText', { text });
          return true;
        } catch {
          return false;
        }
      },
    };
  }

  return {
    kind: 'browser',
    haptic() {},
    async shareText(text: string) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    },
  };
}
