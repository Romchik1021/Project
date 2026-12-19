# AGENTS.md — правила проекта (v7)

Этот файл читают AI-агенты (DeepSeek Harness, Kimi Code и др.) — из корня и вложенных каталогов. Следуй правилам без уточнений, чтобы экономить токены.

## О проекте

- **Название:** Барыга: Автоимперия (симулятор перекупа).
- **Пакет:** `com.baryga.game`
- **Архитектура:** React Native (обёртка) + HTML5 (игра загружается в `WebView`).
- **Нативные модули (Kotlin):**
  - `YandexAds` — показ rewarded-рекламы.
  - `SaveTransfer` — экспорт/импорт сохранений через Android SAF.
- **Данные:** Оффлайн, хранение через MMKV / localStorage. Опционально — облачный сейв в Yandex Object Storage (только по кнопке игрока).
- **Релиз:** Android App Bundle (.aab) для RuStore.
- **Веб-витрина:** `site/play` + деплой на `romchik1021.github.io` (проверяется модерацией RuStore); зеркало — `baryga-game.website.yandexcloud.net/play/`.
- **Облако:** Yandex Cloud Functions (`baryga-save`, `baryga-load`, `baryga-auth`, `baryga-bot`) + Object Storage `baryga-game`.

## Структура проекта

```text
F:\Project/
├── App.tsx                 # Точка входа RN, WebView, BackHandler, NativeWheelLoader
├── index.html              # КОРНЕВОЙ источник правды HTML-игры
├── src/assets/htmlContent  # Строковый литерал htmlContent, инжектится в WebView (производное)
├── site/play/index.html    # Веб-демо (производное, зеркало корня)
├── site/play/tgapp.html    # Telegram Mini App: вход по initData (без webhook)
├── site/play/oauth-bridge.html # Мост Яндекс-OAuth для сайта/приложения
├── cloud-saves/            # Исходники облачных функций (common/save/load/auth/bot)
├── android/                # Нативный слой (Gradle, Kotlin)
│   ├── app/build.gradle    # Версии, signingConfigs, зависимости
│   ├── app/release.keystore# Релизный ключ
│   └── app/src/main/java/com/baryga/game/
│       ├── MainActivity.kt
│       ├── YandexAdsModule.kt
│       └── SaveTransferModule.kt
├── android/app/src/main/assets/index.html  # Ассет WebView (производное, пересобирается из корня)
├── scratch/sync_assets.js  # Синхронизация производных (esbuild)
├── PRIVACY_POLICY.md       # Политика (152-ФЗ)
├── RUSTORE_RELEASE_CHECKLIST.md
├── CHANGELOG.md            # История изменений (формат ниже)
└── AGENTS.md               # ← ты здесь
```

## Стиль правок (ЭКОНОМИЯ ТОКЕНОВ)

**ГЛАВНОЕ ПРАВИЛО:** Делай точечные патчи. Не переписывай `App.tsx`, Kotlin-файлы или `index.html` целиком, если не просят.

- HTML-логика игры (цены, тексты торга, UI гаража, навигация, слои) — правь в корневом `index.html`, затем синхронизируй производные.
- Нативный функционал (реклама, сохранения, bridge) — правь Kotlin-модули и `App.tsx`.
- Избегай лишних рефакторингов.
- После изменения кода сразу пиши короткий changelog по формату ниже.
- Отвечай по-русски, кратко: 2–3 предложения + код. Не предлагай рефакторинг, пока не попросят.
- Не тащи в свой коммит чужие dirty-изменения из рабочего дерева (разводи по отдельным коммитам).

## Карта якорей (читать отсюда, НЕ сканировать весь index.html)

> Цель: агент идёт к нужному месту по маркеру, как по GPS, а не перечитывает огромный файл. Маркеры — уникальные строки рядом с целевым кодом. При изменении структуры файла обнови карту тем же коммитом. Стоимость правки по маркеру — десятки K токенов; стоимость поиска по файлу — ~1M.

### Мост (bridge HTML ↔ RN)

| Что ищу | Где живёт | Маркер для поиска |
|---|---|---|
| Обработка сообщений из HTML (`onMessage`) | `App.tsx` | `if (data?.type === '` |
| Инжект колбэка в HTML | `App.tsx` | `injectJavaScript(` |
| Экспорт сейва (RN-ветка) | `App.tsx` | `SAVE_FILE_EXPORT` |
| Импорт сейва (RN-ветка) | `App.tsx` | `SAVE_FILE_IMPORT` |
| Показ рекламы (RN-ветка) | `App.tsx` | `SHOW_REWARDED` |
| Предзагрузка рекламы (RN-ветка) | `App.tsx` | `PRELOAD_REWARDED` |
| Выход из приложения (RN-ветка) | `App.tsx` | `EXIT_APP` |
| Ответ импорта (HTML-колбэк) | корневой `index.html` | `window.__onSaveFileImported =` |
| Ответ экспорта (HTML-колбэк) | корневой `index.html` | `window.__onSaveFileExported =` |
| Ответ рекламы (HTML-колбэк) | корневой `index.html` | `window.__onAdReward =` |
| Ответ ошибки рекламы (HTML-колбэк) | корневой `index.html` | `window.__onAdFailed =` |
| Отправка postMessage из игры | корневой `index.html` | `ReactNativeWebView.postMessage(` |

### Навигация и слои (iOS/свайп/Back)

| Что ищу | Где живёт | Маркер для поиска |
|---|---|---|
| Закрытие верхнего слоя | корневой `index.html` | `const closeTopLayer = () => {` |
| Откат на шаг назад | корневой `index.html` | `const navigateBack = () => {` |
| Обработчик свайпа (порог + исключения тегов) | корневой `index.html` | список `input, select, textarea, canvas` внутри touch-обработчика |
| Отмена клика при свайпе на кнопке (после фикса риска Б) | корневой `index.html` | `suppressClick` |
| Safe-area для полноэкранных слоёв | корневой `index.html` | `env(safe-area-inset-top)` |
| Аппаратный Back (RN) | `App.tsx` | `BackHandler` / `window.navigateBack` |

### Облако, торг и веб-реклама (маркеры)

