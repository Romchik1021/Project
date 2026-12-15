# HANDOVER — передача проекта «Барыга: Автоимперия»

Дата снимка: **2026-12-15**. Ветка: `main`. Версия: **`versionCode 136`, `versionName 1.0.8`**. Свежий AAB — **23:30**: все оставшиеся P2/P3 (КАСКО 0.05%/мин. 500 ₽, блок чата/покупки в пути и рынок назначения, `__marketCtx` без ночного лага, уровни/дистанция самохода, аренда с minLvl, «Ласточка» 140 км/ч, контрактный учёт, тост по высоте); размер **51 530 729** байт, SHA-256 `D222562BB8B3C67DD0BC5BEA105F8372923A9105346A8676FC573CA9E52B7B14`. Свежий APK — **23:30**; размер **106 937 140** байт, SHA-256 `BFB66A57A9A3F824D61D319124CEBE468F8AF05A6E5A0D63BF3653A1BB662310`. Залить AAB в RuStore; APK — для локального теста.

## Что это за проект

- React Native (Expo bare) + HTML5-игра в `WebView` (`App.tsx`), Android `com.baryga.game`, релиз в RuStore (AAB).
- **Корневой `index.html` — источник правды** HTML-игры. Производные: `site/play/index.html`, `android/app/src/main/assets/index.html`, `src/assets/htmlContent.ts` (собираются `scratch/sync_assets.js`, зеркало сайта — вручную).
- Сейвы: `.baryga` (JSON → base64/gzip), ключ `baryga_ultimate_v18_save`; локально + опционально облако.
- Нативный слой: `YandexAds` (rewarded), `SaveTransfer` (SAF export/import).

## Облачные сохранения

- Yandex Cloud Functions: `baryga-save` (`d4etoecmad2llsgscqa8`), `baryga-load` (`d4e94jevqkpkgl71bdib`), `baryga-auth` (`d4e3sqf0sjr549kp296r`), `baryga-bot` (`d4e3js6vdh9j4fojc112`); бакет `baryga-game`, SA `aje9k7t2hpaed5v1aua1`.
- Ключи: `saves/<userKey>.json` (+ предыдущая копия `saves/<userKey>.prev.json`); коды входа `saves/auth/codes/<8 digits>.json` (TTL 5 минут), rate-limit `saves/auth/rl/`. Лимит сейва `MAX_SAVE_BYTES = 3670016`.
- Провайдеры: `telegram` (Login Widget), `telegram_bot` (Mini App/HMAC, 30 дней), `yandex` (`login.yandex.ru/info`). Клиентские ошибки: `auth`, `storage`, `internal`, `too_large`, `network`.
- Загрузка при наличии обоих сейвов показывает `cloudConflict`: «облако / локальное / отмена».
- **Telegram:** кнопка создаёт 8-значный код, открывает `https://t.me/Baryga_autoBot/app?startapp=<code>`; страница `site/play/tgapp.html` подтверждает `initData` через `baryga-auth.confirm`. В `baryga-auth` лимиты по IP (start 5/мин, confirm 20/мин, status 60/мин), confirm одноразовый/идемпотентный для того же Telegram-id, status удаляет код после выдачи. Webhook бота не работает (Telegram → Yandex Cloud timeout), поэтому `/start`-сценарий не основной; код входа виден в настройках.
- **Яндекс:** `site/play/oauth-bridge.html`; на мобильном сайте — в той же вкладке, в приложении — внешний браузер + `baryga://oauth/yandex`.
- Внешняя настройка Telegram: в @BotFather для @Baryga_autoBot должен быть указан Mini App URL `https://romchik1021.github.io/play/tgapp.html` (short name `app`).

## Торг

