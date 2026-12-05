# HANDOVER — передача проекта «Барыга: Автоимперия»

Дата снимка: 2026-12-06. Ветка: `main`. Версия: `versionCode 119`, `versionName 1.0.7` (сборка не поднималась — правки не релизные).

## Что это за проект

- React Native (Expo bare) + HTML5-игра в `WebView` (`App.tsx`), Android `com.baryga.game`, релиз в RuStore (AAB).
- **Корневой `index.html` — источник правды** HTML-игры. Производные: `site/play/index.html` (веб-витрина), `android/app/src/main/assets/index.html` и `src/assets/htmlContent.ts` (генерируются `scratch/sync_assets.js`).
- Сейвы: `.baryga` (JSON → base64/gzip), ключ `baryga_ultimate_v18_save`, только локально, миграции только вверх.
- Нативный слой: `YandexAds` (rewarded), `SaveTransfer` (SAF export/import).

## Команды

```powershell
node scratch/sync_assets.js                                  # пересборка производных (esbuild + V8-check)
cd android; .\gradlew.bat assembleRelease                    # APK для теста
cd android; .\gradlew.bat bundleRelease                      # AAB для RuStore
```

Сайт: статика из `site/` деплоится в отдельный репозиторий `Romchik1021.github.io` (скопировать содержимое `site/` в корень того репо, commit+push). Push в `Project` витрину не обновляет — проверять `Last-Modified` на https://romchik1021.github.io/play/. По состоянию на 2026-12-06 витрина отстаёт (деплой от 2026-12-03), т.е. iOS/навигационные фиксы ещё не опубликованы.

## Что сделано (последние задачи)

- `fix(bridge)`: ошибка `SAVE_FILE_IMPORT` маршрутизируется в `__onSaveFileImported('', 'baryga-save.baryga', msg)`; HTML показывает ошибку и не применяет импорт.
- `fix(ios)`: полноэкранные слои (гараж, «Доп. доход», шторка) уважают `env(safe-area-inset-*)`; верстак гаража закрывается свайпом/назад.
- `fix(nav)`: инварианты A/Б/В — `closeTopLayer` закрывает только по `data-back-close`, точному «Назад»/«Закрыть»/«✕» в шапке и whitelist иконок; `suppressClickUntil` гасит клик после свайпа; онбординг и дно истории — NO-OP.
- Интерфейсные SFX (Kenney CC0) вшиты base64, загружены в `index.html` и производные.

## Открытые задачи

1. **App.tsx, аппаратный Back**: `onBackPress` вызывает `window.navigateBack()` только при `navHistory.length > 1` или `activeApp !== 'home'`. На главной экране открытая шторка/модалка по Back не закрывается. Нужно: всегда звать `navigateBack()` (он вернёт `false`, если ничего не сделал), при `false` — открывать exit-модалку (`window.__openExitModal`).
2. **Реклама**: нет лимита «rewarded не чаще 1 раза в 2–3 минуты» ни в HTML, ни в `YandexAdsModule.kt`; проверить боевой `adUnitId` и переpreload после показа.
3. **Релиз**: поднять `versionCode` 119→120, `versionName` 1.0.8; синхронизировать `app.json` (`versionCode: 115` ≠ gradle 119); подготовить `RUSTORE_UPDATE_NOTES_120.md` (notes 116–119 в репо отсутствуют).
4. **Витрина/скриншоты**: `assets/promo/` пуст; при изменении UI обновить скриншоты RuStore.
5. **Проверка на устройстве**: экспорт/импорт SAF (включая отмену и gzip), оффлайн, Back на онбординге/главной/гараже, свайп на слоях, звук после первого тапа.

## Тесты, которые уже прогонялись

- Headless Edge + CDP: онбординг → `navigateBack()` = `false`; клик сразу после свайпа гасится, через 900 мс проходит; X в шапке закрывает; X вне шапки и «Отмена» в шапке не кликаются; `data-back-close` кликается; пустая история — NO-OP.
- V8-парсинг android-ассета и `htmlContent.ts`, TS-транспиляция JSX `site/play` — без ошибок; идентичность `closeTopLayer`/`navigateBack` во всех 4 копиях после нормализации.

## Правила, которые нельзя ломать

- Не трогать `release.keystore`, `keystore.properties`, разрешения `AndroidManifest.xml` (только `INTERNET`, `VIBRATE`), не подключать CDN — игра оффлайн.
- Любая правка корневого `index.html` → `sync_assets.js` → проверка идентичности копий.
- Схема сейва меняется только с миграцией; `SAVE_KEY`/`settings.*` не переименовывать.
- `versionCode` не трогать для нерелизных патчей.

## Переход на другой AI-инструмент

- `AGENTS.md` читают и DeepSeek Harness, и Kimi Code CLI (корень и вложенные каталоги) — правила не зависят от инструмента.
- Kimi Code: установка `irm https://code.kimi.com/kimi-code/install.ps1 | iex`, нужен Git for Windows; запуск `kimi` из `F:\Project`.
- Контекст этой сессии не переносится — этот файл + `AGENTS.md` + `CHANGELOG.md` заменяют историю.
