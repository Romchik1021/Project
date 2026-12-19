// Этап 5: профильные тесты исправлений ночных/аукционных/броневых и рыночных дефектов.
// Запуск: node scratch/stage5_audit_fixes_test.js (синтетика, без реальных сейвов).
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function slice(startMarker, endMarker) {
  const a = html.indexOf(startMarker);
  const b = html.indexOf(endMarker, a + startMarker.length);
  if (a < 0 || b < 0) throw new Error('markers not found: ' + startMarker.slice(0, 60));
  return html.slice(a, b);
}

let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; return; }
  fail++;
  console.log('FAIL:', name, extra);
}

// 1. Дедупликация претензий по id, а не по полному имени автомобиля.
{
  const code = slice('    function splitDueScandals(scandals, nextDayNum) {', '    function formatCompactNumber(value) {');
  const ctx = { console: { log() {}, warn() {}, error() {} }, Math, Number, Object, Array, Boolean, String, RegExp };
  vm.createContext(ctx);
  vm.runInContext(code + '\nthis.__split = splitDueScandals;', ctx, { filename: 'scandals.js' });
  const split = ctx.__split;
  const sameNameDifferentIds = split([
    { id: 1, carName: 'Lada Granta', dueDay: 2, problem: 'check_taped', buyerName: 'Иван' },
    { id: 2, carName: 'Lada Granta', dueDay: 2, problem: 'check_taped', buyerName: 'Пётр' }
  ], 2);
  ok('scandals: две разные машины с одинаковым fullName обе штрафуются', sameNameDifferentIds.dueScandals.length === 2 && sameNameDifferentIds.remainingScandals.length === 0, JSON.stringify(sameNameDifferentIds));
  const duplicateId = split([{ id: 7, carName: 'A', dueDay: 2, problem: 'pledge' }, { id: 7, carName: 'A', dueDay: 2, problem: 'pledge' }], 2);
  ok('scandals: точный дубль id не штрафуется дважды', duplicateId.dueScandals.length === 1, JSON.stringify(duplicateId));
  const noIdDifferentProblem = split([{ carName: 'A', dueDay: 2, problem: 'pledge' }, { carName: 'A', dueDay: 2, problem: 'check_taped' }], 2);
  ok('scandals: без id разные типы претензий сохраняются', noIdDifferentProblem.dueScandals.length === 2, JSON.stringify(noIdDifferentProblem));
}

// 2. Ночной детейлинг: учитывает цех, пишет repairSpent, не трогает перекрас.
{
  const code = slice('    function processBranchDetailingNight(branches, garage, player) {', '    // Обработка разовой активации локального продвижения авто');
  const ctx = {
    console: { log() {}, warn() {}, error() {} }, Math, Number, Object, Array, Boolean, String, JSON,
    BALANCE_CONFIG: { BRANCHES: { SERVICES: { DETAILER: { costPerCar: 20000, maxCarsPerNight: 1 } } } },
    BODY_ZONE_LABELS: { door_fl: 'Передняя левая дверь', door_fr: 'Передняя правая дверь' },
    roundPrice(v) { return Math.round((Number(v) || 0) / 500) * 500; },
    getCarMarketEstimate() { return { estimate: 1000000 }; },
    syncCarPriceAfterRepair(car) { return car; }
  };
  vm.createContext(ctx);
  vm.runInContext(code + '\nthis.__det = processBranchDetailingNight;', ctx, { filename: 'detailing.js' });
  const det = ctx.__det;
  const branches = { b1: { id: 'b1', cityName: 'Москва', autoDetailing: true } };
  const makeCar = (id, repairSpent = 0) => ({
    id, fullName: id, currentValue: 1000000, marketValue: 1000000, buyPrice: 500000, repairSpent,
    branchId: 'b1', logisticsStatus: 'at_branch',
    bodyParts: {
      door_fl: { id: 'door_fl', name: 'Передняя левая дверь', status: 'scratch', thickness: 120, cost: 0 },
      door_fr: { id: 'door_fr', name: 'Передняя правая дверь', status: 'scratch', thickness: 300, cost: 0 }
    },
    knownDefects: ['door_fl']
  });
  const car = makeCar('car-1');
  const r = det(branches, [car], { cash: 50000, equipment: { garageTier: 1 }, level: 5 });
  ok('detailing: скидка цеха 1 применена (20000→15000)', r.totalCost === 15000 && r.remainingCash === 35000 && r.detailingActions.length === 1, JSON.stringify({ cost: r.totalCost, cash: r.remainingCash, actions: r.detailingActions }));
  ok('detailing: стоимость работы учтена в repairSpent автомобиля', r.updatedGarage[0].repairSpent === 15000, r.updatedGarage[0].repairSpent);
  ok('detailing: полируется только тонкая царапина, перекрас 300 мкм остаётся', r.updatedGarage[0].bodyParts.door_fl.status === 'factory' && r.updatedGarage[0].bodyParts.door_fr.status === 'scratch' && r.updatedGarage[0].bodyParts.door_fr.thickness === 300, JSON.stringify(r.updatedGarage[0].bodyParts));
  const repaintOnly = makeCar('car-2');
  repaintOnly.bodyParts = { door_fr: { id: 'door_fr', status: 'scratch', thickness: 300, cost: 0 } };
  repaintOnly.knownDefects = ['door_fr'];
  const r2 = det(branches, [repaintOnly], { cash: 50000, equipment: { garageTier: 1 }, level: 5 });
  ok('detailing: при только перекрасе ночная полировка не списывает деньги', r2.totalCost === 0 && r2.detailingActions.length === 0 && r2.remainingCash === 50000 && r2.updatedGarage[0].repairSpent === 0, JSON.stringify({ totalCost: r2.totalCost, remainingCash: r2.remainingCash, repairSpent: r2.updatedGarage[0].repairSpent }));
  const topTier = det(branches, [makeCar('car-3')], { cash: 50000, equipment: { garageTier: 2 }, level: 5 });
  ok('detailing: цех 2+ даёт скидку 50%', topTier.totalCost === 10000 && topTier.remainingCash === 40000, JSON.stringify({ totalCost: topTier.totalCost, remainingCash: topTier.remainingCash }));
}

