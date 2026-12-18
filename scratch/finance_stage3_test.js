// Этап 3: изолированные финансовые тесты (только синтетические данные).
// Запуск: node scratch/finance_stage3_test.js
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const start = html.indexOf('    function getSaleAccounting(car, grossOffer, options = {}) {');
const end = html.indexOf('    function syncCarPriceAfterRepair(', start);
if (start < 0 || end < 0) throw new Error('finance helpers not found');
const slice = html.slice(start, end);

const ctx = {
  console: { log() {}, warn() {}, error() {} },
  roundPrice(value) { return Math.round((Number(value) || 0) / 500) * 500; },
  getRemoteDepositAmount(player) { return Math.round(5000 * (1 - (Number(player?.depositDiscount) || 0))); },
  getCarMarketEstimate(car) { return { estimate: Number(car?.marketValue || car?.currentValue || car?.askingPrice || 100000) }; },
  getPerkBonusValue(car, egg) { return Number(egg?.bonusPrice ?? egg?.value ?? 0); }
};
vm.createContext(ctx);
vm.runInContext(slice + '\nthis.__F = { getSaleAccounting, getCarPurchaseTerms, getReservedSalesForNight, makeSaleDealRecord, appendSaleToDailyStats };', ctx, { filename: 'finance-helpers.js' });
const F = ctx.__F;

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; return; }
  fail++;
  console.log('FAIL:', name, extra);
}
function car(over = {}) {
  return { tier: 'comfort', name: 'Test', fullName: 'Тестовая машина', buyPrice: 100000, repairSpent: 10000, marketValue: 180000, currentValue: 180000, askingPrice: 180000, mods: {}, hidden: {}, paint: {}, ...over };
}

// 1. Обычная покупка/продажа и убыток.
{
  const c = car();
  const profit = F.getSaleAccounting(c, 150000);
  ok('regular sale: profit = offer - (buyPrice + repairSpent)', profit.profit === 40000 && profit.grossSale === 150000 && profit.finalPayment === 150000 && profit.baseCost === 110000, JSON.stringify(profit));
  ok('regular sale: margin positive', profit.marginPct === 36, profit.marginPct);
  const loss = F.getSaleAccounting(c, 80000);
  ok('loss sale: отрицательная прибыль НЕ обнуляется', loss.profit === -30000 && loss.grossSale === 80000 && loss.finalPayment === 80000, JSON.stringify(loss));
  ok('loss sale: отрицательная маржа', loss.marginPct === -27, loss.marginPct);
  const worse = F.getSaleAccounting(c, 30000);
  ok('deep loss sale: profit сохраняет полный убыток', worse.profit === -80000 && worse.marginPct === -73, JSON.stringify(worse));
  const depositEgg = F.getSaleAccounting(car({ reservedDeposit: 20000, easterEgg: { title: 'Ништяк', bonusPrice: 5000 } }), 150000);
  ok('sale with deposit+egg: gross/final/profit согласованы', depositEgg.grossSale === 155000 && depositEgg.finalPayment === 135000 && depositEgg.profit === 45000, JSON.stringify(depositEgg));
}

// 2. Условия покупки: новый формат задатка, старый формат, без задатка.
{
  const noDep = F.getCarPurchaseTerms({ askingPrice: 150000, agreedPrice: 145000 }, { depositDiscount: 0 });
  ok('purchase: без задатка final=total=agreed', noDep.finalPrice === 145000 && noDep.totalCost === 145000 && noDep.depositPaid === 0 && !noDep.isLegacyDeposit, JSON.stringify(noDep));
  const newDep = F.getCarPurchaseTerms({ askingPrice: 150000, agreedPrice: 145000, isDepositPaid: true, depositPaid: 5000 }, { depositDiscount: 0 });
  ok('purchase new deposit: agreed не изменён, final=agreed-deposit', newDep.explicitDeposit === 5000 && newDep.finalPrice === 140000 && newDep.totalCost === 145000, JSON.stringify(newDep));
  const oldDep = F.getCarPurchaseTerms({ askingPrice: 150000, agreedPrice: 140000, isDepositPaid: true }, { depositDiscount: 0 });
  ok('purchase legacy deposit: final=уже уменьшенный agreed, total включает задаток', oldDep.isLegacyDeposit === true && oldDep.finalPrice === 140000 && oldDep.totalCost === 145000 && oldDep.depositPaid === 5000, JSON.stringify(oldDep));
  const discountedDep = F.getCarPurchaseTerms({ agreedPrice: 130000, isDepositPaid: true, depositPaid: 2500 }, { depositDiscount: 0.5 });
  ok('purchase new deposit with discount: refundable deposit amount preserved', discountedDep.depositPaid === 2500 && discountedDep.finalPrice === 127500 && discountedDep.totalCost === 130000, JSON.stringify(discountedDep));
}

