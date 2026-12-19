// Этап 4: изолированные тесты времени, регулярных списаний и навыков.
// Только синтетические данные; реальные сейвы не используются.
// Запуск: node scratch/stage4_time_skills_test.js
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function slice(startMarker, endMarker, from = 0) {
  const a = html.indexOf(startMarker, from);
  const b = html.indexOf(endMarker, a + startMarker.length);
  if (a < 0 || b < 0) throw new Error('markers not found: ' + startMarker.slice(0, 50));
  return html.slice(a, b);
}

// --- VM 1: навыки ---
const skillCode = slice('    function getSkillPointsForLevel(newLevel) {', '    const ENDGAME_GOALS_DB = [');
const skillCtx = {
  console: { log() {}, warn() {}, error() {} },
  getRequiredXP() { return 100; },
  getRankByLevel(lvl) { return { title: lvl >= 3 ? 'Rank3' : 'Rank1' }; },
  PLAYER_RANKS: [{ title: 'Rank1', minLvl: 1 }, { title: 'Rank3', minLvl: 3 }]
};
vm.createContext(skillCtx);
vm.runInContext(skillCode + '\nthis.__S = { getSkillPointsForLevel, checkLevelUp, SKILLS_DB, getSkillRankCost, getMaxSkillPointsPool, getSpentSkillPoints, STARTER_PERK_KEYS, STARTER_PERK_BY_SPEC, getStarterPerkKey, getStarterPerkAllocated, getSkillResetRefund };', skillCtx, { filename: 'skills.js' });
const S = skillCtx.__S;

// --- VM 2: BALANCE_CONFIG.calculateOvernightDeductions ---
const balanceCode = slice('    const BALANCE_CONFIG = {', '    // Региональный арбитраж');
const balanceCtx = { console: { log() {}, warn() {}, error() {} }, Math, Number, Object, Array, Boolean, String };
vm.createContext(balanceCtx);
vm.runInContext(balanceCode + '\nthis.__B = { BALANCE_CONFIG };', balanceCtx, { filename: 'balance.js' });
const B = balanceCtx.__B.BALANCE_CONFIG;

// --- VM 3: мелкие чистые helper'ы этапа 4 ---
const nightHelpers = slice('    function chargeCashOrDebt(player, amount) {', '    function formatCompactNumber(value) {');
const nightCtx = { console: { log() {}, warn() {}, error() {} }, Math, Number, Object, Array, Boolean, String, RegExp };
vm.createContext(nightCtx);
vm.runInContext(nightHelpers + '\nthis.__N = { chargeCashOrDebt, getSvhStorageDailyCost, getScandalPenalty, splitDueScandals };', nightCtx, { filename: 'night-helpers.js' });
const N = nightCtx.__N;

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; return; }
  fail++;
  console.log('FAIL:', name, extra);
}

// 1. Начисление SP по уровням и уровни/ранги.
{
  ok('SP: уровни 2-10 дают по 2 очка', S.getSkillPointsForLevel(2) === 2 && S.getSkillPointsForLevel(10) === 2);
  ok('SP: уровни 11-24/26-34/36-44/46-50 дают по 1', [11, 24, 26, 34, 36, 44, 46, 50].every(l => S.getSkillPointsForLevel(l) === 1));
  ok('SP: вехи 25/35/45 дают +1 (всего 2)', S.getSkillPointsForLevel(25) === 2 && S.getSkillPointsForLevel(35) === 2 && S.getSkillPointsForLevel(45) === 2);
  const total = Array.from({ length: 49 }, (_, i) => S.getSkillPointsForLevel(i + 2)).reduce((a, b) => a + b, 0);
  ok('SP: всего за уровни 2-50 = 61', total === 61, total);
  ok('SP: стоимость рангов 1/1/1/2/3', [1, 2, 3, 4, 5].map(S.getSkillRankCost).join(',') === '1,1,1,2,3');
  ok('SP: полная прокачка 5/5 стоит 8 SP', S.getSpentSkillPoints({ eye: 5 }) === 8 && S.getSpentSkillPoints({ eye: 6 }) === 8 && S.getSpentSkillPoints({ eye: -2 }) === 0);
  ok('SP: пул всех навыков = 88', S.getMaxSkillPointsPool() === S.SKILLS_DB.length * 8 && S.getMaxSkillPointsPool() === 88);
  ok('SP: смешанный билд считается по рангам', S.getSpentSkillPoints({ mechanic: 1, bargain: 2, auctioneer: 4 }) === 8);
}