| Что ищу | Где живёт | Маркер для поиска |
|---|---|---|
| Конфиг облака (URL функций, redirect) | корневой `index.html` | `const CLOUD_SAVE = {` |
| Сохранение/загрузка в облако | корневой `index.html` | `const handleCloudSave` / `const handleCloudLoad` |
| Выбор сейва при конфликте | корневой `index.html` | `cloudConflict` |
| Вход через Telegram (бот/Mini App) | корневой `index.html` | `const handleCloudLoginTelegram` / `startTgBotPoll` |
| Страница Telegram Mini App | `site/play/tgapp.html` | `initData` / `action: 'confirm'` |
| Сводные аргументы дефектов | корневой `index.html` | `buildBargainArgumentGroups` |
| Подсказка «Скидка ≈ …» | корневой `index.html` | `getBargainArgumentHints` |
| Веб-реклама РСЯ | корневой `index.html` | `WEB_AD_BLOCKS` / `ensureWebAdsSdk` |
| Мини-игра компрессометра (HTML-шаблон) | корневой `index.html` | `<template id="compression-game-template">` |
| Модалка замера компрессии (iframe srcdoc) | корневой `index.html` | `function CompressionGameModal` |
| План/разбор замера компрессии | корневой `index.html` | `function getCompressionPlan` / `function evaluateCompressionResult` |
| Аргумент «Замер компрессии» в торге | корневой `index.html` | `defectArgKey === 'compression'` / `case 'compression'` |

**Производные копии `index.html`** (правятся ТОЛЬКО синхронизацией с корнем, см. следующий раздел):
- `android/app/src/main/assets/index.html`
- `site/play/index.html`
- `src/assets/htmlContent.ts` (строка `htmlContent`)

## Синхронизация производных (ОБЯЗАТЕЛЬНО после любой правки корневого index.html)

Корневой `index.html` — источник правды. Любая его правка должна быть продублирована идентично во ВСЕ производные копии.

1. **Основной путь (рабочий):** запусти `node scratch/sync_assets.js` — он пересобирает `android/.../assets/index.html` и `src/assets/htmlContent.ts` из корня через esbuild. `site/play/index.html` скрипт НЕ пишет — его зеркалируй вручную.
2. **Fallback (только если скрипт снова упадёт с `EPERM`):** не чини песочницу сам — синхронизируй каждую производную вручную точечным патчем до идентичного состояния и зафиксируй строкой в `CHANGELOG.md`: `chore(assets): sync_assets.js blocked by sandbox EPERM, производные синхронизированы вручную (N файлов)`.
3. **Проверка идентичности:** после синхронизации сравни целевую функцию/блок между корнем и всеми производными по карте якорей (diff должен быть пуст после нормализации кавычек `\uXXXX` и отступов компилятора; различия только в формате сборки — логика и тексты те же).
4. Запрещено оставлять производные рассинхронизированными: веб-демо и рантайм WebView должны нести тот же код, что и корень.

## Шаблон CHANGELOG.md (один формат, не изобретать стиль)

Формат строки: `<тип>(<scope>): <описание>`, где тип ∈ {feat, fix, chore, docs, perf, refactor}. Примеры:

```markdown
## [Unreleased]
- fix(bridge): импорт сейва теперь маршрутизирует ошибку в __onSaveFileImported (App.tsx + index.html)
- feat(nav): свайп/Back закрывают верхний слой, затем шаг назад; safe-area для iOS
- chore(assets): sync_assets.js прошёл, производные пересобраны из корня (4 файла)
- docs: AGENTS.md v5 (карта якорей навигации, инварианты свайпа, правило CDP)
```

Правила: одна задача = одна строка; scope в скобках обязателен; описание согласованным временем; при релизе блок `[Unreleased]` переносится в заголовок версии.

## Версионирование (КРИТИЧНО для RuStore)

Текущая версия: **1.0.8, `versionCode 124`** (2026-12-15). Перед заливкой всегда пересобирать `bundleRelease`: APK может быть новее AAB.

При любом изменении, требующем новой сборки `.aab` / `.apk`:

1. **`android/app/build.gradle`**:
   - `versionCode` = предыдущий + 1 (целое число, обязательно инкрементировать!).
   - `versionName` = "1.0.x" (строка).
2. **`app.json`** (если используется Expo):
   - `version` = "1.0.x"
   - `android.versionCode` = новое значение.

Для микро-патчей (правки catch-блока, текстов, CSS, навигационных эвристик), которые НЕ идут в релизную сборку, `versionCode` не трогать.

## Сборка для RuStore (Команды Gradle)

**НЕ используй команды Capacitor (`npx cap sync`), их здесь нет!**

```powershell
# Очистка (только если сборка сломалась)
cd android
.\gradlew.bat clean

# Сборка релизного APK (для локального теста на телефоне)
cd android
.\gradlew.bat assembleRelease
# Артефакт: android/app/build/outputs/apk/release/app-release.apk

# Сборка релизного AAB (ОБЯЗАТЕЛЬНО для загрузки в консоль RuStore)
cd android
.\gradlew.bat bundleRelease
# Артефакт: android/app/build/outputs/bundle/release/app-release.aab
```

## Механика bridge и WebView (правила кодирования)

Связь между HTML-игрой и React Native идёт через `window.ReactNativeWebView.postMessage`.

- **Из HTML в RN:** `window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'SHOW_REWARDED', requestId: '123' }))`
- **Из RN в HTML (инжект):** `webViewRef.current?.injectJavaScript("window.__onAdReward && window.__onAdReward('123'); true;");`
- При добавлении новых команд в bridge — обновляй обработчик `onMessage` в `App.tsx` И JS-сторону игры, И карту якорей выше.
- Новый тип добавлять ОДНОВРЕМЕННО в три места: 1) реестр ниже, 2) `onMessage` в `App.tsx`, 3) JS-сторону игры (+ все производные `index.html`).
- Всегда обрабатывать ветку ошибки (`__onAdFailed` и т.п.): игрок не должен оставаться с зависшим экраном.

## Факты из кода (справочник — читать отсюда, НЕ перечитывать index.html ради справки)

> Снимок состояния кода на 2026-12-09. При изменении схемы сейва, bridge, навигации, облака, торга или рекламы — ОБЯЗАН обновить соответствующий подраздел этого блока тем же коммитом.