// 3. Интеграционные проверки подтверждённых исправлений по исходникам.
{
  const claimAuction = slice('      function claimAuctionCarToGarage(car) {', '      const [isInstantSelling, setIsInstantSelling] = useState(false);');
  ok('auction claim: в гараж копируется isSold:false', claimAuction.includes('{ ...car, isSold: false, isOwned: true, pricingModel:') && !claimAuction.includes('withLogisticsDefaults({ ...car, isOwned: true'));
  ok('auction result: открытие окна возвращает неполученный авто, ✕ его не стирает', html.includes('if (garageAuctionResult?.car) {') && html.includes('if (!garageAuctionResult?.car) setGarageAuctionResult(null);') && html.includes("setGarageAuctionStep('result');"));
  ok('media_star: сохранённая ачивка больше не стирается при подписчиках <1000', !html.includes("sanitizedAchievements.filter(id => id !== 'media_star')") && html.includes("const sanitizedAchievements = p.player.unlockedAchievements || [];"));
  ok('reservation: listing/buyer_call запрещены при активной брони', html.includes("if (car.reservedDeposit && ['contract_deal', 'part_out', 'scrap', 'listing', 'buyer_call'].includes(actionType))"));
  ok('buyer call: specificCar перечитывается из живого гаража и проверяется на бронь/продажу', html.includes('currentGarage.filter(c => c && c.id === specificCar.id)') && html.includes('c.isListed && !c.isSold && !c.reservedDeposit'));
  const acceptSale = slice('      const acceptIncomingCallFinal = () => {', '      const filteredBankHistory = useMemo');
  ok('buyer sale: расчёт идёт по живому targetCar, а не по снимку incomingCall.car', acceptSale.includes('const { buyer, currentOffer } = incomingCall;') && acceptSale.includes('const car = targetCar;') && !acceptSale.includes('const { car, buyer, currentOffer } = incomingCall;'));
  const acceptDeposit = slice('      const acceptBuyerDeposit = () => {', '      const cancelBuyerReservation = (carId) => {');
  ok('buyer deposit: проверяет offersDeposit и живой targetCar', acceptDeposit.includes('if (incomingCall.offersDeposit !== true) return;') && acceptDeposit.includes('garageRef.current || garage || []).find(c => c.id === incomingCall.car?.id') && acceptDeposit.includes('targetCar.isSold'));
  ok('travel: выкуп брони даёт репутацию как при сне', html.includes('rep: Math.min(5.0, repNow + 0.1 * summary.reservedSold),'));
  const detailing = html.slice(html.indexOf('function processBranchDetailingNight(branches, garage, player) {'), html.indexOf('// Обработка разовой активации локального продвижения авто'));
  ok('detailing: call-sites передают equipment, функция пишет repairSpent и синхронизирует цену', html.includes('{ cash: cashAfterTransit, equipment: lp.equipment || {}, level: Number(lp.level) || 1 }') && html.includes('{ cash: postTransitCash, equipment: (playerRef.current || player).equipment || {}, level:') && detailing.includes('car.repairSpent = (Number(car.repairSpent) || 0) + jobCost;') && detailing.includes('syncCarPriceAfterRepair(car, Number(player?.level) || 1)'));
  ok('reserve deposit: заблокированный лот не принимает задаток, а внесённый задаток защищает от ротации', html.includes('if (targetCar.isBlocked) {') && html.includes("showPush('Продавец заблокировал лот'") && html.includes('let remaining = prev.filter(c => c.isDepositPaid || (!c.isBlocked && Math.random() > 0.20));'));
  ok('phoenix_car: проверяются реальные флаги mods.elmCleared/checkTaped', html.includes('car.hasRealRepair === true && !car.mods?.elmCleared && !car.mods?.checkTaped'));
  ok('starter quest: завершённая награда не скрывается из-за уровня 3', html.includes("((player.level || 1) >= 3 && !(player.starterQuests?.isCompleted || (player.starterQuests?.step1Completed && player.starterQuests?.step2Completed && player.starterQuests?.step3Completed)))"));
  ok('container cooldown: ночь не добавляет 8-й день после второго бокса', html.includes('if (existingUntil >= nextD + 6) return p;'));
  ok('container round: повторное открытие продолжает оплаченный sequential_turns', html.includes("containerAuction.phase === 'sequential_turns'") && html.includes('setContainerAuction(prev => ({ ...prev, isOpen: true, travelPromptModal: false }));'));
  ok('container reward: ✕ и «К остальным боксам» не теряют авто при полном гараже', html.includes('Сначала заберите автомобиль в гараж или продайте его перекупам в порту.') && html.includes('Освободите место или сдайте автомобиль перекупам в порту.'));
  ok('bargain parser: числа без оффер-контекста и проценты без скидки не меняют цену', html.includes('const numericOnlyOffer =') && html.includes('const pctIntent =') && html.includes('parsedPct && parsedPct > 0 && pctIntent'));
  ok('bargain parser: отрицание «не согласен» не считается согласием', html.includes("lowerText.includes('согласен') && !/не\\s+согласен/.test(lowerText)"));
}

console.log(`\nSTAGE 5 AUDIT TESTS: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