// 3. Сквозной цикл покупки/продажи: баланс = старт + прибыль, статистика согласована.
{
  const initialCash = 200000;
  let cash = initialCash;
  let playerProfit = 0;
  let stats = { carsSold: 0, carSalesRevenue: 0, dealProfit: 0, bestDeal: null };
  const carForSale = { askingPrice: 150000, agreedPrice: 150000, isDepositPaid: true, depositPaid: 5000 };
  const terms = F.getCarPurchaseTerms(carForSale, { depositDiscount: 0 });
  cash -= terms.depositPaid;                 // удалённый задаток
  cash -= terms.finalPrice;                  // остаток при покупке
  const bought = car({ buyPrice: terms.totalCost, repairSpent: 0, reservedDeposit: 0 });
  const sale = F.getSaleAccounting(bought, 160000);
  cash += sale.finalPayment;
  playerProfit += sale.profit;
  stats = F.appendSaleToDailyStats(stats, F.makeSaleDealRecord(bought, sale, sale.grossSale));
  ok('cycle: cash после цикла = initial + profit', cash === initialCash + playerProfit && playerProfit === 10000, JSON.stringify({ cash, playerProfit }));
  ok('cycle: статистика продажи = gross/profit/1 auto', stats.carsSold === 1 && stats.carSalesRevenue === 160000 && stats.dealProfit === 10000 && stats.bestDeal.profit === 10000, JSON.stringify(stats));
  ok('cycle: buyPrice включает задаток', bought.buyPrice === 150000, bought.buyPrice);
  const lossSale = F.getSaleAccounting(bought, 140000);
  const lossStats = F.appendSaleToDailyStats(stats, F.makeSaleDealRecord(bought, lossSale, lossSale.grossSale));
  cash -= bought.buyPrice;                   // стоимость второй машины
  cash += lossSale.finalPayment;
  playerProfit += lossSale.profit;
  ok('cycle loss: cash = initial + накопленный убыток', cash === initialCash + playerProfit && lossSale.profit === -10000, JSON.stringify({ cash, playerProfit }));
  ok('cycle loss: dealProfit/статистика уменьшаются', lossStats.carsSold === 2 && lossStats.carSalesRevenue === 300000 && lossStats.dealProfit === 0, JSON.stringify(lossStats));
}

// 4. Выкуп брони после смены суток.
{
  const baseStats = { carsSold: 0, carSalesRevenue: 0, dealProfit: 0, bestDeal: null };
  const reserved = [
    car({ id: 'reserved-1', fullName: 'Бронь 1', buyPrice: 100000, repairSpent: 10000, reservedDeposit: 10000, reservedOffer: 150000, reservedDay: 1, reservedBuyer: 'Иван' }),
    car({ id: 'reserved-2', fullName: 'Бронь 2', buyPrice: 50000, repairSpent: 0, reservedDeposit: 5000, reservedOffer: 40000, reservedDay: 1, reservedBuyer: 'Пётр' })
  ];
  const normal = car({ id: 'not-reserved', reservedDeposit: 0 });
  const sales = F.getReservedSalesForNight([...reserved, normal], 2);
  ok('night buyout: выбраны только брони со сроком < nextDay', sales.length === 2 && sales.every(s => s.car.reservedDeposit > 0), sales.length);
  const s1 = sales.find(s => s.car.id === 'reserved-1');
  const s2 = sales.find(s => s.car.id === 'reserved-2');
  ok('night buyout: прибыль первой брони', s1.accounting.profit === 40000 && s1.accounting.finalPayment === 140000 && s1.saleBankPart === 140000 && s1.accounting.grossSale === 150000, JSON.stringify(s1.accounting));
  ok('night buyout: убыток второй брони не обнуляется', s2.accounting.profit === -10000 && s2.accounting.finalPayment === 35000 && s2.saleBankPart === 35000, JSON.stringify(s2.accounting));
  let stats = baseStats;
  sales.forEach(s => { stats = F.appendSaleToDailyStats(stats, F.makeSaleDealRecord(s.car, s.accounting, s.accounting.grossSale)); });
  ok('night buyout: статистика учитывает обе продажи', stats.carsSold === 2 && stats.carSalesRevenue === 190000 && stats.dealProfit === 30000 && stats.bestDeal.carName === 'Бронь 1', JSON.stringify(stats));
  // Деньги: задаток получен ранее (10k+5k), ночью доплата 140k+35k; всего = 190k. В игровые сутки попадает полная выручка.
  const nightCash = sales.reduce((sum, s) => sum + s.accounting.finalPayment, 0);
  ok('night buyout: ночью зачисляется только остаток, без повторного задатка', nightCash === 175000, nightCash);
  ok('night buyout: завершённая бронь не выбирается повторно', F.getReservedSalesForNight([], 2).length === 0 && F.getReservedSalesForNight([reserved[0]], 1).length === 0);
  // Бронь, оформленная в тот же день, ждёт следующего дня.
  ok('night buyout: reservedDay == nextDay не закрывается раньше срока', F.getReservedSalesForNight([reserved[0]], 1).length === 0);
  // Сумма полученного ранее задатка и ночной доплаты = grossSale.
  ok('night buyout: deposit + finalPayment = grossSale', reserved[0].reservedDeposit + s1.accounting.finalPayment === s1.accounting.grossSale && reserved[1].reservedDeposit + s2.accounting.finalPayment === s2.accounting.grossSale);
}

