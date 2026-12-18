# QA-отчёт интеграции AppMetrica

**Проект:** «Барыга: Автоимперия»  
**Сборка:** 1.0.8, `versionCode 124`, `com.baryga.game`  
**Дата проверки:** 19.12.2026  
**Проверяемый код:** коммит `9cc01da` + исправление нормализации ошибок рекламы, внесённое по итогам этой проверки.

## Итог

Интеграция AppMetrica работоспособна. Автотесты: `appmetrica_qa_check` — **65/65**, `release_smoke` — **323/323**, `verify_all_fixes` — **160/160**, `check_undeclared` — 0 ошибок.

На эмуляторе Android (AVD `Pixel_5`, Android 14, API 34) APK установлен поверх предыдущей версии, приложение запущено. В логах ADB подтверждена активация AppMetrica с ключом `3055ad86-…-24a4`. В локальной БД AppMetrica на устройстве зафиксированы события `app_started`, `game_loaded`, `ad_requested`, `ad_failed` с ожидаемыми payload.

**Доставка событий в кабинет AppMetrica не подтверждена:** доступа к кабинету не было, серверное поступление не проверялось. Утверждать, что события дошли до сервера, нельзя.

---

## 1. Проверка требований к интеграции

| № | Проверка | Результат | Доказательство / замечание |
|---|---|---|---|
| 1 | Корректность инициализации через `activate` | **PASS** | В `App.tsx` один вызов `AppMetrica.activate({...})` с `apiKey: '3055ad86-fb3f-4ca7-b401-41f0f90024a4'`, `sessionTimeout: 120`, `appVersion: '1.0.8'`, `appBuildNumber: 124`. Используется актуальный API установленной версии 4.2.0 (`activate`; `activateWithConfig` в ней отсутствует). После активации отправляется `app_started`. На эмуляторе logcat: `AppMetrica … Version 8.5.1`, `Upgrade AppMetrica anonymous mode to normal with APIKey 3055ad86-…-24a4`. |
| 2 | Отсутствие повторной инициализации | **PASS** | В `App.tsx` ровно один вызов `AppMetrica.activate(`; вызов находится в `useEffect(..., [])`. В JS-обёртке библиотеки есть собственный guard `if (!activated)`. Expo entry (`expo/AppEntry.js` / `registerRootComponent`) не оборачивает `App` в `StrictMode`. На одном запуске процесса в БД одна запись `app_started` и одна `game_loaded`. Две пары `app_started`/`game_loaded` в накопленной БД относятся к двум разным запускам приложения (в пределах одного 120-секундного окна сессии AppMetrica), а не к дублю внутри одного запуска. |
| 3 | Правильность API key | **PASS** | В коде ровно один `apiKey` и он совпадает с выданным: `3055ad86-fb3f-4ca7-b401-41f0f90024a4` (UUID-формат). Лог AppMetrica на эмуляторе маскирует середину ключа и показывает окончание `…24a4`. |
| 4 | Обработчик `TRACK_EVENT` в `App.tsx` | **PASS** | Ветка `if (data?.type === 'TRACK_EVENT')` читает `eventName` и `params`, проверяет имя через `ANALYTICS_EVENTS.has(...)`, вызывает `AppMetrica.reportEvent(eventName, sanitizeAnalyticsParams(data?.params))` внутри `try/catch` и делает `return`. События `ad_requested`/`ad_failed` реально получены из WebView на устройстве через этот мост (payload в локальной БД, см. раздел 2). Неизвестные события отбрасываются. |
| 5 | Работа `trackAnalyticsEvent()` в `index.html` | **PASS** | Функция находит `window.ReactNativeWebView.postMessage`, валидирует имя события, очищает параметры и шлёт JSON `{ type: 'TRACK_EVENT', eventName, params }`. В Node-VM проверены: обычная отправка, browser-режим без `ReactNativeWebView` (не бросает и ничего не шлёт), недоступный/не-функциональный `postMessage` (ошибка проглатывается). Вызовы в игре: `game_loaded` ×1, `tutorial_completed` ×1, `day_started` ×1, `day_completed` ×1, `ad_requested` ×1 (общий `requestRewardedAd`), `ad_rewarded` ×2 (energy/turbo), `ad_failed` ×2 (energy/turbo). |
| 6 | Whitelist событий | **PASS** | Ровно 7 разрешённых WebView-событий: `game_loaded`, `tutorial_completed`, `day_started`, `day_completed`, `ad_requested`, `ad_rewarded`, `ad_failed`. Все имена, отправляемые из `index.html`, входят в whitelist. `app_started` из WebView не отправляется и whitelist не пропускается (он нативный). Неизвестные имена и `UPPER_bad` отклоняются. |
| 7 | Очистка параметров | **PASS** | На обеих сторонах: только строки/конечные числа/boolean; строки обрезаются до 120 символов; ключи — до 32 символов; максимум 12 параметров; объекты, массивы, `null`, `undefined`, `NaN`, `Infinity` отбрасываются. В `index.html` boolean приводятся к `1/0`, в нативном sanitizer boolean сохраняется как boolean. `income`, `expenses`, `profit`, `day`, `level`, `cars_sold`, `cars_bought`, `skipped`, `reward: 50` — числа; проверено тестом JSON и разбором локального payload. |
| 8 | Отсутствие ошибок при отправке из браузера | **PASS** | В Node-VM с окружением без `ReactNativeWebView` `trackAnalyticsEvent()` не бросает исключений и ничего не отправляет; ошибка `postMessage` также подавляется. На веб-витрине код является no-op. Реальный браузерный прогон в рамках этой проверки не выполнялся. |
| 9 | Отсутствие ошибок при недоступности AppMetrica | **PASS с оговоркой** | `activate` и `app_started` в `App.tsx` обёрнуты в `try/catch`; `reportEvent` в `TRACK_EVENT` — в отдельном `try/catch`; `trackAnalyticsEvent` ловит исключения моста. Сбой сети/SDK не роняет игру. **Остаточный риск:** `@appmetrica/react-native-analytics` при импорте вызывает `TurboModuleRegistry.getEnforcing('AppMetrica')`; если запустить этот JS в бинарнике без нативного модуля AppMetrica, будет исключение на этапе импорта. В проверяемой сборке 124 модуль включён в APK/AAB (подтверждено build + проверкой содержимого AAB). |
| 10 | Отсутствие дублирования событий | **PASS** | Статически: по одному вызову `game_loaded`, `tutorial_completed`, `day_started`, `day_completed`; `ad_requested` — один общий вызов; `ad_rewarded`/`ad_failed` — только в своих ветках. На устройстве в одном запуске: одна запись `app_started`, одна `game_loaded`, одна `ad_requested`, одна `ad_failed`. `nextDay()` вызывается один раз. Дополнительный `appmetrica_system_event_42` в БД генерирует сам рекламный SDK Яндекса, к нашим событиям он не относится. |