- `buildBargainArgumentGroups(car)` — сводные аргументы: `cut` (распил/врезка), `legal` (документы), `engine` (мотор/КПП), `obd` (диагностика), `body` (кузов: окрас/шпатлёвка/притёртости/коррозия), `minor` (салон/обвес/ходовая). Распил не смешивается с кузовом.
- Полы — `getSellerBargainFloors(car)` (`softFloor`, `absoluteFloor`, `flexibleFloor`); `sendChatMessage` отказывает только на `absoluteFloor`, ветки ограничивают шаг до 0.85–0.92 soft; ref-лок 1000 мс и блокировка ввода при `isSellerTyping`.
- `getBargainArgumentHints(car, player)` — от `askingPrice`, потолок 30%, запас до `flexibleFloor`, учёт `agreedPrice` и `seller.stubbornness`, округление до 500 ₽; навык `perks.bargain` 0–2 даёт вилку, 3+ — точное значение; на дне — подсказка «Торг исчерпан».
- Продавец понимает ключи групп: `cut` — тяжёлая скидка, `body` — по числу деталей/пруфу, `obd` — по числу ошибок, `minor` — щадящая, `legal`/`engine` — отдельные ветки. Группа списывает одно терпение и помечает все входящие дефекты использованными.

## Реклама

- Android: нативные блоки `R-M-20514138-1/-2`, `AD_COOLDOWN_MS = 2.5 мин`.
- Веб/PWA: `WEB_AD_BLOCKS` (Rewarded `R-A-…`), `isWebAdsConfigured(placement)`, `ensureWebAdsSdk()` ждёт SDK до 12 секунд, `showWebRewardedAd` с `onRewarded`. Сейчас в `WEB_AD_BLOCKS` заглушки `R-A-XXXXXX-1/2` — на сайте рекламы нет, работает рублёвый фоллбэк.
- `ads.txt` лежит в корне GitHub Pages и в корне бакета `baryga-game`; сайты РСЯ: `romchik1021.github.io` (ID 20601157), `baryga-game.website.yandexcloud.net` (ID 20601807). Формат Rewarded для веба включается только поддержкой РСЯ; после включения нужны два блока на сайт (Mobile) и их ID.

## Что сделано (последние задачи)

- `fix` P0: повторный замер без XP, сон только при энергии ≤10, гаражный аукцион 1 бокс/день и джекпот 5%, одно дорожное событие на маршрут/день, PROS 10 ⚡ и кап +20%.
- `fix` P1: пол торга 70% asking (скидка ≤30%), «мягкое дно» не блокирует аргументы, защита от двойного тапа и возврат аргумента при отказе, терпение/«Психолог»/«Свежий вид», группа «Распил/врезка», «Механик» −20%, 76 SP к 50, кап XP за сделку, достижения, оборудование Launch 60k/PROS 300k.
- `fix` P2: `garageSlots`/`garageCapacity`, лимит филиалов по уровню, ночной долг вместо обнуления кэша, двойной учёт номера, горячие точки, обучение торгу, XP-бар 50, `CITIES_DB.minLvl`.
- `fix` P2: новый сплэш (размытый арт + крупный брендинг, без мелких иконок и фейковых процентов), подсказка в поле торга, «Бюджет ремонта» в сервисном посте.
- `fix` P0–P2: торг (планка продавца и шаги скидок), единая база цены, новый сплэш, бюджет ремонта, вычитка текстов.
- `feat` ИИ-Совет и анализ ИИ на рынке: реальный порог входа от полов продавца, чистая прибыль с учётом ремонта и дисконта тира, риски по данным осмотра, тактика по архетипу; совет стоит 1 ⚡.
- `fix` Эндоскоп: ракурс «Поршень» находит задир юбки и нагар/закоксовку; «Зафиксировать результаты» больше не путает клапанные фото с задирами ЦПГ.
- `feat` Компрессометр: 800 ₽, 4 замера компрессии на осмотре и в гараже для бюджетного класса — задиры гильз, дефекты клапанов, сильная закоксовка поршней; текст «чугунные моторы не подвержены задирам» убран.
- `fix` Сплэш: постер переведён на JPEG `assets/splash.jpg` (763 КБ вместо PNG 2,29 МБ), ссылки в `index.html`/`App.tsx`/`app.json` обновлены; удалены неиспользуемые нативные дровейблы `res/drawable/splashscreen*.png` (минус ~1,5 МБ к APK/AAB).
- `chore(release)`: versionCode 123, CHANGELOG, RUSTORE_UPDATE_NOTES_123, HANDOVER.

