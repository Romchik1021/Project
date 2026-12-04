# AGENTS.md — правила для DeepSeek Harness (v4)

Этот файл читается автоматически. Следуй правилам без уточнений, чтобы экономить токены.

## О проекте

- **Название:** Барыга: Автоимперия (симулятор перекупа).
- **Пакет:** `com.baryga.game`
- **Архитектура:** React Native (обёртка) + HTML5 (игра загружается в `WebView`).
- **Нативные модули (Kotlin):**
  - `YandexAds` — показ rewarded-рекламы.
  - `SaveTransfer` — экспорт/импорт сохранений через Android SAF.
- **Данные:** Оффлайн, хранение через MMKV / localStorage.
- **Релиз:** Android App Bundle (.aab) для RuStore.

## Структура проекта

```text
F:\Project/
├── App.tsx                 # Точка входа RN, WebView, BackHandler, NativeWheelLoader
├── src/assets/htmlContent  # Исходник HTML-игры, инжектится в WebView
├── android/                # Нативный слой (Gradle, Kotlin)
│   ├── app/build.gradle    # Версии, signingConfigs, зависимости
│   ├── app/release.keystore# Релизный ключ
│   └── app/src/main/java/com/baryga/game/
│       ├── MainActivity.kt
│       ├── YandexAdsModule.kt
│       └── SaveTransferModule.kt
├── android/app/src/main/assets/ # Локальные ассеты HTML (vendor, fonts, index.html)
├── site/play               # Веб-демо игры
├── PRIVACY_POLICY.md       # Политика (152-ФЗ)
├── RUSTORE_RELEASE_CHECKLIST.md
├── CHANGELOG.md            # История изменений (формат ниже)
└── AGENTS.md               # ← ты здесь
```

## Стиль правок (ЭКОНОМИЯ ТОКЕНОВ)

**ГЛАВНОЕ ПРАВИЛО:** Делай точечные патчи. Не переписывай `App.tsx` или Kotlin-файлы целиком, если не просят.

- Если меняешь HTML-логику игры (цены, тексты торга, UI гаража) — правь HTML/JS файлы игры.
- Если меняешь нативный функционал (реклама, сохранения) — правь Kotlin-модули и `App.tsx` (bridge).
- Избегай лишних рефакторингов.
- После изменения кода сразу пиши короткий changelog.
- Отвечай по-русски, кратко: 2–3 предложения + код. Не предлагай рефакторинг, пока не попросят.

## Карта якорей bridge-обработчиков (читать отсюда, НЕ искать по всему HTML)

> Цель: при правке моста агент идёт к нужному месту по маркеру, а не сканирует огромный `index.html`. Маркеры — уникальные строки рядом с целевым кодом. При изменении структуры файла обнови карту тем же коммитом.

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

**Производные копии `index.html`** (правятся ТОЛЬКО синхронизацией с корневым, см. следующий раздел):
- `android/app/src/main/assets/index.html`
- `site/play/*` (веб-демо)
- `src/assets/htmlContent.ts` (строка `htmlContent`, инжектится в WebView)

## Синхронизация производных (ОБЯЗАТЕЛЬНО после любой правки корневого index.html)

Корневой `index.html` — источник правды. Любая его правка должна быть продублирована идентично во ВСЕ производные копии:

1. После патча корневого `index.html` запусти `node scratch/sync_assets.js`.
2. Если скрипт упал с `EPERM` (песочница блокирует запись) — **не чини песочницу сам**. Вместо этого:
   - синхронизируй каждую производную вручную точечным патчем до идентичного состояния;
   - зафиксируй строкой в `CHANGELOG.md`: `chore(assets): sync_assets.js blocked by sandbox EPERM, производные синхронизированы вручную (N файлов)`;
   - проверь diff функции между корневым и всеми производными (см. карту якорей выше).
3. Запрещено оставлять производные рассинхронизированными: веб-демо и рантайм WebView должны нести тот же код, что и корень.

## Шаблон CHANGELOG.md (один формат, не изобретать стиль)

Формат строки: `<тип>(<scope>): <описание>` , где тип ∈ {feat, fix, chore, docs, perf, refactor}. Примеры:

