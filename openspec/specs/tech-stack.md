# Технологический стек проекта «Барыга: Автоимперия»

## 1. Основные платформы и среды исполнения

- **Мобильный фреймворк**: Expo SDK 57 (`expo: ^57.0.23`), React Native (`react-native: ^0.86.3`).
- **Ядро интерфейса**: React 19 (`react: ^19.2.3`), React DOM.
- **Язык разработки**: TypeScript (`typescript: ~6.0.3`) со строгой типизацией нативного слоя.
- **Контейнеризация WebView**: `react-native-webview: ^14.0.1` (обеспечивает аппаратное ускорение, доступ к локальным ассетам `file:///android_asset/` и двунаправленный мост `postMessage`).
- **Кроссплатформенный слой**: `@capacitor/core: ^8.5.2`, `@capacitor/ios: ^8.5.2`.

---

## 2. Стилизация и интерфейс

- **Стилизация нативного слоя**: `nativewind: ^4.2.7`, `tailwindcss: ^3.4.19`.
- **Векторная графика**: `react-native-svg: 15.15.4`.
- **Высокопроизводительные списки**: `@shopify/flash-list: 2.0.2`.
- **Анимации и потоки**: `react-native-reanimated: 4.5.1`, `react-native-worklets: ^0.10.0`.
- **Шрифты и сплэш**: `expo-font: ~57.0.4`, `expo-splash-screen: ~57.0.9`.
- **Тактильная отдача**: `expo-haptics: ~57.0.3`.

---

## 3. Управление состоянием

- **Хранилище состояния**: Zustand (`zustand: ^5.0.15`).
- **Архитектура хранилищ**:
  - `usePlayerStore`: параметры игрока, баланс, репутация, перки, опыт, уровень.
  - `useGarageStore`: автопарк игрока, состояние авто, запчасти, история улучшений.
  - `useMarketStore`: генерация рынка автомобилей, таймеры обновления, фильтрация лотов.
  - `useFreelanceStore`: доступные разовые заказы, статус выполнения, награды.
  - `useBankStore`: кредитная линия, депозиты, процентные ставки.
  - `useContractStore`: долгосрочные контракты поставки техники.
  - `useScandalStore`: система рисков, проверок ГИБДД, штрафов и репутационных скандалов.
  - `useSettingsStore`: системные настройки, звук, громкость, сброс прогресса.

---

## 4. Сборка, валидация и автоматизация

- **Сборщик нативных бандлов**: EAS CLI (`eas build`), локальный Gradle (`expo run:android`).
- **Скрипты синхронизации (`scratch/`)**:
  - `scratch/check_undeclared.js`: Интеграция с TypeScript Compiler API (`typescript`). Парсит секции Babel-скриптов в `index.html` и выявляет коды ошибок TS2304 (Cannot find name), TS2552 (Did you mean), TS2588 (Cannot assign to constant), TS2451 (Cannot redeclare block-scoped variable).
  - `scratch/sync_assets.js`: Экспорт `index.html` в `android/app/src/main/assets/index.html` и `src/assets/htmlContent.ts`.
- **Команды package.json**:
  - `npm run sync`: валидация переменных + синхронизация ассетов.
  - `npm run prestart` / `npm run preandroid`: автоматический синк перед запуском приложения.
  - `npm run build:apk`: подготовка preview APK через EAS.
  - `npm run build:bundle`: подготовка релизного AAB через EAS.