// 2. Повышение уровня/ранга начисляет SP в актуальное состояние.
{
  const res = S.checkLevelUp(250, 1, 0, []);
  ok('level-up: 250 XP при пороге 100 => уровень 3', res.level === 3 && res.xp === 50, JSON.stringify(res));
  ok('level-up: SP за уровни 2 и 3 + бонус нового ранга', res.sp === 5, JSON.stringify(res));
  ok('level-up: ранг и claimedRankBonuses сохраняются', res.rank === 'Rank3' && res.claimedRankBonuses.includes('Rank3'), JSON.stringify(res));
  const res2 = S.checkLevelUp(250, 1, 7, []);
  ok('level-up: стартовые SP и прошлые ранги не теряются', res2.sp === 12 && res2.claimedRankBonuses.length === 1);
  const cap = S.checkLevelUp(999999, 49, 0, []);
  ok('level-up: уровень ограничен 50, лишний XP не уходит в бесконечный цикл', cap.level === 50 && cap.sp > 0);
}

// 3. Сброс навыков: стартовый бесплатный ранг сохраняется, возврат = потрачено − 1.
{
  const cases = [
    { name: 'только стартовый ранг', player: { specialization: 'mechanic', perks: { mechanic: 1 } }, starter: 'mechanic', refund: 0, spent: 1 },
    { name: 'стартовый ранг 2', player: { specialization: 'mechanic', perks: { mechanic: 2 } }, starter: 'mechanic', refund: 1, spent: 2 },
    { name: 'специализация trader + другие навыки', player: { specialization: 'trader', perks: { bargain: 1, eye: 3, media: 2 } }, starter: 'bargain', refund: 5, spent: 6 },
    { name: 'специализация diagnostic, it_diagnostic 5/5', player: { specialization: 'diagnostic', perks: { it_diagnostic: 5 } }, starter: 'it_diagnostic', refund: 7, spent: 8 },
    { name: 'старый bargainer -> psychologist', player: { specialization: 'bargainer', perks: { psychologist: 1 } }, starter: 'psychologist', refund: 0, spent: 1 },
    { name: 'старый сейв без specialization, есть starter-навык', player: { perks: { eye: 2, mechanic: 1 } }, starter: 'mechanic', refund: 2, spent: 3 },
    { name: 'старый сейв без starter-навыка (только media)', player: { specialization: 'mechanic', perks: { media: 3 } }, starter: null, refund: 3, spent: 3 }
  ];
  for (const c of cases) {
    const key = S.getStarterPerkKey(c.player.perks, c.player.specialization || '');
    const allocated = S.getStarterPerkAllocated(c.player.perks, c.player.specialization || '');
    const refund = S.getSkillResetRefund(c.player);
    const spent = S.getSpentSkillPoints(c.player.perks);
    ok('reset refund [' + c.name + ']: ключ/стартовый ранг', key === c.starter && allocated === (c.starter ? 1 : 0), JSON.stringify({ key, allocated }));
    ok('reset refund [' + c.name + ']: стоимость и возврат', spent === c.spent && refund === c.refund, JSON.stringify({ spent, refund }));
    // Модель обработчика: все ранги в 0, стартовый ключ остаётся на 1.
    const kept = c.starter ? { [c.starter]: 1 } : {};
    const keptCost = S.getSpentSkillPoints(kept);
    ok('reset conservation [' + c.name + ']: стартовый ранг + возврат = прежние SP', keptCost + refund === spent, JSON.stringify({ keptCost, refund, spent }));
  }
  ok('reset: специализации trader/eye/diagnostic сохраняют свой стартовый навык',
    S.getStarterPerkKey({ bargain: 1 }, 'trader') === 'bargain' &&
    S.getStarterPerkKey({ eye: 1 }, 'eye') === 'eye' &&
    S.getStarterPerkKey({ it_diagnostic: 1 }, 'diagnostic') === 'it_diagnostic');
  ok('reset: старый сейв с механиком 5/5 возвращает 7 SP, а не 8 и не 0', S.getSkillResetRefund({ specialization: 'mechanic', perks: { mechanic: 5 } }) === 7);
}

