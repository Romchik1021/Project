# HANDOVER — «Барыга: Автоимперия»

Дата снимка: **2026-12-19**. Ветка: `main`. Версия: **`versionCode 124`, `versionName 1.0.8`**. Свежий AAB — **00:54**, размер **51 583 877** байт, SHA-256 `AE0579F482599A7E791E035627B90B308898195CF14D3EA01F2F216E5A8A67A0`. Свежий APK — **00:54**, размер **107 112 812** байт, SHA-256 `C12DA24F7A4D3432702D6CC05BF6C9A3BD08BFFFFC794F980551C5F9C84C8C96`. В сборку включён AppMetrica SDK + QA-фикс ошибок рекламы; залить AAB в RuStore, APK — для локального теста.

## Что это за проект

- React Native (Expo bare) + HTML5-игра в `WebView` (`App.tsx`), Android `com.baryga.game`, релиз в RuStore (AAB).
- **Корневой `index.html` — источник правды** HTML-игры. Производные: `site/play/index.html`, `android/app/src/main/assets/index.html`, `src/assets/htmlContent.ts` (пересборка `node scratch/sync_assets.js`, зеркало сайта — вручную).
- Сейвы: `.baryga` (JSON → base64/gzip), ключ `baryga_ultimate_v18_save`; локально + опционально облако.
- Нативный слой: `YandexAds` (rewarded), `SaveTransfer` (SAF export/import).

## Состав релиза 1.0.8 (124)

- **Торг:** единые полы `getSellerBargainFloors`, последовательные аргументы, подсказки/placeholder от реального пола, блокировка ввода на время ответа, честные звёзды терпения.
- **Поездки:** событийные лоты 3% + кулдауны + VIP с 10 ур.; доступные направления с 1 ур.; единый спрос/горячие точки/вычерпанность в звонках и ротации; ночной аудит в пути; пауза таймера на событии; КАСКО 0.05%/500 ₽ (выплата 0.5%/7 500 ₽); блокировка чата/покупки в пути; самоход с `minLvl`/дистанцией и без брони; тост по реальной высоте.
- **Осмотр/ЭБУ:** `getCarEcuProfile`, реальные `obdModules`, SRS только при подушках, OBD-скан без ЭБУ заблокирован; эндоскоп хранит кадры/источник проверки; OG-подписи и вёрстка аргументов/стетоскопа исправлены.
- **Деньги:** единый `getSaleAccounting`, коридор +35% к вложениям для обычных лотов, актуальная наценка, `easterEgg` один раз; контрактный учёт; закрыт P0 «номер ГРЗ → перевес → распил» (`markup`, legacy/багажные через `getPlateScrapMarkup`), допы в оценке и 50% при распиле, скидка за снятые допы у всех покупателей; контракты 4% + общий cost-cap + платный лимит реролла; PROS-кодинг/легализация/оригинал — 1% стоимости; ELM sync; аукцион 140–180k/+45k; фриланс ×1.75; стоянка 0.08%/сутки; авторолик 5⚡; капсула/VIP — спец-лоты.
- **Проверки:** `release_smoke` 323/323, `verify_all_fixes` 160/160, `check_undeclared` — 0 ошибок; APK `versionCode=124`, `versionName=1.0.8`, встроенный `assets/index.html` совпадает с ассетом.
- **Аналитика:** AppMetrica (`@appmetrica/react-native-analytics` 4.2.0), инициализация в `App.tsx`, `app_started`; события из WebView через `TRACK_EVENT`: `game_loaded`, `tutorial_completed`, `day_started`, `day_completed`, `ad_requested`, `ad_rewarded`, `ad_failed`.
- **QA AppMetrica:** `node scratch/appmetrica_qa_check.js` — 65/65; отчёт `APPMETRICA_QA_REPORT.md`. На эмуляторе Pixel_5 подтверждены активация SDK и локальная запись `app_started`, `game_loaded`, `ad_requested`, `ad_failed`; кабинет AppMetrica не проверялся.

## Что осталось / ручная проверка

- **Устройство/WebView:** реальный торг, эндоскоп/стетоскоп, длинный рейс через полночь, мини-игра компрессометра.
- **RuStore:** AAB 1.0.8 (124) готов к загрузке; после загрузки проверить notes/маркировку рекламы/комментарий модератору.
- **Не критично:** продавцы на рынке всё ещё формируют asking без стоимости `mods.audio/wheels` (оценка покупателя их уже включает — ROI ограничен 1.35×cost); старые багажные номера без `markup` с суммой меньше `value` при распиле могут заплатить меньше прежнего (безопасная сторона).
- В git остаётся чужой dirty-файл `scratch/run_100_bots.js` — не трогать.

## Быстрые команды

```powershell
node scratch/sync_assets.js       # пересобрать производные из корня
node scratch/release_smoke.js     # 323 проверки
node scratch/appmetrica_qa_check.js # 65 QA-проверок AppMetrica
node scratch/verify_all_fixes.js  # 160 проверок
cd android; .\gradlew.bat bundleRelease assembleRelease
```

Витрины: `site/play/index.html` → `scratch/ghpages/play/index.html` (репозиторий витрины) + `yc storage s3 cp ... s3://baryga-game/play/index.html`.