// 5. Старые сохранения: отсутствующие поля не ломают расчёт.
{
  const oldCar = { buyPrice: 100000, repairSpent: 0 }; // нет reservedDeposit/egg/modern fields
  const acct = F.getSaleAccounting(oldCar, 90000);
  ok('legacy save: отсутствие полей не ломает getSaleAccounting', acct.profit === -10000 && acct.reservedDeposit === 0 && acct.eggBonus === 0 && acct.finalPayment === 90000, JSON.stringify(acct));
  const oldReserved = { id: 'old', fullName: 'Старая бронь', buyPrice: 100000, repairSpent: 0, reservedDeposit: 10000, reservedOffer: 90000, reservedDay: 3 };
  const oldSales = F.getReservedSalesForNight([oldReserved], 4);
  ok('legacy save: бронь без новых полей закрывается', oldSales.length === 1 && oldSales[0].accounting.profit === -10000 && oldSales[0].accounting.finalPayment === 80000, JSON.stringify(oldSales[0]?.accounting));
  const emptyStats = F.appendSaleToDailyStats(undefined, { profit: -500, salePrice: 1000 });
  ok('legacy save: отсутствующие поля dailyStats обрабатываются', emptyStats.carsSold === 1 && emptyStats.carSalesRevenue === 1000 && emptyStats.dealProfit === -500, JSON.stringify(emptyStats));
}