### Схема сейва (.baryga, ключ `baryga_ultimate_v18_save`)

- Файл = карта localStorage-ключей; версии `SAVE_VERSION = 2`, `LOGISTICS_SCHEMA_VERSION = 1`.
- Миграция только вверх (`save.version < SAVE_VERSION`), понижения нет.
- Точка миграции: `ensureLogisticsSchema()` — deep-clone входа, идемпотентна, возвращает `{save, changed, warnings}`; пишет в localStorage только при `changed`.
- Перед первой логистической миграцией кладётся несгораемый слепок `baryga_ultimate_v18_pre_logistics_backup`.
- Реестр: `branches` (домашний `branch_home_<cityId>`, приоритет `homeCity → city → currentCity → «Москва»`, `capacity` из `garageCapacity/garageSlots`, единственный `isHome`), `deliveries[]`.
- У машин: `logisticsStatus ∈ {at_branch, legacy_remote, at_seller_lot}` + `branchId`, `legacyAmnestyEligible`; чистка `obdErrors/knownDefects/mechanicalDefect/deliveryId/lockedReason`.
- Легаси-правки на загрузке: «Подмосковье»→«Подольск» в машинах, `freelanceOrders`, `travelState`, `marketFilter`; пересчёт `currentValue` / `customSellingPrice` по маркапу.
- Автосохранение: `saveNow()` сначала пишет основной сейв через `writeAutosavePayload()` (с readback-проверкой), затем отдельно и безопасно обновляет `baryga_ultimate_v18_backup` предыдущим валидным снимком (не чаще раза в 30 с). Ошибка/квота backup не отменяет основное сохранение.
- При старте `recoverMainSaveFromBackup()` заменяет отсутствующий/повреждённый основной сейв проверенной резервной копией; валидные старые сейвы (version 1) не перезаписываются.
- Импорт: base64 или gzip (`SAVE_CODE_GZIP_PREFIX`) → JSON-карта → обязательный `SAVE_KEY` → `validateSaveRecord()` + `ensureLogisticsSchema()` → проверка всех записываемых строк → `writeImportedSaveKeys()` (основной ключ пишется последним, при сбое `restoreImportedSaveKeys()` откатывает все затронутые ключи) → `setBranches`/`setDeliveries` → reload. На время записи импорта старые таймеры автосохранения приостанавливаются (`saveWriteSuspendedRef`).
- Экспорт/облако: `collectSaveBackup()` вызывает `buildSaveExportMap(storage, () => saveNowRef.current?.())` — принудительный `saveNow()` до чтения; при неудаче экспорт/отправка не выполняются (старые данные не отдаются).
- `SAVE_KEY` и `settings.*` не переименовывать без миграции.
- Любое изменение схемы сейва — с миграцией; старые сейвы открываются без потерь.
- Сейвы никуда не отправляются в сеть автоматически (приватность, 152-ФЗ, оффлайн-режим). Облачная синхронизация — только по явной кнопке игрока и только при подключённом аккаунте.

### Облачные сохранения (опционально)

- Клиент: `CLOUD_SAVE` в `index.html`; `saveUrl`, `loadUrl`, `authUrl`, `yandexClientId`, `yandexRedirectUri`.
- Функции Yandex Cloud Functions: `baryga-save` (`d4etoecmad2llsgscqa8`), `baryga-load` (`d4e94jevqkpkgl71bdib`), `baryga-auth` (`d4e3sqf0sjr549kp296r`), `baryga-bot` (`d4e3js6vdh9j4fojc112`); бакет `baryga-game`, SA `aje9k7t2hpaed5v1aua1`.
- Ключи: `saves/<userKey>.json` (+ серверная предыдущая копия `saves/<userKey>.prev.json` при сохранении); коды входа — `saves/auth/codes/<8 digits>.json` (TTL 5 минут), rate-limit в `saves/auth/rl/`.
- Провайдеры: `telegram` (Login Widget, `authData.hash`), `telegram_bot` (подпись Mini App/bot HMAC, 30 дней), `yandex` (`login.yandex.ru/info`).
- Лимит сейва: `MAX_SAVE_BYTES = 3670016` (потолок платформы на тело запроса); больше — `413`/фоллбэк.
- `handleCloudLoad` при наличии обоих сейвов открывает `cloudConflict` с выбором «облако / локальное / отмена»; в облако пишется только после явного выбора.
- Telegram: кнопка создаёт 8-значный код, открывает `t.me/Baryga_autoBot/app?startapp=<code>`; Mini App `site/play/tgapp.html` подтверждает `initData` через `baryga-auth.confirm`. `baryga-auth`: лимиты по IP (start 5/мин, confirm 20/мин, status 60/мин), confirm одноразовый/идемпотентный для того же Telegram-id, status удаляет код после выдачи. Webhook бота не используется (Telegram → Yandex Cloud недоступен), поэтому `/start`-бот-сценарий не основной.
- В приложении облачные `fetch` идут через нативный мост `CLOUD_FETCH` (WebView без universal-доступа к файлам: `allowFileAccessFromFileURLs=false`, `allowUniversalAccessFromFileURLs=false`); в браузере — обычный `fetch`. Lifecycle бакета удаляет `saves/auth/` через 1 день.
- Яндекс: OAuth через `site/play/oauth-bridge.html`; на мобильном сайте — в той же вкладке, в приложении — внешний браузер + deep link `baryga://oauth/yandex`.
- Ошибки клиенту: `auth`, `storage`, `internal`, `too_large`, `network`, `http_<code>`.

### Торг: сводные аргументы и подсказки

