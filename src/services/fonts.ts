/**
 * fonts.ts — Сервис управления кастомными шрифтами «Барыга: Автоимперия»
 *
 * Поддерживаемые шрифты:
 * - Russo One (RussoOne-Regular) — Заголовки, бейджи, логотипы
 * - JetBrains Mono (JetBrainsMono-Bold, JetBrainsMono-Regular) — Цены, пробег, VIN, таймеры
 * - Inter (Inter-Regular, Inter-Bold) — Интерфейсный текст, кнопки, списки
 *
 * Предусмотрен бесшовный fallback на системные шрифты (sans-serif, monospace),
 * чтобы вёрстка экранов не ломалась и не блокировала рендеринг при холодном старте.
 */

import { Platform, TextStyle } from 'react-native';
import { useFonts, loadAsync, isLoaded } from 'expo-font';

/**
 * Имена зарегистрированных семейств шрифтов
 */
export const AppFontNames = {
  RussoOne: 'RussoOne-Regular',
  JetBrainsMonoBold: 'JetBrainsMono-Bold',
  JetBrainsMonoRegular: 'JetBrainsMono-Regular',
  InterRegular: 'Inter-Regular',
  InterBold: 'Inter-Bold',
} as const;

export type AppFontKey = keyof typeof AppFontNames;

/**
 * Системные резервные шрифты (Fallbacks для Android / iOS)
 */
export const SystemFontFallbacks = {
  heading: Platform.select({
    ios: 'Trebuchet MS',
    android: 'sans-serif-condensed',
    default: 'sans-serif',
  }),
  mono: Platform.select({
    ios: 'Courier New',
    android: 'monospace',
    default: 'monospace',
  }),
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'sans-serif',
  }),
};

/**
 * Карта локальных ассетов шрифтов для Expo Bundler
 */
export const appFontAssets: Record<string, any> = {
  [AppFontNames.RussoOne]: require('../../assets/fonts/RussoOne-Regular.ttf'),
  [AppFontNames.JetBrainsMonoBold]: require('../../assets/fonts/JetBrainsMono-Bold.ttf'),
  [AppFontNames.JetBrainsMonoRegular]: require('../../assets/fonts/JetBrainsMono-Regular.ttf'),
  [AppFontNames.InterRegular]: require('../../assets/fonts/Inter-Regular.ttf'),
  [AppFontNames.InterBold]: require('../../assets/fonts/Inter-Bold.ttf'),
};

/**
 * Глобальный флаг успешной загрузки шрифтов в рантайме
 */
let isFontsGloballyLoaded = false;

/**
 * Асинхронная императивная загрузка шрифтов
 * (например, во время Splash Screen или до запуска основного рендера)
 */
export async function loadAppFonts(): Promise<boolean> {
  if (isFontsGloballyLoaded) return true;

  try {
    await loadAsync(appFontAssets);
    isFontsGloballyLoaded = true;
    return true;
  } catch (error) {
    // В случае ошибки или работы в среде без нативных ассетов
    // приложение продолжит работу с системными fallback-шрифтами
    console.warn('[Fonts] Ошибка загрузки кастомных шрифтов, активирован fallback:', error);
    isFontsGloballyLoaded = false;
    return false;
  }
}

/**
 * Проверка загрузки конкретного шрифта
 */
export function isFontAvailable(fontName: string): boolean {
  if (isFontsGloballyLoaded) return true;
  try {
    return isLoaded(fontName);
  } catch {
    return false;
  }
}

/**
 * Получение безопасного имени семейства шрифтов с авто-fallback
 *
 * @param type 'heading' | 'mono' | 'monoRegular' | 'sans' | 'sansBold'
 * @returns Строка семейства шрифтов для React Native TextStyle
 */
export function getFontFamily(
  type: 'heading' | 'mono' | 'monoRegular' | 'sans' | 'sansBold' = 'sans'
): string {
  switch (type) {
    case 'heading':
      return isFontAvailable(AppFontNames.RussoOne)
        ? AppFontNames.RussoOne
        : SystemFontFallbacks.heading;

    case 'mono':
      return isFontAvailable(AppFontNames.JetBrainsMonoBold)
        ? AppFontNames.JetBrainsMonoBold
        : SystemFontFallbacks.mono;

    case 'monoRegular':
      return isFontAvailable(AppFontNames.JetBrainsMonoRegular)
        ? AppFontNames.JetBrainsMonoRegular
        : SystemFontFallbacks.mono;

    case 'sansBold':
      return isFontAvailable(AppFontNames.InterBold)
        ? AppFontNames.InterBold
        : SystemFontFallbacks.sans;

    case 'sans':
    default:
      return isFontAvailable(AppFontNames.InterRegular)
        ? AppFontNames.InterRegular
        : SystemFontFallbacks.sans;
  }
}

/**
 * Готовые пресеты стилей для прямого применения в Text style={}
 */
export const FontStyles = {
  heading: {
    fontFamily: getFontFamily('heading'),
  } as TextStyle,
  price: {
    fontFamily: getFontFamily('mono'),
  } as TextStyle,
  mono: {
    fontFamily: getFontFamily('mono'),
  } as TextStyle,
  body: {
    fontFamily: getFontFamily('sans'),
  } as TextStyle,
  bodyBold: {
    fontFamily: getFontFamily('sansBold'),
  } as TextStyle,
};

/**
 * React-хук для инициализации кастомных шрифтов в корневом компоненте App.tsx
 *
 * Возвращает:
 * - fontsLoaded: boolean (true, если кастомные шрифты готовы)
 * - fontError: Error | null (ошибка загрузки, если возникла)
 * - getFont: хелпер безопасного получения имени шрифта
 */
export function useAppFonts(): {
  fontsLoaded: boolean;
  fontError: Error | null;
  getFont: typeof getFontFamily;
} {
  const [loaded, error] = useFonts(appFontAssets);

  if (loaded && !isFontsGloballyLoaded) {
    isFontsGloballyLoaded = true;
  }

  return {
    fontsLoaded: loaded,
    fontError: error,
    getFont: getFontFamily,
  };
}
