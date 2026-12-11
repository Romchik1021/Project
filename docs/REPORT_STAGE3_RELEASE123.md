# Отчёт 4 — Этап 3 (финал): UI, мёртвые поля, версия 1.0.8 (123)

**Задача:** дочистить UI/расчёты, убрать мёртвый код, отключить dev-панель и оформить релиз.

## Что сделано

- Прибыль контейнера считается от **фактического взноса** со скидкой «Аукциониста», а не полного ticket.
- `buyPrice` аукционной машины фиксируется после скидки — прибыль/XP сделки честные.
- Автовоз предупреждает, если доставка дороже **25 %** стоимости авто.
- Согласованы тексты:
  - `fed_network` — «покупки, не филиалы»;
  - «Монополия» — «Откройте филиалы в 8 городах…».
- Удалены мёртвые поля: `sellerFlexibility`, `negotiationLuck`, `perks.shield`, `foundPerks`.
- Dev-панель отключена в релизе: `DEV_PANEL_ENABLED = false`; PIN-вход заблокирован.
- `dailyStats` сохраняется/загружается — «Чек перекупа» переживает reload.
- Версия обновлена везде:
  - `index.html`: `APP_VERSION_CODE = 123`;
  - `android/app/build.gradle`: `versionCode 123`, `versionName 1.0.8`;
  - `app.json`: `1.0.8 / 123`;
  - `package.json` / root `package-lock.json`: `1.0.8`;
  - `AGENTS.md`, `RUSTORE_STORE_LISTING.md`, `HANDOVER.md`: 123.
- Обновлены `CHANGELOG.md`, `RUSTORE_UPDATE_NOTES_123.md`, `RUSTORE_STORE_LISTING.md`.

## Проверки и артефакт

- `node scratch/sync_assets.js`: V8 — 0 ошибок; `src/assets/htmlContent.ts` и `site/play/index.html` синхронизированы.
- AAB: `android/app/build/outputs/bundle/release/app-release.aab`.
- `versionCode="123"`, `versionName="1.0.8"` — проверено в merged manifest.
- Размер: **56 067 125** байт.
- SHA-256: `AC9FF667BE26AA45C3377A6FCE3DAAED21E20E6EA974B8DBC915E82168F76E4D`.

## Коммит

`3f505a9` — `chore(release): 1.0.8 (123) — финальная сборка`.