- `buildBargainArgumentGroups(car)` группирует дефекты: `cut` (распил/врезка), `legal` (документы/юр. чистота), `engine` (мотор/КПП), `obd` (диагностика/электрика), `body` (кузов: окрас/шпатлёвка/притёртости/коррозия), `minor` (салон/обвес/ходовая).
- `body` включает зоны `BODY_ZONE_LABELS`, `hidden_foam`, `bumper_scratch`, `small_dent`, `corrosion`, `scratches`, `dents`; `cut` не смешивается с кузовом.
- Полы торга — единая `getSellerBargainFloors(car)`: `softFloor` (psych. планка от `askingPrice * seller.minFloorPct` минус инсайд), `absoluteFloor` (не ниже 70% asking / сохранённого пола / arch−12%), `flexibleFloor` (0.85 от soft, не ниже absolute). Её используют `sendChatMessage`, `getBargainArgumentHints`, `getSellerFloorSummary` и placeholder. Ранний отказ — только на `absoluteFloor`; ветки ограничивают шаг через `flexibleFloor` (0.85–0.92), поэтому после первого аргумента торг не «схлопывается».
- `getBargainArgumentHints(car, player)` считает от `askingPrice`, общий потолок 30%, запас до `flexibleFloor`, учитывает `agreedPrice` и `seller.stubbornness` (фактор `1.12 - stubbornness * 0.0015`, зажат 0.85–1.2), округление до 500 ₽.
- `sendChatMessage` держит ref-лок 1000 мс и читает живой `marketCarsRef`; `ChatInputBar` блокирует ввод/кнопки на `isSellerTyping`; пользовательское сообщение и `usedDefectArgs` пишутся функциональным updater.
- Механические коды: P0016 (цепь/подшипник) и P0300 (КШМ/задиры) нельзя закрывать ремонтом лампы; для них есть отдельные механические ремонты, после которых `syncCarDiagnostics` снимает код.
- Навык `perks.bargain`: 0–2 — вилка `X–Y ₽`, 3+ — точное `X ₽`; если `currentFloor` достигнут — подсказка «Торг исчерпан — продавец на дне», но аргумент остаётся кликабельным: продавец откажет или уступит по своим правилам.
- Продавец в `sendChatMessage` понимает ключи групп: `cut` — тяжёлая скидка, `body` — по числу деталей/пруфу, `obd` — по числу ошибок, `minor` — щадящая, `legal`/`engine` — свои ветки.
- При отправке группы в `usedDefectArgs` пишутся и ключ группы, и все входящие дефекты; аргумент расходуется один раз и не возвращается после отказа, каждое требование дефекта списывает 1 терпение (базово, плюс штрафы за ложную тревогу/оскорбления).
- Оценка и маржа: бонусы (детейлинг +3%, PROS +5%, IT-Диагност, белая история) суммируются с потолком +12%; легализация даёт +5% к базе; `car.easterEgg` не входит в `foundBonus` (его стоимость начисляется отдельным `eggBonus` при продаже). Итоговая оценка обычных рыночных лотов ограничена вложениями (`getCarMarketEstimate`: +30% к `buyPrice + repairSpent`; контейнер/аукцион/капсула не режутся). `getMarkupAnalysis`: для обычных лотов с известной `buyPrice` `maxAllowedRub` не выше +35% к `effectiveCost`; `getMaxMarkupForTier` всегда использует актуальную модель (legacy 20–30% отключена); `maxAllowedMarketPct` — фактический процент потолка к рынку для кнопки.
- Продажа: `getSaleAccounting(car, offer)` — единый расчёт `baseCost = buyPrice(fallback .85 оценки) + repairSpent`, `grossSale = offer + eggBonus`, `finalPayment = roundPrice(offer − reservedDeposit + eggBonus)`, `profit = offer − baseCost + eggBonus` (убыток отрицательный, не клэмпится), `marginPct`. Используется в прямой продаже, перекупам (eggBonus = 0), контрактах (плюс гонорар), ночном выкупе броней, порту/СВХ и разборке; все пути обновляют `dailyStats` (`appendSaleToDailyStats`) и `player.totalProfit`. `bestDeal` обновляется и для перекупов; аукционный бокс пишет `carsBought +1` и банк-категорию `car_buy`. `grossSale` включает задаток, полученный ранее, `finalPayment` — к зачислению в момент сделки.
- Удалённый задаток: `payCarDeposit` пишет `marketCars[].depositPaid` и `isDepositPaid`, НЕ изменяя `agreedPrice`; `getCarPurchaseTerms()` считает `finalPrice = agreedPrice − depositPaid` и `buyPrice/totalCost = agreedPrice` при покупке. Старые сейвы без `depositPaid` (уже уменьшенный `agreedPrice`) поддерживаются как legacy; `cancelCarDeposit()` возвращает задаток и снимает бронь.
- Брони покупателей: `acceptBuyerDeposit` принимает задаток; `cancelBuyerReservation()` возвращает его через `chargeCashOrDebt`, снимает `reservedDeposit/reservedBuyer/...` и оставляет авто в гараже. В конце дня `handleNightTransition` закрывает брони через `getReservedSalesForNight()` ДО расчёта отчёта: в `reportStats` попадают `carsSold`, `carSalesRevenue`, `dealProfit`, `bestDeal`; в `player` — остаток, `totalProfit`, `soldCount`, `bestDealProfit`, репутация. В `nextDay()` повторного начисления нет; `day_completed` и чек используют `reportStats`.
- Прямой патч `localStorage` при продаже убран: после `acceptIncomingCallFinal` сохранение идёт только через `persistSoon(0)` → `saveNow()` (backup/readback и защита этапа 2).

### ЭБУ и SRS (факты)

- `getCarSpecs(car)` возвращает `engineType, hasEcu, hasCanBus, hasAirbags, transmissionType`; `hasAirbags`: только при наличии ЭБУ, в бюджете с 2008 г., в остальных классах с 2004 г., электрички — да. У шаблона `years` может быть диапазоном — `generateCarLot` считает `actualHasAirbags` по фактическому году лота.
- `getCarEcuProfile(car)` — единый профиль: `hasEcu` (учитывает `engineType==='carburetor'`, `isClassicCarb`, `mechanicalDefect`, явное `hasEcu`), `hasAirbags`, `hasCanBus`. `getCarDiagInfo` берёт поколение от него (`!hasEcu → gen1_carb`, `!hasCanBus → gen2_kline`, иначе `gen3_can`), без эвристик по году/названию.
- `generateCarLot` создаёт `obdModules` только для реальных блоков: ECU — если есть ЭБУ; TCU — только у автомата; SRS — только при `actualHasAirbags`; ABS — при наличии ЭБУ. `hasMaskedSRS` у «Опытного перекупа» только если есть ЭБУ и подушки. `completeOBDScan`/`scanOBDWithScanner` при `!hasEcu` показывают «ЭБУ отсутствует» и не пишут фантомные ошибки; старые сейвы фильтруют SRS/TCU по профилю.

