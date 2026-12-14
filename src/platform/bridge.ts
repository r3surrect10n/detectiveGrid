import vkBridge from '@vkontakte/vk-bridge';

export type PlatformKind = 'telegram' | 'vk' | 'browser';

interface TelegramWebAppLike {
  ready(): void;
  expand(): void;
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
}

export function initPlatformBridge(): PlatformBridge {
  const tg = window.Telegram?.WebApp;
  if (tg) {
    tg.ready();
    tg.expand();
    return {
      kind: 'telegram',
      haptic(style = 'light') {
        tg.HapticFeedback?.impactOccurred(style);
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
    };
  }

  return {
    kind: 'browser',
    haptic() {},
  };
}