// 4. Обязательные ночные списания: аренда, филиалы, стоянка, проценты, блог.
{
  const player = {
    garageTier: 'yard',
    branches: { home: { isHome: true, capacity: 2 }, remote: { isHome: false, capacity: 3 } },
    garageCars: [{ marketValue: 1000000 }, { marketValue: 100000 }],
    debt: 50000, subscribers: 100
  };
  const res = B.calculateOvernightDeductions(player);
  const expectedRent = B.OVERNIGHT_EXPENSES.GARAGE_RENT.yard;
  const expectedBranch = 3 * B.BRANCHES.DAILY_RENT_PER_SLOT;
  const expectedHolding = Math.max(B.OVERNIGHT_EXPENSES.HOLDING_FEE_PER_CAR, Math.round(1000000 * 0.0008)) + Math.max(B.OVERNIGHT_EXPENSES.HOLDING_FEE_PER_CAR, Math.round(100000 * 0.0008));
  const expectedInterest = Math.round(50000 * B.OVERNIGHT_EXPENSES.LOAN_DAILY_INTEREST_RATE);
  const expectedBlog = 300;
  ok('overnight: аренда гаража', res.rent === expectedRent, res.rent);
  ok('overnight: аренда филиалов', res.remoteBranchesRent === expectedBranch, res.remoteBranchesRent);
  ok('overnight: стоянка зависит от стоимости авто', res.holdingFee === expectedHolding, res.holdingFee);
  ok('overnight: проценты по долгу', res.loanInterest === expectedInterest, res.loanInterest);
  ok('overnight: доход блога', res.blogIncome === expectedBlog, res.blogIncome);
  ok('overnight: netFlow = blog − все расходы', res.netFlow === expectedBlog - res.totalExpenses && res.totalExpenses === expectedRent + expectedBranch + expectedHolding + expectedInterest);
  const empty = B.calculateOvernightDeductions({ garageTier: 'yard', branches: {}, garageCars: [], debt: 0, subscribers: 0 });
  ok('overnight: пустой гараж платит только базовую аренду', empty.holdingFee === 0 && empty.loanInterest === 0 && empty.blogIncome === 0 && empty.rent === expectedRent && empty.netFlow === -expectedRent, JSON.stringify(empty));
}

// 5. СВХ, штрафы и заряд долга.
{
  ok('svh: стоимость хранения 3000/авто/ночь', N.getSvhStorageDailyCost([]) === 0 && N.getSvhStorageDailyCost([{}]) === 3000 && N.getSvhStorageDailyCost([{}, {}, {}]) === 9000);
  ok('chargeCashOrDebt: хватает кэша', N.chargeCashOrDebt({ cash: 10000, debt: 0 }, 3500).cash === 6500 && N.chargeCashOrDebt({ cash: 10000, debt: 0 }, 3500).debt === 0);
  ok('chargeCashOrDebt: недостача уходит в долг', N.chargeCashOrDebt({ cash: 1000, debt: 500 }, 3500).cash === 0 && N.chargeCashOrDebt({ cash: 1000, debt: 500 }, 3500).debt === 3000);
  ok('scandal: неизвестный тип = 15000/0.6', N.getScandalPenalty({ problem: 'other' }).fine === 15000 && N.getScandalPenalty({ problem: 'other' }).repDrop === 0.6);
  ok('scandal: check_taped = 25000/0.5', N.getScandalPenalty({ problem: 'check_taped' }).fine === 25000 && N.getScandalPenalty({ problem: 'check_taped' }).repDrop === 0.5);
  ok('scandal: vin_cut = 65000/1.8', N.getScandalPenalty({ problem: 'vin_cut' }).fine === 65000 && N.getScandalPenalty({ problem: 'vin_cut' }).repDrop === 1.8);
  ok('scandal: pledge — SMS-претензия', N.getScandalPenalty({ problem: 'pledge' }).isSmsClaim === true && N.getScandalPenalty({ problem: 'pledge' }).fine === 30000);
  const split = N.splitDueScandals([
    { carName: 'A', dueDay: 2, problem: 'pledge' },
    { carName: 'A', dueDay: 2, problem: 'pledge' },
    { carName: 'B', dueDay: 3, problem: 'other' }
  ], 2);
  ok('scandal split: dueDay <= night, дубликаты не штрафуются дважды', split.dueScandals.length === 1 && split.remainingScandals.length === 1 && split.remainingScandals[0].carName === 'B', JSON.stringify(split));
}