### P2 UI и поездки (факты)

- Терпение: `getPatienceStars(car)` — `patience=0` = 0 звёзд (не fallback на maxPatience), `>5` = 5★ + остаток; все карточки используют её.
- Эндоскоп: `finishEndoscopeInspection` сохраняет `endoscopePhotos` (до 12), `endoscopePhotoCount`, `endoscopeSource: 'market'`; гаражная дефектовка/капремонт ставят `'workbench'`/`'repair'` и 0 фото. При смене `activeCarId` кадры восстанавливаются из `car.endoscopePhotos`; UI не показывает «0/12» как непроверенное, если проверка была без фото.
- Поездки: риск перехвата UI = код (plane 2%, train 12%, poputka 38%); время plane/train от расстояния (800/90 км/ч), попутка от 75 км/ч; в `completeTravelArrival` закрывается дорожное событие, сбрасывается `targetedCarId`; билет с целью в другом городе не тащит старую цель.
- Таймер рейса на паузе при открытом `activeTravelEvent`; `completeTravelArrival` вызывается вне updater `setTravelState`. Покупка авто при `travelState.inTransit` запрещена, перегон своим ходом — для авто с бронью/задатком/контрактом.
- `dailyStats` содержит `carrierCosts` и `fuelCosts` (автовоз и самоход), они входят в `totalExpenses` и строки «Чека перекупа». «Сеть филиалов» считает свободные места через `getBranchFreeSlotsWithIncoming`.
- КАСКО: `INSURANCE_RATE = 0.0005` (0.05%, минимум 500 ₽), выплата при сколах `max(7500, carVal*0.005)`. В пути чат/покупка заблокированы; кнопка «Объявления» ставит фильтр на город назначения. `validateSelfDrive` проверяет `city.minLvl` и `getMaxTravelDistByLevel`.
- Ночная ротация: `nextHotSpot`/`nextFarmCity` считаются до `setPlayer`, `window.__marketCtx` обновляется сразу — новые лоты и звонки той же ночи видят актуальный спрос. Тост измеряется `ResizeObserver`; отступ экрана осмотра — по реальной высоте тоста.
- `handleRentBranch` проверяет `city.minLvl`; поезд: ≤150 км — 140 км/ч (мин. 40 мин), иначе 90 км/ч (мин. 60 мин). Контрактная продажа пишет `carsSold/carSalesRevenue/dealProfit/bestDeal` и добавляет гонорар в `totalProfit`.

### Экономика (факты)

- ГРЗ: `handleMountPlateToCar` пишет `coolPlateObj.markup`; `partOutItem('plate')` платит `markup`, не `value`; UI «Продать» показывает `markup`.
- Допы: `getCarMarketEstimate` включает `mods.audio/wheels.value`; распил платит 50% (`wheelsSell/audioSell`). Контракты: гонорар 4% бюджета, `offerCap = saleLimit − reward`; `refreshContracts` — 3 000 ₽ и ≤2/день (`contractRerollDay/Count`). PROS-кодинг — `getProCodingCost` (1%, мин. 5k) + 10⚡; легализация — `getLegalizationFee` (1%, мин. 50k) + 15⚡; оригинальный ремонт — +1% стоимости. ELM-сброс вызывает `syncCarPriceAfterRepair`; обманку вскрывают major/vip/busy/family/drifter.
- P2: гаражный аукцион старт 140–180k, блиц +45k; `getBodyRepairQuote` без `ignoreCostCap`; фриланс ×1.75; стоянка 0.08%/сутки; капсула/VIP — `isCapsule/isAuctionCar`; ролик блога 5⚡.
- Legacy-номера без `markup` считаются `getPlateScrapMarkup` по тексту; карбюраторный «оригинал» тоже +1% стоимости. Срез за снятые допы — у всех покупателей; `totalModsVal` и фриланс-UI используют фактические выплаты; `codingCost`/`fee` входят в `repairSpent`; отказ контракта проверяет `targetPrice`.

### Время, ночные расходы и навыки (факты)

- Ночные обязательства в сне (`handleNightTransition`) и в переезде через полночь (`advanceTravelTime`) используют одни и те же `BALANCE_CONFIG.calculateOvernightDeductions`, `processCarrierTransitNight`, `processBranchDetailingNight`, `getReservedSalesForNight` и `getSvhStorageDailyCost`; претензии покупателей считаются через `getScandalPenalty`/`splitDueScandals`. В `nextDay()` аренда СВХ больше не списывается повторно; она входит в отчёт/сводку ночи и общий cash/debt.
- `getStarterPerkKey()`/`getStarterPerkAllocated()` определяют бесплатный стартовый ранг по `specialization` (с legacy-фоллбэком); `getSkillResetRefund(player)` = потраченные SP − 1 стартовый ранг. `resetPerks()` сохраняет этот ранг и возвращает ровно `getSkillResetRefund` очков; UI показывает то же число. Старые сейвы с уже открытыми навыками считают стартовый ранг через те же helper'ы.

### Аудит этапа 5 (факты)

- Бронь: `canPerformCarAction` запрещает `listing`/`buyer_call` при `reservedDeposit`; `triggerBuyerCallForCar` перечитывает авто из живого гаража, `acceptIncomingCallFinal` считает по `targetCar`, `acceptBuyerDeposit` проверяет `offersDeposit` и живой объект. Заблокированный лот не принимает задаток и не выпадает из ротации, если задаток уже внесён.
- Гаражный аукцион: в гараж копируется `isSold:false`; результат с неполученным авто не стирается крестиком и переоткрывается через `openGarageAuction`. Ночной детейлинг учитывает `equipment.garageTier`, пишет `repairSpent` и синхронизирует цену, полирует только `scratch` с толщиной <180 мкм.
- `media_star` больше не удаляется из `unlockedAchievements` при падении подписчиков; `phoenix_car` проверяет `car.mods.elmCleared/checkTaped`. `splitDueScandals` дедуплицирует по `scandal.id` (fallback — carName+dueDay+problem+buyer). Выкуп брони в ночном переезде даёт +0.1 репутации.
- Контейнеры: второй бокс не продлевает кулдаун на 8-й день; активный `sequential_turns` возобновляется при повторном открытии терминала; завершение награды не теряется через ✕ или полный гараж. `sendChatMessage` принимает число без контекста только как всю сумму сообщения, проценты — только с триггером скидки, «не согласен» не считается согласием.
- Завершённая, но не забранная награда стартового квеста не скрывается при уровне ≥3; кнопка «Скрыть» для неё не показывается.