---

## 2. Проверка игровых сценариев

| Сценарий | Как проверено | Результат |
|---|---|---|
| Запуск приложения | **Устройство/ADB + код** | **PASS.** Logcat: `AppMetrica [..] Initializing`, `Upgrade … normal with APIKey 3055ad86-…-24a4`. В локальной БД строка `app_started`. |
| Загрузка игры | **Устройство/ADB + код** | **PASS.** В локальной БД строка `game_loaded`; `game_loaded` отправляется один раз из `useEffect([])`. |
| Завершение обучения с пропуском | **Код + статический/VM-аудит** | **PASS по коду; на устройстве не прогонялось.** `handleCompleteTutorial(skipped)` вызывает `trackAnalyticsEvent('tutorial_completed', { skipped: skipped ? 1 : 0 })`; кнопка «Пропустить» передаёт `true`. |
| Завершение обучения без пропуска | **Код + статический/VM-аудит** | **PASS по коду; на устройстве не прогонялось.** Тот же обработчик, `skipped = 0`. Дублирования нет: событие пишется один раз в общем обработчике. |
| Начало игрового дня | **Код + статический/VM-аудит** | **PASS по коду; на устройстве не прогонялось.** В конце `nextDay()`: `trackAnalyticsEvent('day_started', { day: nextD, level: Number(player.level) || 1 })`; `nextDay()` вызывается один раз из `handleNightTransition`. |
| Завершение игрового дня | **Код + статический/VM-аудит** | **PASS по коду; на устройстве не прогонялось.** В `handleNightTransition` перед показом чека: `day_completed` с `day/income/expenses/profit/cars_sold/cars_bought`; значения — числа (`Math.round`, `Number`). |
| Запрос рекламы | **Устройство/ADB + код** | **PASS.** После нажатия «Смотреть рекламу (+50⚡)» в логе `show requested energy`; в локальной БД: `ad_requested` с payload `{"placement":"energy"}`. |
| Успешный показ рекламы и получение награды | **Код/логика + частично устройство** | **PASS по коду; полный runtime-цикл не завершён.** На эмуляторе реклама реально загрузилась и показалась (`loaded energy`, `shown energy`), но из-за последовательности рекламных экранов и принудительной остановки процесса в ходе теста событие `ad_rewarded` в локальной БД не зафиксировано. Код: `ad_rewarded` стоит строго после `await requestRewardedAd(...)`; нативный модуль делает `promise.resolve(true)` только после `onRewarded` + `onAdDismissed`; веб-ветка — только при `onRewarded(true)`. |
| Ошибка загрузки рекламы | **Устройство/ADB + код** | **PASS.** На финальной сборке после блокировки трафика приложения: лог `Ad request failed with network error… load failed energy`; в локальной БД `ad_requested` → `ad_failed` с payload `{"reason":"E_LOAD","placement":"energy"}`. |
| Ошибка показа рекламы | **Код + статический/VM-аудит** | **PASS по коду; на устройстве не воспроизводилось.** Нативный reject `E_SHOW`/`E_BUSY`/`E_ACTIVITY` приводится к короткому коду и уходит в `ad_failed` через общий `catch`. |
| Закрытие рекламы без получения награды | **Код + статический/VM-аудит; проблема найдена и исправлена** | **Исправлено.** До исправления нативный `E_DISMISSED` не сопоставлялся с `reward_not_earned`, попадал в общую ветку ошибки (`adsUnavailable=true`) и давал длинный обрезанный `reason`. Теперь `E_DISMISSED`/`dismissed without reward` нормализуется в `reward_not_earned`: награда не начисляется, `ad_failed` получает `{placement, reason:'reward_not_earned'}`, реклама не отключается на сессию. На устройстве сам early-close не удалось корректно воспроизвести из-за поведения рекламного экрана; проверено статически и unit-симуляцией. |