// 6. Интеграционные проверки: сон и ночной переезд используют одни и те же обязательные события.
{
  const travel = slice('      const advanceTravelTime = (mins, label = \'\') => {', '      const addTime = (mins, label = \'\') => {');
  const sleepStart = html.indexOf('      const handleNightTransition = () => {');
  const sleepEnd = html.indexOf('      const nextDay = () => {', sleepStart);
  const sleep = html.slice(sleepStart, sleepEnd);
  const nextDayStart = html.indexOf('      const nextDay = () => {');
  const nextDayEnd = html.indexOf('      const triggerBuyerCallForCar', nextDayStart);
  const nextDay = html.slice(nextDayStart, nextDayEnd);

  for (const [routeName, route] of [['travel', travel], ['sleep', sleep]]) {
    ok('parity ' + routeName + ': calculateOvernightDeductions', route.includes('BALANCE_CONFIG.calculateOvernightDeductions('));
    ok('parity ' + routeName + ': reserved buyer buyouts via getReservedSalesForNight', route.includes('getReservedSalesForNight('));
    ok('parity ' + routeName + ': carrier transit', route.includes('processCarrierTransitNight('));
    ok('parity ' + routeName + ': branch detailing', route.includes('processBranchDetailingNight('));
    ok('parity ' + routeName + ': SVH storage charge', routeName === 'sleep' ? route.includes('getSvhStorageDailyCost(svhStorageLive)') : route.includes('getSvhStorageDailyCost(svhStorageLive)'));
  }
  ok('travel night: SVH включён в cashAfterNight', travel.includes('const cashAfterNight = cashAfterTransit - (Number(detailing.totalCost) || 0) - svhNightCost + nightReservedProceeds;'));
  ok('sleep night: SVH включён в finalNetFlow', sleep.includes('const finalNetFlow = overnight.netFlow + (transitResult.cashDelta || 0) - (detailingResult.totalCost || 0) - svhNightCost;'));
  ok('travel night: претензии покупателей обрабатываются через общий helper', travel.includes('splitDueScandals(currentScandals, nightDay)') && travel.includes('getScandalPenalty(scandal)') && travel.includes('chargeCashOrDebt('));
  ok('sleep nextDay: претензии покупателей используют те же helper\'ы', nextDay.includes('splitDueScandals(pendingScandalsRef.current') && nextDay.includes('getScandalPenalty(scandal)') && nextDay.includes('chargeCashOrDebt(p, fine)'));
  ok('travel night: брони уменьшают стоянку и обновляют player totals', travel.includes('currentGarage = currentGarage.filter(car => !dueReservedIds.has(car.id))') && travel.includes('summary.reservedProfit') && travel.includes('totalProfit: (Number(p.totalProfit) || 0) + summary.reservedProfit'));
  ok('sleep night: SVH и брони учтены до отчёта', sleep.includes('svhRent: svhNightCost') && sleep.includes('stats: { ...reportStats }') && sleep.includes('summary: {') && sleep.includes('totalExpenses: totalExpenses + detailingCost + transitExpense'));
  ok('nextDay: SVH больше не списывается повторно после отчёта', !nextDay.includes('svhDailyCost') && !nextDay.includes('Аренда СВХ в порту'));
  ok('day transition: sleep сбрасывает энергию/кофе/дневную статистику', sleep.includes('energy: BALANCE_CONFIG.ENERGY.BASE_MAX') && sleep.includes('coffeeCountToday: 0') && sleep.includes('energyDrinksToday: 0') && sleep.includes('setDailyStats(initialDailyStats)'));
  ok('day transition: sleep начисляет новый день после отчёта', sleep.indexOf('nextDay();') > sleep.indexOf('setDailyStats(initialDailyStats)') && sleep.indexOf('setDailyReportModal(') < sleep.indexOf('nextDay();'));
  ok('day transition: travel сбрасывает дневную статистику и обновляет город', html.includes('if (nightSummary && nightSummary.nights > 0) setDailyStats(initialDailyStats);') && html.includes('setPlayer(p => ({ ...p, currentCity: targetCity }));'));
  ok('day transition: travel обрабатывает штрафы/претензии и сохраняет remaining', travel.includes('currentScandals = dueSplit.remainingScandals') && travel.includes('setPendingScandals(currentScandals)'));
  ok('travel summary UI показывает СВХ/брони/штрафы', html.includes('ns.svhRent > 0') && html.includes('ns.reservedSold > 0') && html.includes('ns.scandalFines > 0'));
}

