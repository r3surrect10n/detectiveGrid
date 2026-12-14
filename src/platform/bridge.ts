import vkBridge from '@vkontakte/vk-bridge';

export type PlatformKind = 'telegram' | 'vk' | 'browser';

interface TelegramWebAppLike {
  initData?: string;
  ready(): void;
  expand(): void;
  setHeaderColor?(color: string): void;
  setBackgroundColor?(color: string): void;
  disableVerticalSwipes?(): void;
  openTelegramLink?(url: string): void;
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

export function initPlatformBridge(): PlatformBridge {
  const tg = window.Telegram?.WebApp;
  const isRealTelegram = Boolean(tg && (tg.initData || /Telegram/i.test(navigator.userAgent)));

  if (tg && isRealTelegram) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.('#132122');
    tg.setBackgroundColor?.('#132122');
    tg.disableVerticalSwipes?.();

    return {
      kind: 'telegram',
      haptic(style = 'light') {
        try {
          tg.HapticFeedback?.impactOccurred(style);
        } catch {
          /* ignore unsupported versions */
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
