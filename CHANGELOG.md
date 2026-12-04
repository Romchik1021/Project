# Changelog — «Барыга: Автоимперия»

## Не выпущено

- fix(bridge): при ошибке `SAVE_FILE_IMPORT` RN вызывает `__onSaveFileImported('', 'baryga-save.baryga', msg)`, а HTML показывает текст ошибки и не применяет импорт. `versionCode` не менялся (не релизная сборка).
- sync_assets.js blocked by sandbox EPERM, производные синхронизированы вручную (3 файла).