// 7. Навыки: обработчики и старые сейвы используют единый расчёт.
{
  const resetStart = html.indexOf('      const resetPerks = () => {');
  const resetEnd = html.indexOf('      const currentTheme =', resetStart);
  const reset = html.slice(resetStart, resetEnd);
  ok('skills handler: сброс использует getStarterPerkKey/getSkillResetRefund', reset.includes('getStarterPerkKey(') && reset.includes('getSkillResetRefund('));
  ok('skills handler: сохраняет бесплатный стартовый ранг и очищает остальные', reset.includes('nextPerks[pStarterKey] = 1') && reset.includes('Object.fromEntries(Object.keys(p.perks || {}).map(key => [key, 0]))'));
  ok('skills handler: стоимость сброса подтверждается до списания', reset.includes('if ((Number(livePlayer.cash) || 0) < resetCost)') && reset.includes('cash: (Number(p.cash) || 0) - resetCost'));
  ok('skills UI: кнопка показывает фактический возврат, а не полный spent', html.includes('getSkillResetRefund(player) > 0') && html.includes('вернуть {getSkillResetRefund(player)} очк.'));
  ok('skills loader: старые сейвы считают стартовый ранг через общий helper', html.includes('getStarterPerkAllocated(loadedPerks, loadedSpec)') && html.includes('getStarterPerkAllocated(parsedSave.player.perks, parsedSave.player.specialization)'));
  const buyStart = html.indexOf('      const upgradePerk = (perkKey) => {');
  const buyEnd = html.indexOf('      const resetPerks = () => {', buyStart);
  const buy = html.slice(buyStart, buyEnd);
  ok('skills purchase: ранг проверяется/стоимость списывается/уровень сохраняется в perks', buy.includes('getSkillRankCost(cur + 1)') && buy.includes('pSp < rankCost') && buy.includes('skillPoints: pSp - rankCost') && buy.includes('perks: { ...p.perks, [perkKey]: nextLevel }'));
}