### Особо об `ad_rewarded`

- В `index.html` для energy: `await requestRewardedAd('energy')` → затем `trackAnalyticsEvent('ad_rewarded', { placement: 'energy', reward: 50 })`.
- Для turbo: `await requestRewardedAd('turbo')` → затем `trackAnalyticsEvent('ad_rewarded', { placement: 'turbo', reward: 'buyer_call' })`.
- Нативный `YandexAdsModule.kt`: `onRewarded` только выставляет `rewarded = true`; `promise.resolve(true)` находится только в `onAdDismissed`, если `rewarded` истинно, либо в 400-мс окне ожидания после закрытия при позднем `onRewarded`. При раннем закрытии промис отклоняется.
- `App.tsx` инжектит `__onAdReward` только после успешного `await YandexAds.showRewarded(placement)`.
- Web: `onRewarded(isRewarded)` → `resolve(true)` только для `isRewarded === true`; иначе reject `reward_not_earned`.
- **Вывод:** по коду и по нативному мосту `ad_rewarded` невозможен до фактического подтверждения награды рекламным SDK; на устройстве успешный сценарий с начислением +50⚡ нужно дополнительно подтвердить вручную.

---

## 3. Какие события реально отправлены

На эмуляторе Android в локальной БД AppMetrica (`component_main.db`) зафиксированы следующие события, переданные из приложения в нативный SDK:

