# Changelog — «Барыга: Автоимперия»

## [Unreleased]

- chore(cleanup): удалён мёртвый `canGoBack` из App.tsx, исправлена опечатка `suppressClickUntil` в verify_invariants.js (аудит B4/B6)
- chore(release): versionCode 120 / versionName 1.0.8 (gradle + app.json выровнены), добавлен RUSTORE_UPDATE_NOTES_120.md
- fix(ads): кулдаун между показами rewarded 2.5 мин общий для «энергетика» и «турбо-звонка», при блокировке кнопка сообщает оставшееся время
- fix(saves): импорт `.baryga` пишет в localStorage только ключи белого списка (`baryga_`/`reseller_`/`player`), при ошибке записи откатывает уже записанные ключи (аудит B1)
- fix(nav): Back/свайп закрывают exit-модалку через `data-back-close` на «Залипать дальше» (аудит B2)
- fix(nav): exit-модалка больше не открывается под спотлайтом во время живого обучения — `__openExitModal` гейтит по `tutorialActiveRef` (аудит B3)
- fix(nav): аппаратный Back Android закрывает верхние слои через `navigateBack()`, при `false` открывает exit-модалку, на онбординге остаётся NO-OP (App.tsx)
- fix(bridge): при ошибке `SAVE_FILE_IMPORT` RN вызывает `__onSaveFileImported('', 'baryga-save.baryga', msg)`, а HTML показывает текст ошибки и не применяет импорт. `versionCode` не менялся (не релизная сборка).
- fix(ios): верстак гаража закрывается свайпом/назад, полноэкранные слои уважают safe-area и не уходят под статус-бар (index.html + производные)
- fix(ios): свайп и системный Back закрывают верхний слой (модалку, шторку, полноэкранную страницу) через её «назад/закрыть», затем уходят по истории экранов; свайп больше не игнорируется на кнопках
- fix(nav): инварианты A/Б/В — whitelist закрытия слоёв, подавление клика после свайпа, NO-OP на онбординге и дне истории
- chore(assets): производные index.html пересобраны через sync_assets.js (esbuild)
- docs: HANDOVER.md и AGENTS.md v6 (DeepSeek Harness + Kimi Code)
- docs: уточнён деплой витрины — отдельный репозиторий Romchik1021.github.io