```markdown
## [Unreleased]
- fix(bridge): импорт сейва теперь маршрутизирует ошибку в __onSaveFileImported (App.tsx + index.html)
- chore(assets): sync_assets.js blocked by sandbox EPERM, производные синхронизированы вручную (4 файла)
- feat(garage): кнопка «Импорт сохранения» в меню гаража
- docs: AGENTS.md v4 (карта якорей bridge, шаблон changelog, правило синхронизации)
```

Правила: одна задача = одна строка; scope в скобках обязателен; описание повелительным/прошедшим временем согласованно; при релизе блок `[Unreleased]` переносится в заголовок версии.

## Версионирование (КРИТИЧНО для RuStore)

При любом изменении, требующем новой сборки `.aab` / `.apk`:

1. **`android/app/build.gradle`**:
   - `versionCode` = предыдущий + 1 (целое число, обязательно инкрементировать!).
   - `versionName` = "1.0.x" (строка).
2. **`app.json`** (если используется Expo):
   - `version` = "1.0.x"
   - `android.versionCode` = новое значение.

Для микро-патчей (правки catch-блока, текстов, CSS), которые НЕ идут в релизную сборку, `versionCode` не трогать.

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

> Снимок состояния кода на 2026-12-05. При изменении схемы сейва или bridge — ОБЯЗАН обновить соответствующий подраздел этого блока тем же коммитом.

### Схема сейва (.baryga, ключ `baryga_ultimate_v18_save`)

- Файл = карта localStorage-ключей; версии `SAVE_VERSION = 2`, `LOGISTICS_SCHEMA_VERSION = 1`.
- Миграция только вверх (`save.version < SAVE_VERSION`), понижения нет.
- Точка миграции: `ensureLogisticsSchema()` — deep-clone входа, идемпотентна, возвращает `{save, changed, warnings}`; пишет в localStorage только при `changed`.
- Перед первой логистической миграцией кладётся несгораемый слепок `baryga_ultimate_v18_pre_logistics_backup`.
- Реестр: `branches` (домашний `branch_home_<cityId>`, приоритет `homeCity → city → currentCity → «Москва»`, `capacity` из `garageCapacity/garageSlots`, единственный `isHome`), `deliveries[]`.
- У машин: `logisticsStatus ∈ {at_branch, legacy_remote, at_seller_lot}` + `branchId`, `legacyAmnestyEligible`; чистка `obdErrors/knownDefects/mechanicalDefect/deliveryId/lockedReason`.
- Легаси-правки на загрузке: «Подмосковье»→«Подольск» в машинах, `freelanceOrders`, `travelState`, `marketFilter`; пересчёт `currentValue` / `customSellingPrice` по маркапу.
- Импорт: base64 или gzip (`SAVE_CODE_GZIP_PREFIX`) → JSON → `ensureLogisticsSchema` → в localStorage пишутся только строковые значения → `setBranches`/`setDeliveries` → reload.
- `SAVE_KEY` и `settings.*` не переименовывать без миграции.
- Любое изменение схемы сейва — с миграцией; старые сейвы открываются без потерь.
- Сейвы никуда не отправляются в сеть (приватность, 152-ФЗ, оффлайн-режим).

### Реестр bridge (HTML → RN), обработчик `App.tsx`, отправка `index.html`

| Тип | Payload | Ответ в HTML |
|---|---|---|
| `SHOW_REWARDED` | `placement`, `requestId` | `__onAdReward(id)` / `__onAdFailed(id, reason)` |
| `PRELOAD_REWARDED` | `placement` | — |
| `SAVE_FILE_EXPORT` | `text`, `filename` | `__onSaveFileExported(ok, message)` |
| `SAVE_FILE_IMPORT` | — | `__onSaveFileImported(base64, filename[, error])` |
| `EXIT_APP` | — | — |

- Ветка ошибки импорта обязана звать `__onSaveFileImported` (НЕ `__onSaveFileExported`); пустой `base64` = сигнал «импорт не удался», третий аргумент — текст ошибки.
- Success-ветка импорта передаёт `(base64, filename)` как строки; base64 летит строкой, не объектом.
- Исторический баг (исправлен 2026-12-05): в `catch` ветки `SAVE_FILE_IMPORT` вызывался `__onSaveFileExported` вместо `__onSaveFileImported`. Чек при касании bridge: убедиться, что исправление долетело до всех производных.

## Реклама (YandexAds)