## Открытые задачи

1. **Залить AAB 1.0.8 (136) в RuStore** — `android/app/build/outputs/bundle/release/app-release.aab` от 23:30, SHA-256 `D222562B…`; создать/заполнить версию 136 (старые не трогать), notes — `RUSTORE_UPDATE_NOTES_136.md`, «Что нового» — `docs/DEV_BLOG_1_0_8_136.md`.
2. **BotFather**: указать Mini App URL `https://romchik1021.github.io/play/tgapp.html` (short name `app`), иначе Telegram-вход не откроется автоматически.
3. **РСЯ Rewarded**: получить доступ через поддержку, создать два Mobile-блока на каждый сайт, прислать `R-A-…` ID; вставить в `WEB_AD_BLOCKS` (при двух доменах — выбор по `location.hostname`).
4. **Сквозной тест облака** «телефон ↔ сайт» живым аккаунтом (Яндекс/Telegram) — синтетические проверки проходили, но реальный кросс-девайс не подтверждён.
5. **RuStore**: черновик не опубликован; залить свежий AAB 130, проверить notes/маркировку рекламы/комментарий модератору; `assets/promo/` отсутствует — обновить скриншоты. Проверить на устройстве мини-игру компрессометра (iframe srcdoc в WebView, touch-удержание стартера, звук), прикуривание (списание 500 ₽/долг), торг аргументом, ремонт колец и отсутствие регрессий.
6. **B5**: WebView ограничен точными hostname игры (без startsWith), mixed content запрещён, внешние ссылки уходят в браузер; `allowFileAccessFromFileURLs=false` и `allowUniversalAccessFromFileURLs=false`, облачные запросы идут через нативный мост `CLOUD_FETCH` (allowlist 3 функций, чанки для больших сейвов) — проверить на устройстве.
7. **`docs/HANDOVER.md`** обновлён этим файлом; `docs/BUG_AUDIT_2026-12-06.md` — исторический, не переписывать.

## Тесты, которые уже прогонялись

- Headless Edge + CDP: группировка аргументов, потолок 30%, вилка/точное значение, «Торг исчерпан» на `currentFloor`; ранее — навигация/свайп/Back.
- V8/esbuild-парсинг android-ассета и `htmlContent.ts`: 0 ошибок; aapt2 APK — `versionCode="123"`, `versionName="1.0.8"`; AAB SHA-256 `58473CFC…`; APK `123` — SHA-256 `ADB24D25…`. Yandex Mobile Ads SDK: `8.8.0` (Gradle releaseRuntimeClasspath).
- Облако: синтетические Telegram/Яндекс-сессии, `save → 200`, `load → 200`, `too_large`/`auth` обрабатываются.

## Правила, которые нельзя ломать

- Не трогать `release.keystore`, `keystore.properties`, разрешения `AndroidManifest.xml` (только `INTERNET`, `VIBRATE`), не подключать CDN (кроме ленивого РСЯ `context.js`).
- Любая правка корневого `index.html` → `node scratch/sync_assets.js` → зеркало `site/play/index.html` → проверка идентичности.
- Схема сейва меняется только с миграцией; `SAVE_KEY`/`settings.*` не переименовывать.
- `versionCode` не трогать для нерелизных патчей; перед RuStore — `bundleRelease`.
- Веб-реклама без реальных `R-A-…` ID не показывается; не выдавать заглушки за рабочие.

## Переход на другой AI-инструмент

- `AGENTS.md` (v7) читают DeepSeek Harness и Kimi Code CLI — правила не зависят от инструмента.
- Контекст сессии не переносится: этот файл + `AGENTS.md` + `CHANGELOG.md` заменяют историю.