### Критические исправления этапа 5.1 (факты)

- `buyEquipment`, `upgradePerk`, `resetPerks`, `refreshContracts`, `handleRepayLoan`, `claimCarFromSvh` держат `tryAcquireActionLock` и повторно проверяют инвариант в функциональном updater; побочные эффекты (банк/XP/награды) вынесены за updater. Подтверждение утилизации дополнительно защищено `car.isSold` и живым гаражом.
- Звонки имеют `callId`; `incomingCallRef`, `incomingCallTimerRef`, `incomingCallCloseTimerRef`, `incomingCallSeqRef`, `nextCallScheduleTimerRef` синхронизируют один активный звонок. Активный звонок и турбо-вызов не перезаписываются; старый таймер 28с/2.5с проверяет `callId`; пропущенный таймер идёт через `dismissIncomingCall` и пишет `rejectedBuyers`; fallback исключает отклонённых; турбо-списание происходит только после успешного `triggerBuyerCallForCar`.
- `claimCarFromSvh` проверяет домашний филиал и принудительно помещает авто в `homeBranchId/homeCityName` с `at_branch`, чистит дубликат и не добавляет авто дважды. `garageAuctionBox.isBotThinking` сбрасывается при инициализации; таймер ботов в ref; повторный старт/результат аукциона и повторный расчёт `resolveGarageOverflowChoice` заблокированы. Ветка `overflow_lock` остаётся недостижимой в текущем UI и намеренно не подключена.
- Файловый мост: `saveFileTransferRef` в HTML и `saveTransferInFlightRef` в `App.tsx` не дают запустить второй SAF-диалог; отмена/ошибка/успех освобождают lock и возвращают понятный статус; нативный `SaveTransferModule.isBusy` общий для экспорта и импорта. Формат `.baryga` и схема сохранений не менялись.

### Тестирование этапа 6 (факты)

- `buyCarFinal(skipConfirm)` сначала проверяет подтверждение (`settings.confirmPurchases && finalPrice >= 100000`), и только затем берёт `tryAcquireActionLock(400)`; быстрый клик в модалке подтверждения больше не проваливается из-за lock, а двойное подтверждение по-прежнему защищено.
- Headless Edge-прогон `scratch/stage6_browser_e2e_test.js` проверяет реальные клики онбординга/выбора локального хранения/пропуска обучения, сохранение и reload, а также два перехода суток через «След. день» + «Встретить рассвет» с сохранением после reload. Это браузерный тест, не Android.

### Компрессометр (мини-игра; только бюджетный класс)

- Входы: `runCompressionTest` (осмотр) и `runWorkbenchDefectInspection(carId, 'compression')` (гараж) → `openCompressionGame` → `CompressionGameModal` (полноэкранная модалка, iframe `srcdoc` из `<template id="compression-game-template">`). Общение с мини-игрой — только `postMessage` (`COMPRESSION_INIT`, `COMPRESSION_DRAFT`, `COMPRESSION_JUMPSTART_REQUEST`, `COMPRESSION_RESULT`).
- Цена: **1 000 ₽** на старте (осмотр/гараж/контрольный замер), списывается один раз; драфт хранится в `car.compressionDraft`, «Продолжить замер» бесплатно. «Прикурить» — **500 ₽** при АКБ ≤15% (+50% заряда; при нехватке кэша остаток уходит в `debt`).
- Мини-игра: стартер до ПИК-такта (4 такта; 5 при загустителе), заряд АКБ 100→, нагрев стартера; масло +5 мл доступно при сухой просадке <11,2 бар; достоверность = докручен ПИК + АКБ на старте ≥35% + без перегрева; иначе `reliable:false` и «перемерь».
- `getCompressionPlan(car)` строит faults из hidden: `ok`, `scoring` (→`cylinder_scoring`), `valve` (→`burnt_valve`, шипение/падение), `carbon` (→`carbon_deposit`), `rings` (новый hidden `pistonRings` → дефект `rings_wear`), `additive` (hidden `hasOilAdditiveTrick`, горячий ДВС, 5 тактов → `rings_wear` + загуститель). `evaluateCompressionResult(car, payload)` — авторитетный разбор сырых `readings` (не доверять `discountPercent` из iframe).
- Генерация: `pistonRings[4]` (≈8–12% на бюджетках с большим пробегом), `hasOilAdditiveTrick` (≈6% / 12% у «Опытного перекупа» и «Срочника»); при загустителе все цилиндры `additive`, `pistonRings` все true. Флаги после замера: `hasRingsWear`, `hasOilAdditiveTrick`; `compressionResult.findings[{key, cylinders, pct}]`, `coveredDefects`, `trick`, `basePct`.
- Торг: аргумент `compression` («Замер компрессии»): `burnt_valve` 14%/18% (1/2+ цил.), `cylinder_scoring` 10%/12%, `rings_wear` 9%/11% (+trick +3%/4% → 12–15%), `carbon_deposit` 5%/7%, `compression_unverified` 2%. Сумма `basePct` cap 25%; «Красноречие» +5% за ранг (в долях asking, как прочие аргументы), итог cap 25%; общий 30% asking, шаговый кап, пол. Дефекты из findings вычитаются из `engine`; при `verdict==='ok'` аргумент `engine` слабее ×0.75 и продавец парирует «сам же мерил». `compression` и его `defects` пишутся в `usedDefectArgs`.
- Ремонт/оценка: `rings_wear` и `cylinder_scoring` лечатся `repairCylinderScoring` («Капремонт ЦПГ», цех Тир 3, скидка механика через `getRepairSpecMultiplier`), `burnt_valve`/`carbon_deposit` — `repairValveDefects`; после ремонта `compressionChecked=false`, `compressionData/Result/Draft=null`. `getCarMarketEstimate` (full) учитывает hidden `pistonRings`/`hasRingsWear` как mech `rings` (`getDefectBaseRepairCost('rings')`); `getAiRepairEstimate` включает капремонт колец. Достижения: `compression_check` (+3 000 ₽, +40 XP), `additive_caught` (+25 000 ₽, +90 XP).

