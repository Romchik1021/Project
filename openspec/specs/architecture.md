# Архитектура проекта «Барыга: Автоимперия»

## 1. Обзор архитектуры

Проект представляет собой гибридную мобильную игру, построенную на базе двухслойной архитектуры:
1. **Нативная оболочка (React Native / Expo Shell)**:
   - Точка входа: `App.tsx`.
   - Использует `react-native-webview` для рендеринга основного игрового интерфейса и логики в изолированном полноэкранном WebView.
   - Обеспечивает интеграцию с возможностями мобильной ОС: управление статус-баром (`StatusBar hidden`), перехват аппаратной кнопки «Назад» (`BackHandler`), системный сплэш-скрин (`expo-splash-screen`), тактильный отклик (`expo-haptics`).
   - Двусторонний мост связи: передача событий из WebView через `window.ReactNativeWebView.postMessage` (например, `EXIT_APP`) и вызовы из нативного слоя в WebView через `webViewRef.current.injectJavaScript` (навигация `window.navigateBack()`).

2. **Игровой движок и Web-слой (Core Web Monolith)**:
   - Основной файл: `index.html` (монолитный бандл, содержащий разметку, стили Tailwind и логику компонентов `<script type="text/babel">`).
   - Автоматически синхронизируется в нативные ассеты Android (`android/app/src/main/assets/index.html`) и сериализуется в TypeScript-модуль `src/assets/htmlContent.ts` для загрузки через `react-native-webview`.

3. **Модульный слой React Native (`src/`)**:
   - Набор типизированных модулей, компонентов и Zustand-сторов для параллельной разработки, тестирования и поэтапной нативной миграции экранов.

---

## 2. Структура каталогов

```text
├── App.tsx                     # Корневой компонент Expo/React Native (WebView контейнер)
├── index.html                  # Монолитный веб-движок игры (~21k строк)
├── maps.html                   # Вспомогательный модуль интерактивной карты
├── global.css                  # Глобальные стили NativeWind/Tailwind
├── app.json                    # Конфигурация Expo (версии, ориентация, иконки, splash)
├── eas.json                    # Профили сборки EAS Build (preview APK, production AAB)
├── package.json                # Зависимости и скрипты проекта
├── tsconfig.json               # Настройки компилятора TypeScript
├── babel.config.js             # Конфигурация Babel с NativeWind
├── metro.config.js             # Конфигурация сборщика Metro
├── tailwind.config.js          # Конфигурация тем и утилит Tailwind CSS
│
├── src/                        # Исходный код нативного TypeScript/React Native слоя
│   ├── assets/                 # Генерация и синхронизация ассетов (htmlContent.ts)
│   ├── components/             # Модульные React Native UI компоненты
│   │   ├── diagnostic/         # Компоненты отладки и диагностики
│   │   ├── AbandonedGarageModal.tsx
│   │   ├── BuyerCallModal.tsx
│   │   ├── CarCard.tsx
│   │   ├── CarVector.tsx
│   │   ├── ContainerAuctionModal.tsx
│   │   ├── DealShareModal.tsx
│   │   ├── GarageCarDetail.tsx
│   │   ├── MarketCarDetail.tsx
│   │   ├── StarterQuestWidget.tsx
│   │   └── TutorialModal.tsx
│   ├── constants/              # Статические константы и справочники (cars.ts, database.ts)
│   ├── screens/                # Экраны приложения (Home, Garage, Market, Bank, etc.)
│   ├── services/               # Сервисы (шрифты, звуки, локальное хранилище)
│   ├── store/                  # Глобальное состояние Zustand (usePlayerStore, useGarageStore и др.)
│   ├── types/                  # Описания типов данных TypeScript (game.ts, declarations.d.ts)
│   └── utils/                  # Вспомогательные математические и логические функции
│
├── android/                    # Нативный проект Android (Gradle, AndroidManifest, Keystore)
├── assets/                     # Графические ассеты (иконки, сплэш-скрин, адаптивные иконки)
├── fonts/                      # Пользовательские шрифты
├── jpg/                        # Дополнительные изображения и текстуры
├── vendor/                     # Сторонние локальные библиотеки и ресурсы
├── scratch/                    # Служебные скрипты сборки, проверки и синхронизации
│   ├── check_undeclared.js     # AST-валидатор необъявленных переменных в index.html
│   └── sync_assets.js          # Скрипт синхронизации index.html в Android и htmlContent.ts
└── openspec/                   # Документация и спецификации изменений OpenSpec
    ├── config.yaml             # Конфигурация OpenSpec
    ├── specs/                  # Базовые спецификации проекта
    └── changes/                # Изменения и задачи OpenSpec
```

---

## 3. Потоки данных и интеграция (Data Flow & Bridges)

1. **Жизненный цикл синхронизации ассетов**:
   - `index.html` изменяется разработчиком.
   - Запуск `npm run sync` (`scratch/check_undeclared.js && scratch/sync_assets.js`).
   - `check_undeclared.js` парсит AST секций `<script type="text/babel">` через TypeScript Compiler API, блокируя сборку при наличии синтаксических ошибок или необъявленных переменных.
   - `sync_assets.js` распространяет актуальный HTML в `android/app/src/main/assets/` и `src/assets/htmlContent.ts`.

2. **Взаимодействие Native <-> WebView**:
   - WebView перехватывает навигацию и события жизненного цикла.
   - При нажатии аппаратной кнопки «Назад» на Android `App.tsx` транслирует вызов в `window.navigateBack()`.
   - При запросе закрытия приложения из интерфейса игры WebView отправляет JSON `{"type": "EXIT_APP"}`, обрабатываемый в `BackHandler.exitApp()`.

---

## 4. Экран настроек и профиль игрока (`settings-screen`)

- **Карточка профиля и позывного**:
  - Расположена первой строкой в `settings-screen` (над переключателями тем оформления).
  - Поле ввода с лимитом `maxLength={18}` и счетчиком `N/18`.
  - Генератор случайных позывных (`🎲`, `generateRandomCallsign()`, звук `sfx.playDice()`): база 5000+ уникальных комбинаций на основе `FIRST_NAMES` (50 имён), `CALLSIGNS` (80 позывных), `STATUS_PREFIXES` (25 префиксов) и `SPECIALTY_SUFFIXES` (30 специализаций) с 3 шаблонами (`Имя «Позывной»`, `Префикс Имя`, `Имя Специализация`) и лимитом до 18 символов. Интегрирован в `defaultPlayer`, кнопку кубика в Настройках и полный сброс сохранений.
  - Сохранение: автоматический фолбэк на `'Перекуп'` при пустой строке, вызов `sfx.playTap()`, синхронизация со стейтом `player.name`, немедленная запись в `localStorage` (`baryga_save_v1`) и глобальное сохранение игры (`saveGameToStorage()`).
  - Реактивное обновление имени в статус-баре HUD и на Главном экране: сквозная унификация отображения позывного через `{player.name || 'Перекуп'}` с защитой от переполнения (`truncate`, ограничение ширины) на Главном экране (Хабе), в Личном кабинете, ДКП и диалогах.