1. `app_started` (в одном запуске — одна запись);
2. `game_loaded` (в одном запуске — одна запись);
3. `ad_requested` — payload: `{"placement":"energy"}`;
4. `ad_failed` — payload: `{"reason":"E_LOAD","placement":"energy"}` (после исправления; до исправления в аналогичном сценарии `reason` был длинным `AdRequestError (code: 3, … )` и обрезался до 120 символов).

Вскоре после появления сети локальная таблица событий основного компонента опустела — клиент выгрузил очередь. Это подтверждает, что SDK сформировал и отправил пакет, но **не является подтверждением приёма сервером AppMetrica**.

**Не зафиксированы на устройстве в рамках этой проверки (только статически/VM):** `tutorial_completed`, `day_started`, `day_completed`, `ad_rewarded`.

---

## 4. Какие события получены в AppMetrica

**Не проверено.** Доступ к кабинету AppMetrica у меня отсутствовал; дашборд/отчёт не открывался. Факт получения событий сервером не подтверждён. Для подтверждения нужно открыть кабинет AppMetrica → нужный API key → «События» и проверить наличие событий за тестовый период, а также их параметры (`placement`, `reason`, `income`, `expenses`, `profit`, `day` и т. д.).

---

## 5. Обнаруженные проблемы

1. **Нативное раннее закрытие рекламы (`E_DISMISSED`) классифицировалось как сбой загрузки/показа.** Следствия: `adsUnavailable=true` до конца сессии, лишний отказ от рекламы, `ad_failed` с длинным reason. **Исправлено** в `App.tsx`.
2. **Длинные сообщения ошибок рекламы обрезались до 120 символов** в `ad_failed.reason` (в БД было видно `AdRequestError (code: 3, … R-M-20514`). **Исправлено:** мост теперь передаёт короткий код (`E_LOAD`, `E_SHOW`, `E_BUSY`, `E_ACTIVITY`, `reward_not_earned`); общий лимит 120 символов оставлен как защита.
3. **Потенциальный риск при отсутствии нативного модуля AppMetrica:** библиотека делает `TurboModuleRegistry.getEnforcing('AppMetrica')` на этапе импорта, поэтому в бинарнике без модуля было бы исключение до `try/catch`. В текущей сборке 124 модуль присутствует; код не менялся, риск отмечен как остаточный.
4. **В `PRIVACY_POLICY.md` нет упоминания AppMetrica** (есть только Yandex Mobile Ads). Интеграция аналитического SDK может потребовать обновления политики конфиденциальности/раскрытия в RuStore. Не изменял, так как это юридический текст и вне рамок QA-кода.
5. **Полный успешный rewarded-цикл и early-close не воспроизведены на эмуляторе до конца** (реклама показывалась, но управление закрытием/последовательность рекламных экранов не позволили корректно завершить оба сценария в рамках проверки). Требуется ручной прогон на реальном устройстве.

---

## 6. Что исправлено

- В `App.tsx` в `catch` обработчика `SHOW_REWARDED`:
  - `E_DISMISSED` и сообщение `Ad dismissed without reward` нормализуются в `reward_not_earned`;
  - для остальных ошибок в HTML передаётся короткий код (`E_LOAD`, `E_SHOW`, `E_BUSY`, `E_ACTIVITY`) вместо длинного текста.