// 6. Интеграционные проверки реальных обработчиков (точечно по исходнику).
{
  const payDeposit = html.slice(html.indexOf('const payCarDeposit = (carId) => {'), html.indexOf('const handleRemoteInspection ='));
  ok('integration deposit: payCarDeposit хранит depositPaid и не уменьшает agreedPrice', payDeposit.includes('depositPaid: depositAmount') && !payDeposit.includes('agreedPrice: Math.max(0, (c.agreedPrice || c.askingPrice) - depositAmount)'));
  ok('integration deposit: есть отмена удалённой брони с возвратом', payDeposit.includes('const cancelCarDeposit = (carId) =>') && payDeposit.includes('Возврат удалённого задатка') && payDeposit.includes('isDepositPaid: false, depositPaid: 0'));
  const buy = html.slice(html.indexOf('const buyCarFinal = (skipConfirm = false) => {'), html.indexOf('const acceptIncomingCallFinal = () => {'));
  ok('integration purchase: итоговая стоимость и buyPrice включают задаток', buy.includes('getCarPurchaseTerms(activeCar') && buy.includes('buyPrice: totalPurchaseCost') && buy.includes('carPurchaseCosts: prev.carPurchaseCosts + (tutorialActive ? 0 : totalPurchaseCost)'));
  const sale = html.slice(html.indexOf('const acceptIncomingCallFinal = () => {'), html.indexOf('const filteredBankHistory = useMemo'));
  ok('integration regular sale: нет прямого патча localStorage, сохранение через persistSoon', !sale.includes('localStorage.setItem(SAVE_KEY') && sale.includes('persistSoon(0);'));
  ok('integration regular sale: прибыль/убыток идут в totalProfit и статистику', sale.includes('totalProfit: (Number(prev.totalProfit) || 0) + totalDealProfit') && sale.includes('dealProfit: (prev.dealProfit || 0) + totalDealProfit'));
  const contract = html.slice(html.indexOf('const contractProfit'), html.indexOf('const contractDeal'));
  ok('integration contract: убыток не обнуляется, гонорар добавляется', contract.includes('const contractProfit = profit + contractReward;'));
  const wholesaleStart = html.indexOf('const handleInstantSellToWholesale = (car) => {');
  const wholesale = html.slice(wholesaleStart, html.indexOf('const setShowBarnResultModal =', wholesaleStart));
  ok('integration wholesale: статистика и bestDealProfit обновляются', wholesale.includes('bestDealProfit: Math.max(Number(prev.bestDealProfit) || 0, dealProfit)') && wholesale.includes('dealProfit: (prev.dealProfit || 0) + dealProfit'));
  const scrap = html.slice(html.indexOf('const confirmScrapCar = () => {'), html.indexOf('const acceptBuyerDeposit = () => {'));
  ok('integration scrap: продажа учитывается в статистике/прибыли', scrap.includes('scrapDeal') && scrap.includes('appendSaleToDailyStats(prev, scrapDeal)') && scrap.includes('totalProfit: (Number(p.totalProfit) || 0) + scrapDeal.profit'));
  const svh = html.slice(html.indexOf('function sellCarFromSvh(carId) {'), html.indexOf('function openGarageAuction()'));
  ok('integration SVH: продажа учитывается в статистике/прибыли', svh.includes('svhDeal') && svh.includes('appendSaleToDailyStats(prev, svhDeal)') && svh.includes('totalProfit: (Number(p.totalProfit) || 0) + svhDeal.profit'));
  const port = html.slice(html.indexOf("const portAccounting = getSaleAccounting(car, instantCash"), html.indexOf("if (typeof showToast === 'function')"));
  ok('integration port overflow: продажа учитывается в статистике/прибыли', port.includes('appendSaleToDailyStats(prev, portDeal)') && port.includes('totalProfit: (Number(p.totalProfit) || 0) + portDeal.profit'));
  const portModal = html.slice(html.indexOf('const portAccounting = getSaleAccounting(wonCar, sellPrice'), html.indexOf('setContainerReward(null);', html.indexOf('const portAccounting = getSaleAccounting(wonCar, sellPrice')));
  ok('integration port modal: продажа учитывается в статистике/прибыли', portModal.includes('appendSaleToDailyStats(prev, portDeal)') && portModal.includes('soldCount: (Number(prevPlayer.soldCount) || 0) + 1'));
  const cancelBuyer = html.slice(html.indexOf('const cancelBuyerReservation = (carId) => {'), html.indexOf('const toggleListing = (carId) => {'));
  ok('integration buyer cancellation: возврат через chargeCashOrDebt и очистка брони', cancelBuyer.includes('chargeCashOrDebt(p, deposit)') && cancelBuyer.includes('reservedDeposit: 0') && cancelBuyer.includes("addBankRecord('expense'") && cancelBuyer.includes('persistSoon(0)'));
  const night = html.slice(html.indexOf('const handleNightTransition = () => {'), html.indexOf('const nextDay = () => {'));
  ok('integration night: бронь закрывается до отчёта, учитывается в stats/report', night.includes('getReservedSalesForNight(closingGarage, nextD)') && night.includes('const reportStats = dueReservedDeals.reduce') && night.includes('stats: { ...reportStats }') && night.includes('reservedSaleProceeds'));
  ok('integration night: старый блок nextDay не начисляет деньги повторно', !html.includes('const reservedToSell = (garageRef.current || garage || []).filter'));
  ok('integration UI: есть кнопки отмены обеих броней', html.includes('onClick={() => cancelCarDeposit(car.id)}') && html.includes('onClick={() => cancelCarDeposit(activeCar.id)}') && html.includes('onClick={(e) => { e.stopPropagation(); cancelBuyerReservation(targetCar.id); }}'));
}

console.log(`\nFINANCE STAGE 3: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