// 8. Динамический изолированный прогон реального advanceTravelTime с заглушками React/транзита.
{
  const travelCode = slice('      const advanceTravelTime = (mins, label = \'\') => {', '      const addTime = (mins, label = \'\') => {');
  const normalCar = { id: 'normal-1', fullName: 'Обычная машина', marketValue: 100000 };
  const reservedCar = { id: 'reserved-1', fullName: 'Забронированная', marketValue: 180000, currentValue: 180000, reservedDeposit: 10000, reservedOffer: 200000, reservedDay: 1, reservedBuyer: 'Иван', buyPrice: 150000, repairSpent: 0 };
  const initialPlayer = {
    day: 1, hour: 23, minute: 0, cash: 300000, debt: 50000, rep: 4.0, subscribers: 100,
    garageTier: 'yard', branches: { home: { isHome: true, capacity: 2 }, remote: { isHome: false, capacity: 2 } },
    svhStorage: [{}], totalProfit: 0, soldCount: 0, bestDealProfit: 0
  };
  const state = {
    player: initialPlayer, garage: [reservedCar, normalCar], deliveries: [],
    pendingScandals: [{ carName: 'Претензия', dueDay: 2, problem: 'pledge', buyerName: 'Пётр' }], bank: []
  };
  const travelCtx = {
    console: { log() {}, warn() {}, error() {} }, Math, Number, Object, Array, Boolean, String, RegExp,
    roundPrice(value) { return Math.round((Number(value) || 0) / 500) * 500; },
    BALANCE_CONFIG: B, pendingScandalsRef: { current: state.pendingScandals },
    getSvhStorageDailyCost: N.getSvhStorageDailyCost, getScandalPenalty: N.getScandalPenalty,
    splitDueScandals: N.splitDueScandals, chargeCashOrDebt: N.chargeCashOrDebt,
    player: initialPlayer, garage: state.garage, deliveries: state.deliveries, pendingScandals: state.pendingScandals,
    playerRef: { current: initialPlayer }, garageRef: { current: state.garage }, deliveriesRef: { current: [] }, branchesRef: { current: initialPlayer.branches },
    setPlayer(fn) { state.player = typeof fn === 'function' ? fn(state.player) : fn; },
    setGarage(v) { state.garage = typeof v === 'function' ? v(state.garage) : v; },
    setDeliveries(v) { state.deliveries = typeof v === 'function' ? v(state.deliveries) : v; },
    setPendingScandals(v) { state.pendingScandals = typeof v === 'function' ? v(state.pendingScandals) : v; },
    addBankRecord(type, desc, amount, category) { state.bank.push({ type, desc, amount, category }); },
    getReservedSalesForNight(garageCars, nextDayNum) {
      return (garageCars || []).filter(car => car.reservedDeposit && Number(car.reservedDay) < Number(nextDayNum)).map(car => {
        const gross = Number(car.reservedOffer) || Number(car.currentValue) || 0;
        const dep = Number(car.reservedDeposit) || 0;
        const baseCost = (Number(car.buyPrice) || 0) + (Number(car.repairSpent) || 0);
        return { car, grossOffer: gross, accounting: { profit: gross - baseCost, finalPayment: gross - dep, grossSale: gross, eggBonus: 0, baseCost }, saleBankPart: gross - dep };
      });
    },
    processCarrierTransitNight(deliveries, garage, player, nextDay) {
      return { bankRecords: [], cashDelta: 0, incidents: [], arrivingDeliveries: [], remainingDeliveries: deliveries, finalGarage: garage };
    },
    processBranchDetailingNight(branches, garage, player) {
      return { bankRecords: [], totalCost: 0, detailingActions: [], updatedGarage: garage };
    }
  };
  vm.createContext(travelCtx);
  vm.runInContext(travelCode + '\nthis.__travel = advanceTravelTime;', travelCtx, { filename: 'travel-handler.js' });
  const summary = travelCtx.__travel(120, 'Прибытие');
  const expectedNet = 300 - (150 + 300 + 80 + 400);
  const expectedCash = 300000 + expectedNet - 3000 + 190000 - 30000;
  ok('travel handler: одна ночь и смена дня/времени', state.player.day === 2 && state.player.hour === 1 && state.player.minute === 0, JSON.stringify({ day: state.player.day, hour: state.player.hour, minute: state.player.minute }));
  ok('travel handler: overnight netFlow и SVH/брони/штраф учтены в кэше', state.player.cash === expectedCash && state.player.debt === 50000, JSON.stringify({ cash: state.player.cash, expectedCash, debt: state.player.debt }));
  ok('travel handler: бонусы и штрафы списаны из банка', state.bank.some(r => r.desc.includes('Аренда СВХ')) && state.bank.some(r => r.category === 'car_sale' && r.amount === 190000) && state.bank.some(r => r.desc.includes('Штраф / претензия') && r.amount === 30000), JSON.stringify(state.bank));
  ok('travel handler: забронированная машина выкуплена и удалена из гаража', state.garage.length === 1 && state.garage[0].id === 'normal-1', JSON.stringify(state.garage.map(c => c.id)));
  ok('travel handler: summary заполнен для UI', summary.nights === 1 && summary.startDay === 1 && summary.endDay === 2 && summary.svhRent === 3000 && summary.reservedSold === 1 && summary.reservedProceeds === 190000 && summary.reservedProfit === 50000 && summary.scandalFines === 30000 && summary.scandalCount === 1, JSON.stringify(summary));
  ok('travel handler: player totals обновлены', state.player.totalProfit === 50000 && state.player.soldCount === 1 && state.player.bestDealProfit === 50000 && Math.abs(state.player.rep - 3.3) < 1e-9, JSON.stringify({ totalProfit: state.player.totalProfit, soldCount: state.player.soldCount, rep: state.player.rep }));
  ok('travel handler: претензия удалена из очереди', state.pendingScandals.length === 0, JSON.stringify(state.pendingScandals));
}

console.log(`\nSTAGE 4 TESTS: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