### Реестр bridge (HTML → RN), обработчик `App.tsx`, отправка `index.html`

| Тип | Payload | Ответ в HTML |
|---|---|---|
| `SHOW_REWARDED` | `placement`, `requestId` | `__onAdReward(id)` / `__onAdFailed(id, reason)` |
| `PRELOAD_REWARDED` | `placement` | — |
| `SAVE_FILE_EXPORT` | `text`, `filename` | `__onSaveFileExported(ok, message)` |
| `SAVE_FILE_IMPORT` | — | `__onSaveFileImported(base64, filename[, error])` |
| `EXIT_APP` | — | — |
| `OPEN_REVIEW` | — | открывает страницу игры в RuStore системным интентом (App.tsx → `Linking`); веб-ветка открывает вкладку сама |
| `OPEN_OAUTH` | `url` | В приложении открывает ссылку через `Linking.openURL`. Яндекс — внешний браузер + возврат `baryga://oauth/yandex#…`; Telegram — `https://t.me/Baryga_autoBot/app?startapp=<code>` (Mini App `tgapp.html`), без oauth/webhook. WebView не должен грузить OAuth-страницу. |
| `CLOUD_FETCH` | `requestId`, `url`, `method`, `headers`, `body` | Нативный прокси облачных запросов (App.tsx → `fetch`): ответ `__onCloudFetchResponse(id, ok, status, body)`; большие тела — `__onCloudFetchStart`/`__onCloudFetchChunk`/`__onCloudFetchEnd`; ошибка — `__onCloudFetchError(id, msg)`. Разрешены только 3 URL функций (`CLOUD_ALLOWED_URLS`). |
| `TRACK_EVENT` | `eventName`, `params` | Аналитика AppMetrica (только Android): `App.tsx` валидирует whitelist и вызывает `AppMetrica.reportEvent`. События: `game_loaded`, `tutorial_completed`, `day_started`, `day_completed`, `ad_requested`, `ad_rewarded`, `ad_failed`; `app_started` отправляется из `App.tsx` при инициализации. |

- Ветка ошибки импорта обязана звать `__onSaveFileImported` (НЕ `__onSaveFileExported`); пустой `base64` = сигнал «импорт не удался», третий аргумент — текст ошибки.
- Success-ветка импорта передаёт `(base64, filename)` как строки; base64 летит строкой, не объектом.
- Исторический баг (исправлен 2026-12-05): в `catch` ветки `SAVE_FILE_IMPORT` вызывался `__onSaveFileExported` вместо `__onSaveFileImported`. Чек при касании bridge: убедиться, что исправление долетело до всех производных.

### Навигация и слои (инварианты — соблюдать при любой правке)

Свайп и системный Back сначала закрывают верхний видимый слой (модалка / шторка / полноэкранная страница), а если слоёв нет — уходят на шаг назад по истории экранов. Кнопка «назад» в интерфейсе не обязательна для выхода.

- **Инвариант A (белый список закрывающих маркеров).** `closeTopLayer` выбирает кнопку закрытия ТОЛЬКО по: атрибут `data-back-close`; иконки из whitelist `fa-xmark`, `fa-times`, `fa-arrow-left`, `fa-chevron-left`, `fa-angle-left`, `fa-long-arrow-alt-left`; текст `closeWord` («Назад»/«Закрыть»/«✕») — только если кнопка в шапке слоя (`inHeader`) и совпадение точное (без подстрочных попаданий вроде «Отменить заказ»). Глобальный fallback «любая иконка в шапке/слое» запрещён — иначе свайп жмёт фильтр/шестерёнку вместо возврата. Пустой backdrop с `onClick` — последний резонный вариант.
- **Инвариант Б (отмена клика при свайпе на кнопке).** Свайп распознаётся, даже начавшись на кнопке, но при превышении порога движения ставится флаг `suppressClick`, и в capture-фазе `click` на этой кнопке делается `preventDefault()` + `stopPropagation()` один раз со сбросом флага. Обычный тап без движения работает как раньше. Исключения тегов (`input`, `select`, `textarea`, `canvas`, `overflow-x-auto`) сохраняются, чтобы не ломать ввод и горизонтальные списки. Цель: один эффект на жест, не «закрыть слой И купить авто».
- **Инвариант В (дно истории и онбординг).** `navigateBack` на пустой истории экранов = NO-OP (никаких обращений к `history[-1]` / undefined-слою); явный `exitApp` допустим только на главном экране, не на онбординге. Онбординговая модалка выбора имени/города (z-100) не имеет закрытия и остаётся сверху — свайп/Back на ней = NO-OP, это обязательный шаг. Слои без кнопки закрытия и без backdrop-обработчика просто пропускают назад (не угадывать).

## Тестирование: когда включать CDP, а когда нет

Headless Edge + CDP + V8-парсинг всех сборок + TS-транспиляция JSX оправданы **только** для: моста (bridge), навигации/слоёв/свайпа, сборок и пред-релизных прогонов. Для мелких правок (тексты, цены, CSS, баланс) CDP **не** включать — достаточно точечного патча и одного визуального глянца; иначе каждый тик будет стоить как половина дня бюджета.

## Реклама (YandexAds)

- Rewarded — только по кнопке игрока, никогда по таймеру и никогда на старте.
- Перед показом — предзагрузка через `PRELOAD_REWARDED`.
- Показ не чаще 1 раза в 2–3 минуты игровой сессии.
- В релизных сборках не оставлять тестовые ключи рекламы.
- Две среды показа: нативный мост (Android, блоки `R-M-20514138-1/-2`) и веб-ветка РСЯ для сайта/PWA (`WEB_AD_BLOCKS`, блоки `R-A-…`, формат Rewarded «Мобильная»; доступ к формату выдаёт поддержка РСЯ). Веб-ветка активна только когда заполнены реальные ID блоков; раннее закрытие ролика (`reward_not_earned`) не отключает рекламу на сессию.
- Веб-код: `isWebAdsConfigured(placement)` проверяет блок конкретного placement, `ensureWebAdsSdk()` возвращает промис и ждёт `context.js` до 12 секунд, `showWebRewardedAd` рендерит с `onRewarded`. Сейчас в `WEB_AD_BLOCKS` стоят заглушки `R-A-XXXXXX-1/2` — без реальных ID реклама на сайте не показывается.
- `ads.txt` лежит в корне GitHub Pages и в корне бакета `baryga-game`; сайты РСЯ: `romchik1021.github.io` (ID 20601157) и `baryga-game.website.yandexcloud.net` (ID 20601807). Rewarded для веба включается только поддержкой РСЯ, по умолчанию его нет в списке типов блоков.