- Rewarded — только по кнопке игрока, никогда по таймеру и никогда на старте.
- Перед показом — предзагрузка через `PRELOAD_REWARDED`.
- Показ не чаще 1 раза в 2–3 минуты игровой сессии.
- В релизных сборках не оставлять тестовые ключи рекламы.

## Git

- Коммит после каждой завершённой задачи: `feat:` / `fix:` / `chore:` / `docs:` + краткое описание (совпадает со строкой в CHANGELOG.md).
- НЕ коммитить: `android/build/`, `node_modules/`, `*.keystore`, `keystore.properties`, `*.log`, артефакты APK/AAB.
- `main` = всегда релиз-готов: не оставлять сломанную сборку в main.

## Ассеты и размер APK

- Текущий вес: APK ~100 MB, AAB ~71 MB. Лимит: +5 MB на релиз без обоснования.
- Новые картинки авто: JPG/WebP до 200 KB, ширина до 1280px; фото не в PNG.
- Никаких base64-картинок внутри HTML — только файлы в `assets/`.
- Шрифты: только уже подключённые (Inter, JetBrainsMono, RussoOne).

## Контент и баланс

- Схема машины: `{name, class, basePrice, defects[], cities[]}`.
- Маржа перепродажа в обычной игре 10–35%; «джекпоты» >50% — вероятность ≤5%.
- Тексты: душевный сленг СНГ без мата (рейтинг 12+).
- Реальные модели авто допустимы, логотипы брендов в ассетах — нет.

## Предрелизный чек-лист (строго по порядку)

1. `versionCode` +1 и `versionName` в `android/app/build.gradle` (+ `app.json`).
2. Строка в `CHANGELOG.md` (по формату выше).
3. Синхронизация производных `index.html` (см. раздел «Синхронизация производных»).
4. `.\gradlew.bat bundleRelease`.
5. `RUSTORE_UPDATE_NOTES_<versionCode>.md` — что изменилось.
6. Если менялся UI — обновить скриншоты в `assets/promo/`.
7. APK на телефон: рынок, гараж, торг, экспорт/импорт сейва, «самолёт» (оффлайн), кнопка «Назад».

## Гигиена сессий

- Одна задача = одна сессия. Сессия >40 шагов или >2 часов — фиксируй результат и открывай новую.
- Не тащить контекст посторонней задачи в текущую.
- Завершённые сессии архивировать, не удалять.

## Безопасность

- Пароли/ключи/токены — только в `keystore.properties` (gitignored), никогда в коде, AGENTS.md и коммитах.
- Код проекта не отправлять в сторонние гейтвеи и API, кроме DeepSeek.

## Чего НЕ делать

- **Не удаляй разрешения из `AndroidManifest.xml`**: уже вычищено всё лишнее, оставлены только `INTERNET` и `VIBRATE`. Добавление опасных разрешений (Storage, Camera) приведет к реджекту в RuStore.
- **Не трогай `release.keystore` и `keystore.properties`**: они настроены для подписи релиза.
- **Не подключай внешние CDN** в HTML: игра должна работать 100% оффлайн (все скрипты и шрифты лежат локально в `assets/vendor/` и `assets/fonts/`).
- **Не запускай `gradlew clean` без причины**: это сбрасывает кэш и следующая сборка займет 5-10 минут вместо 30 секунд.
- **Не чини песочницу EPERM самостоятельно**: при блокировке записи синхронизируй производные вручную и зафиксируй в changelog.

## Режимы сессий (пресеты Harness)

- **Минимальный** — правки текстов, цен, CSS в HTML.
- **Стандартный** — обычный кодинг: логика, bridge, Kotlin.
- **PTC** — сборки gradle, аудиты сабагентами, длинные проверки.
- **Режим автора** — только плагины/расширения для самого Harness (редко).

## Когда переключаться на v4-pro

- Настройка новых нативных модулей (Kotlin) или сложных анимаций.
- Разбор крашей (stacktrace из консоли RuStore или Logcat).
- Оптимизация WebView (утечки памяти, очистка кэша при `EXIT_APP`).

Для рутины (правка цен авто, тексты торга, CSS в HTML-игре, логика гаража) используй **V4.1-Flash**; для микро-патчей снижай усилие рассуждений до Medium/Low, ηigh оставляй для Kotlin/архитектуры/крашей. Thinking-токены на High — заметная часть стоимости дня.

---
*Версия 4. Обновлено: 2026-12-05. Подготовлено для Романа Суркова.*