# Барыга: Автоимперия

Мобильная игра про перекупа автомобилей: рынок, торг, диагностика, ремонт, гараж, номера, контейнеры и аукционы. Проект представляет собой Expo/React Native оболочку с WebView, внутри которой работает вся игра — один самодостаточный `index.html` на React 18.

<p>
  <img src="assets/icon.png" width="96" alt="Иконка игры">
</p>

**Версия:** 1.0.8 (versionCode 123)  
**Платформа:** Android (Expo + React Native WebView)

## Возможности

- Рынок автомобилей с генерацией лотов, торгом, дефектами и юридическими проверками.
- Осмотр: органолептика, толщиномер ЛКП, «Коршун», эндоскоп, стетоскоп, щуп масла, OBD-сканеры.
- Гараж: ремонт, детейлинг, хранение, расширение боксов, auction box.
- MREO: постановка на учёт, госномера, сейф номеров, переоформление.
- Контейнеры и аукционы, перегоны между городами, филиалы.
- Экономика: банк, кредиты, энергия, кофе, ежедневные расходы, отчёты.
- Прогрессия: уровни, навыки, достижения, репутация, автоблог.
- Rewarded-реклама: энергия и турбо-звонок за просмотр ролика (Yandex Mobile Ads).
- Локальное сохранение прогресса в `localStorage` (ключ `baryga_ultimate_v18_save`).

## Стек

- **Expo 57** / **React Native 0.86** / **React 19**
- **react-native-webview** — контейнер для игры
- **react-native-svg**, **react-native-reanimated**, **nativewind**
- Игра: React 18 UMD + Babel, один `index.html`
- Сборка ассетов: **esbuild** + `scratch/sync_assets.js`
- Проверки: Node.js-скрипты и VM smoke-тест

## Структура проекта

```
.
├── index.html                        # Единственный источник игры
├── App.tsx                           # Expo/WebView-оболочка, сплэш, навигация
├── src/
│   └── assets/htmlContent.ts         # Генерируется из index.html
├── android/
│   └── app/src/main/assets/index.html  # Генерируется из index.html
├── scratch/
│   ├── sync_assets.js                # Синхронизация артефактов
│   ├── check_undeclared.js           # Проверка JSX/TS-ошибок
│   ├── verify_all_fixes.js           # Релизный чек-лист (см. актуальность проверок)
│   ├── release_smoke.js              # VM smoke-тест (портативные пути)
│   └── verify_all.js                 # Обёртка над чек-листом
├── assets/                           # Иконки, сплэш
├── app.json / eas.json               # Конфигурация Expo и EAS
└── PRIVACY_POLICY.md, RUSTORE_*.md   # Документы для публикации
```

`index.html` — единственный файл, который нужно редактировать. `src/assets/htmlContent.ts` и `android/app/src/main/assets/index.html` **генерируются** и вручную не правятся.

## Требования

- Node.js 20+
- JDK 21 (подойдёт JBR из Android Studio)
- Android SDK: platform 36, build-tools 36.0.0, NDK 27.1.12297006
- Переменная `ANDROID_HOME` (или `android/local.properties` с `sdk.dir`)

## Быстрый старт

```bash
npm ci
npm run sync
npm start
```

Запуск на Android-устройстве/эмуляторе:

```bash
npm run android
```

`npm start` и `npm run android` автоматически выполняют `sync_assets.js` перед запуском.

## Сборка APK

```powershell
npm ci
npm run sync

cd android
$env:NODE_ENV = 'production'
.\gradlew.bat assembleRelease
```

Готовый файл:

```
android/app/build/outputs/apk/release/app-release.apk
```

Для сборки в Linux/macOS:

```bash
cd android
NODE_ENV=production ./gradlew assembleRelease
```

Для release-сборки нужны `android/app/release.keystore` (ключ не входит в репозиторий) и локальный `android/keystore.properties` (добавлен в `.gitignore`):

```properties
storeFile=release.keystore
storePassword=<ваш пароль>
keyAlias=baryga-release-key
keyPassword=<ваш пароль>
```

Альтернатива — те же значения в `~/.gradle/gradle.properties` под именами `MYAPP_UPLOAD_STORE_FILE`, `MYAPP_UPLOAD_STORE_PASSWORD`, `MYAPP_UPLOAD_KEY_ALIAS`, `MYAPP_UPLOAD_KEY_PASSWORD`. Ключ и пароли не коммитьте; храните резервную копию отдельно.

## Проверки перед релизом

```bash
node scratch/check_undeclared.js   # 0 ошибок TS2304/2552/2588/2451
node scratch/verify_all_fixes.js   # релизный чек-лист
node scratch/release_smoke.js      # VM smoke-тест
```

Дополнительно проверьте, что артефакты совпадают:

```bash
node -e "const fs=require('fs');const t=fs.readFileSync('src/assets/htmlContent.ts','utf8');const p=JSON.parse(t.slice(t.indexOf('\"'),t.lastIndexOf('\"')+1));const b=fs.readFileSync('android/app/src/main/assets/index.html','utf8');console.log('MATCH:',p===b)"
```

Если правили `index.html`, сначала выполните `npm run sync`, иначе APK соберётся со старой встроенной копией игры.

## Управление

Игра полностью сенсорная:

- нижняя навигация — переходы между рынком, гаражом, банком и профилем;
- тапы по карточкам, кнопкам и зонам кузова;
- свайпы в списках и модальных окнах;
- мини-игры: калибровка толщиномера, прослушивание двигателя, торг, юридические досье.

Клавиатура и геймпад не используются.

## Версия и релиз

- Версия хранится одновременно в `package.json`, `app.json`, `android/app/build.gradle` и футере игры.
- Перед новым релизом поднимите `version` и `versionCode` во всех местах, затем соберите APK.
- История изменений — в `CHANGELOG.md`, релизные заметки RuStore — в `RUSTORE_UPDATE_NOTES_<versionCode>.md`.

## Документация

- [CHANGELOG.md](CHANGELOG.md)
- [PRIVACY_POLICY.md](PRIVACY_POLICY.md)
- [RUSTORE_RELEASE_CHECKLIST.md](RUSTORE_RELEASE_CHECKLIST.md)
- [RUSTORE_UPDATE_NOTES_123.md](RUSTORE_UPDATE_NOTES_123.md)
- [docs/HANDOVER.md](docs/HANDOVER.md) — состояние проекта и открытые задачи
- [docs/AUDIT_2026-12-11.md](docs/AUDIT_2026-12-11.md) — аудит и планы исправлений

## Лицензия

Лицензия не указана. Проект является частной разработкой; использование и распространение без разрешения автора не подразумевается.
