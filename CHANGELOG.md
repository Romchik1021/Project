# Changelog — «Барыга: Автоимперия»

## [1.0.8] — 2026-12-15 (124)

- fix(travel): событийные лоты «Дедова капсула»/VIP-аукцион — шанс 3%, кулдауны 3/5 дней, VIP только с 10 уровня, цены 85%/92% рынка.
- fix(travel): доступные направления с 1 уровня у всех стартовых городов; `minLvl` пересчитан; аренда филиала проверяет `minLvl`; UI различает «нужен уровень города» и «далеко».
- fix(travel): единый `getSaleDemandMod` (спрос × горячая точка ÷ вычерпанность) в экспозиции, лид-днях и реальных звонках; `window.__marketCtx` обновляется до ночной ротации.
- fix(travel): ночной аудит при пересечении полуночи (аренда, стоянка, проценты, блог, автовозы, детейлинг) и отчёт в окне прибытия; `dailyStats` учитывает автовозы и бензин самохода.
- fix(travel): таймер рейса на паузе при дорожном событии; `completeTravelArrival` вне updater; покупка/чат в пути заблокированы, «Объявления» открывают город назначения; самоход учитывает `minLvl`/дистанцию и блокирует бронь/контракт.
- fix(travel): риск перехвата UI = код (2/12/38%); время самолёта/поезда от расстояния, «Ласточка» 140 км/ч, поезд 90 км/ч; минуты коротких рейсов; КАСКО 0.05% (мин. 500 ₽), выплата 0.5% (мин. 7 500 ₽); свободные места филиалов через общий helper.
- fix(bargain): единые полы `getSellerBargainFloors` (soft/absolute/flexible); `sendChatMessage` не схлопывает пол после первой уступки, ранний отказ только на `absoluteFloor`; подсказки/ИИ/placeholder используют ту же функцию.
- fix(bargain): ref-лок 1000 мс, живой `marketCarsRef`, функциональная запись сообщений/`usedDefectArgs`; `ChatInputBar` блокирует ввод при `isSellerTyping`; звёзды терпения через `getPatienceStars` (0 = ЧС, >5 = 5★ + остаток).
- fix(ecu): `getCarSpecs` → `hasAirbags`; `getCarEcuProfile` — единый источник для `getCarDiagInfo`, OBD-скана и SRS; `obdModules` только реальные (ECU/TCU-автомат/SRS при подушках/ABS); без ЭБУ OBD-скан и фантомная P0171 недоступны; SRS-обманка только при реальных подушках.
- fix(sales): `getSaleAccounting` для прямой продажи и перекупов (cost, egg один раз, grossSale, finalPayment, profit, margin); push/шаринг/`bestDeal` согласованы; перекупы обновляют «Сделку дня»; аукционный бокс пишет `carsBought +1`/`car_buy`; контрактная продажа пишет `carsSold/carSalesRevenue/dealProfit/bestDeal` и гонорар в `totalProfit`.
- fix(margin): обычные лоты с известной `buyPrice` ограничены +35% к вложениям; legacy-наценка отключена; `maxAllowedMarketPct` для кнопки; `car.easterEgg` исключён из `foundBonus`; гаражные оценки используют полную оценку; `getBodyRepairQuote` учитывает реальный cost-cap; аукцион: старт 140–180k, блиц +45k; стоянка 0.08%/сутки; фриланс ×1.75.
- fix(ui): список аргументов над шапкой (`z-[60]`, `45dvh`, `overscroll-contain`, описание в 2 строки); в стетоскопе название узла усекается отдельно (`min-w-0 flex-1`, `shrink-0`); эндоскоп сохраняет кадры в машине и различает источник проверки; тост измеряется `ResizeObserver`.
- fix(economy): P0 «номер ГРЗ → перевес → распил» закрыт — `handleMountPlateToCar` пишет `markup`, `partOutItem('plate')` платит `markup`, legacy/багажные номера считаются `getPlateScrapMarkup` с ограничением `value`; `handleKeepFoundPlate` пишет `markup: bonus`.
- fix(economy): аудио/диски входят в `getCarMarketEstimate` и в `sellerView`/asking; при распиле платят 50%; срез за снятые допы применяется ко всем покупателям; `totalModsVal`, подсказки и фриланс-UI показывают фактические выплаты; `getPlateScrapMarkup` общий для UI/логики.
- fix(economy): контракты — гонорар 4%, `offer + reward` в общем `saleLimit`, обновление заказов 3 000 ₽ и ≤2/день; PROS-кодинг — 1% стоимости (мин. 5k) + 10⚡; легализация — 1% (мин. 50k) + 15⚡; оригинальный ремонт (в т.ч. карб) — +1% стоимости; `codingCost`/пошлина входят в `repairSpent`.
- fix(economy): ELM-сброс пересчитывает цену; обманку вскрывают также major/vip/busy/family/drifter; отказ контракта проверяет `targetPrice`; ролик Автоблога стоит 5⚡; капсула/VIP помечены `isCapsule`/`isAuctionCar`.
- chore(tests): `release_smoke` 323/323 (поездки, торг, ЭБУ/SRS, продажи, маржа, UI, экономика, sellerView), `verify_all_fixes` 160/160, `check_undeclared` — 0 ошибок.
- chore(release): собраны APK/AAB 1.0.8 (124) — AAB SHA-256 `DD8E2F40…` (51 534 080 Б), APK `DBF4A398…` (106 953 060 Б); versionCode 124, versionName 1.0.8.