- Пересобраны APK/AAB 1.0.8 (124):
  - AAB: **51 583 877 байт**, SHA-256 `AE0579F482599A7E791E035627B90B308898195CF14D3EA01F2F216E5A8A67A0`;
  - APK: **107 112 812 байт**, SHA-256 `C12DA24F7A4D3432702D6CC05BF6C9A3BD08BFFFFC794F980551C5F9C84C8C96`; `versionCode=124`, `versionName=1.0.8` (проверено `aapt2`).
- Добавлен воспроизводимый QA-скрипт `scratch/appmetrica_qa_check.js` — **65/65** проверок (инициализация, API key, whitelist, sanitizer, сценарии, порядок `ad_rewarded`, Kotlin-gating, синхронизация ассетов).
- Обновлены `CHANGELOG.md`, `docs/HANDOVER.md`.

---

## 7. Что осталось проверить вручную

- [ ] **Кабинет AppMetrica:** получить отчёт по событиям за тестовый период и убедиться, что события дошли до сервера; проверить параметры `income/expenses/profit/day` и `ad_failed.reason`.
- [ ] На реальном устройстве/чистой установке пройти:
  - [ ] запуск → `app_started`, `game_loaded`;
  - [ ] обучение с пропуском → `tutorial_completed {skipped:1}`;
  - [ ] обучение без пропуска → `tutorial_completed {skipped:0}`;
  - [ ] новый день → `day_started`; конец дня → `day_completed` с числовыми параметрами;
  - [ ] успешный ролик → `ad_requested` → `ad_rewarded` ровно один раз и только после начисления награды;
  - [ ] раннее закрытие → `ad_failed {reason:'reward_not_earned'}`, реклама остаётся доступной, награды нет;
  - [ ] ошибка загрузки/показа → `ad_failed` с коротким `reason`;
  - [ ] запрос турбо-рекламы → `ad_requested`/`ad_rewarded`/`ad_failed` с `placement:'turbo'`.
- [ ] Проверить отсутствие дублей при повторном открытии/возврате в приложение (сессия 120 секунд) и при rapid relaunch.
- [ ] Проверить отправку в реальном браузере (сайт/PWA): `trackAnalyticsEvent` не должен бросать ошибок и не должен отправлять `TRACK_EVENT`.
- [ ] Решить вопрос обновления `PRIVACY_POLICY.md`/раскрытия AppMetrica для RuStore.
- [ ] При необходимости обновить нативный модуль/сборку, если AppMetrica должна быть доступна без нативного модуля (сейчас `getEnforcing` падает при его отсутствии).

---

## 8. Артефакты проверки

- APK: `artifacts/baryga-1.0.8-124.apk` (107 112 812 Б, SHA-256 `C12DA24F7A4D3432702D6CC05BF6C9A3BD08BFFFFC794F980551C5F9C84C8C96`).
- AAB: `artifacts/baryga-1.0.8-124.aab` (51 583 877 Б, SHA-256 `AE0579F482599A7E791E035627B90B308898195CF14D3EA01F2F216E5A8A67A0`).
- QA-скрипт: `scratch/appmetrica_qa_check.js` — 65/65.
- Логи ADB (эмулятор `Pixel_5`, Android 14):
  - `AppMetrica … Initializing … Version 8.5.1` / `Upgrade AppMetrica anonymous mode to normal with APIKey 3055ad86-…-24a4`;
  - `YandexAds … loaded energy` / `shown energy` (успешная загрузка и показ рекламы);
  - `YandexAds … load failed energy: AdRequestError (code: 3 …)` (ошибка загрузки при заблокированной сети).
- Локальная БД AppMetrica (снимок `component_main.db`): события `app_started`, `game_loaded`, `ad_requested` (`{"placement":"energy"}`), `ad_failed` (`{"reason":"E_LOAD","placement":"energy"}`).
- После завершения теста эмулятор остановлен, правило iptables, блокировавшее трафик приложения, удалено.