## Git

- Коммит после каждой завершённой задачи: `feat:` / `fix:` / `chore:` / `docs:` + краткое описание (совпадает со строкой в CHANGELOG.md).
- Разводи независимые блоки изменений по отдельным коммитам (например, SFX-правки отдельно, навигация отдельно, AGENTS.md отдельно) — не сваливай в один.
- НЕ коммитить: `android/build/`, `node_modules/`, `*.keystore`, `keystore.properties`, `*.log`, артефакты APK/AAB.
- `main` = всегда релиз-готов: не оставлять сломанную сборку в main.
- Витрина `romchik1021.github.io` деплоится из отдельного репозитория `Romchik1021.github.io` (папка `site/` копируется туда вручную/скриптом). Push в `Project` витрину НЕ обновляет — проверяй `Last-Modified` на `https://romchik1021.github.io/play/`.
- `ads.txt` лежит в корне репозитория витрины `Romchik1021.github.io` и в корне бакета `baryga-game` (не в `site/play/`).

## Ассеты и размер APK

- Текущий вес: APK ~100 MB, AAB ~71 MB. Лимит: +5 MB на релиз без обоснования.
- Новые картинки авто: JPG/WebP до 200 KB, ширина до 1280px; фото не в PNG.
- Никаких base64-картинок внутри HTML — только файлы в `assets/`.
- Шрифты: только уже подключённые (Inter, JetBrainsMono, RussoOne).

## Контент и баланс

- Схема машины: `{name, class, basePrice, defects[], cities[]}`.
- Маржа перепродажа в обычной игре 10–35%; «джекпоты» >50% — вероятность ≤5%.
- Тексты: душевный сленг СНГ без мата (рейтинг 6+ по карточке RuStore; в текстах не заявлять 12+).
- Реальные модели авто допустимы, логотипы брендов в ассетах — нет.

## Предрелизный чек-лист (строго по порядку)

1. `versionCode` +1 и `versionName` в `android/app/build.gradle` (+ `app.json`).
2. Строка в `CHANGELOG.md` (по формату выше).
3. Синхронизация производных `index.html` через `node scratch/sync_assets.js` (см. раздел «Синхронизация производных»).
4. `.\gradlew.bat bundleRelease`.
5. `RUSTORE_UPDATE_NOTES_<versionCode>.md` — что изменилось.
6. Если менялся UI — обновить скриншоты в `assets/promo/`.
7. APK на телефон: рынок, гараж, торг, экспорт/импорт сейва, свайп/Back на iOS-слоях, «самолёт» (оффлайн), кнопка «Назад».

## AI-инструменты (DSH / Kimi Code)

- `AGENTS.md` читают и DeepSeek Harness, и Kimi Code CLI (корень и вложенные каталоги). Правила не зависят от инструмента — не добавляй сюда настройки конкретного CLI.
- Модель/усилие выбирает разработчик: рутина (цены, тексты, CSS, логика гаража, навигационные эвристики) — быстрая модель; Kotlin, краши, архитектура — сильная.
- Память между инструментами не переносится: состояние проекта живёт в `CHANGELOG.md`, `docs/HANDOVER.md` и git-истории.

## Гигиена сессий

- Одна задача = одна сессия. Сессия >40 шагов или >2 часов — фиксируй результат в `docs/HANDOVER.md`/CHANGELOG и открывай новую.
- Не тащить контекст посторонней задачи в текущую.
- Завершённые сессии архивировать, не удалять.

## Безопасность

- Пароли/ключи/токены — только в `keystore.properties` (gitignored), никогда в коде, AGENTS.md и коммитах.
- Код проекта уходит только в выбранный AI-инструмент (DeepSeek Harness / Kimi Code). Ключи, `keystore.properties` и `release.keystore` не отправлять в чат, во внешние сервисы и не коммитить.

## Чего НЕ делать

- **Не удаляй разрешения из `AndroidManifest.xml`**: уже вычищено всё лишнее, оставлены только `INTERNET` и `VIBRATE`. Добавление опасных разрешений (Storage, Camera) приведет к реджекту в RuStore.
- **Не трогай `release.keystore` и `keystore.properties`**: они настроены для подписи релиза.
- **Не подключай внешние CDN** в HTML: игра должна работать 100% оффлайн (все скрипты и шрифты лежат локально в `assets/vendor/` и `assets/fonts/`). Единственное исключение — SDK РСЯ `yandex.ru/ads/system/context.js` для веб-версии: грузится лениво, только в браузере (`!window.ReactNativeWebView`) и только при нажатии на рекламу; без сети срабатывает рублёвый фоллбэк.
- **Не запускай `gradlew clean` без причины**: это сбрасывает кэш и следующая сборка займет 5-10 минут вместо 30 секунд.
- **Не чини песочницу EPERM самостоятельно**: при блокировке записи синхронизируй производные вручную и зафиксируй в changelog.
- **Не включай CDP-тесты для мелких правок** (тексты/цены/CSS/баланс) — только мост, навигация, сборки.
- **Не нарушай инварианты навигации A/Б/В** при правке свайпа, `closeTopLayer` или `navigateBack`.

## Режимы работы

- **Минимальный** — правки текстов, цен, CSS в HTML.
- **Стандартный** — обычный кодинг: логика, bridge, навигация, Kotlin.
- **PTC** — сборки gradle, проверки и CDP-прогоны перед релизом.

Инструмент и модель под задачу выбирает разработчик; правила этого файла одинаковы для любого из них.

---
*Версия 7. Обновлено: 2026-12-09. Подготовлено для Романа Суркова.*
