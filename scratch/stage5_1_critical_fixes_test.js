// Этап 5.1: критические исправления — двойные действия, звонки, аукцион, СВХ, SAF.
// Синтетические VM-тесты реальных функций из index.html/App.tsx + статические проверки нативного контракта.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const esbuild = require('esbuild');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const appTsx = fs.readFileSync(path.join(ROOT, 'App.tsx'), 'utf8');
const kt = fs.readFileSync(path.join(ROOT, 'android/app/src/main/java/com/baryga/game/SaveTransferModule.kt'), 'utf8');

function extract(startMarker, endMarker, source = html) {
  const a = source.indexOf(startMarker);
  const b = source.indexOf(endMarker, a + startMarker.length);
  if (a < 0 || b < 0) throw new Error('markers not found: ' + startMarker.slice(0, 70));
  return source.slice(a, b);
}
let pass = 0, fail = 0;
function ok(name, cond, extra = '') {
  if (cond) { pass++; return; }
  fail++;
  console.log('FAIL:', name, extra);
}
function makeTimers() {
  let now = 0, seq = 1;
  const timers = new Map();
  const setTimeoutFn = (fn, delay = 0) => {
    const id = seq++;
    timers.set(id, { fn, at: now + Math.max(0, Number(delay) || 0) });
    return id;
  };
  const clearTimeoutFn = (id) => { timers.delete(id); };
  const advance = (ms) => {
    const target = now + ms;
    let guard = 0;
    for (;;) {
      let next = null;
      for (const [id, t] of timers) {
        if (t.at <= target && (!next || t.at < next.t.at)) next = { id, t };
      }
      if (!next) break;
      timers.delete(next.id);
      now = next.t.at;
      next.t.fn();
      if (++guard > 500) throw new Error('timer loop');
    }
    now = target;
  };
  return { setTimeout: setTimeoutFn, clearTimeout: clearTimeoutFn, advance, timers, get pending() { return timers.size; } };
}
function makeLock() {
  const timers = makeTimers();
  const ref = { current: false };
  const ctx = { isActionProcessingRef: ref, setTimeout: timers.setTimeout, clearTimeout: timers.clearTimeout, Math, Number, Object, Boolean };
  vm.createContext(ctx);
  const code = extract('      const tryAcquireActionLock = (cooldownMs = 350) => {', '      const achievementClaimedRef = useRef');
  vm.runInContext(code + '\nthis.__lock = tryAcquireActionLock;', ctx, { filename: 'action-lock.js' });
  return { tryLock: ctx.__lock, advance: timers.advance, timers, ref };
}
function runVMFn(code, exportName, ctx, fileName = 'snippet.js') {
  vm.createContext(ctx);
  vm.runInContext(code + `\nthis.${exportName} = ${exportName};`, ctx, { filename: fileName });
  return ctx[exportName];
}

// ── 1. tryAcquireActionLock: освобождается по таймеру, в том числе после ошибки ──
{
  const lock = makeLock();
  ok('lock: первый вход разрешён', lock.tryLock(400) === true && lock.ref.current === true);
  ok('lock: повторный вход во время cooldown запрещён', lock.tryLock(400) === false);
  lock.advance(399);
  ok('lock: до истечения cooldown всё ещё занят', lock.tryLock(400) === false);
  lock.advance(1);
  ok('lock: после cooldown освобождён для следующего действия', lock.tryLock(400) === true);
}

// ── 2. buyEquipment: двойной вызов, ошибка, повторная легальная покупка ──
{
  const lock = makeLock();
  const state = { player: { cash: 100000, balance: 100000, level: 5, equipment: { garageTier: 0 } } };
  const bank = [], pushes = [], ach = [];
  let xp = 0;
  const ctx = {
    player: state.player, playerRef: { current: state.player }, tryAcquireActionLock: lock.tryLock,
    EQUIP_PRICES: { garageTier: { 1: 30000, 2: 60000 }, gaugeTier: { 1: 30000 } },
    sfx: { playCash() { } }, showPush(t, m) { pushes.push([t, m]); }, addBankRecord(t, title, amount, cat) { bank.push({ t, title, amount, cat }); },
    addXP(n) { xp += n; }, checkAchievements(...a) { ach.push(a); },
    setPlayer(fn) { const next = typeof fn === 'function' ? fn(state.player) : fn; if (next !== state.player) { state.player = next; ctx.player = next; ctx.playerRef.current = next; } },
    Math, Number, Object, Array, Boolean, String
  };
  const fn = runVMFn(extract('      const buyEquipment = (lineKey, targetTier, cost, minLvl, equipTitle) => {', '      const checkDBCar = (tier) => {'), 'buyEquipment', ctx);
  fn('garageTier', 1, 30000, 5, 'Подъёмник');
  fn('garageTier', 1, 30000, 5, 'Подъёмник');
  ok('buyEquipment: два быстрых вызова списывают один раз', state.player.cash === 70000 && state.player.equipment.garageTier === 1 && bank.length === 1 && xp === 50 && pushes.filter(p => p[0] === 'Оснащение куплено!').length === 1, JSON.stringify({ cash: state.player.cash, bank: bank.length, xp, pushes }));
  lock.advance(400);
  fn('garageTier', 2, 60000, 5, 'Подъёмник PRO');
  ok('buyEquipment: после cooldown легальная следующая покупка проходит', state.player.cash === 25000 && state.player.equipment.garageTier === 2 && bank.length === 2 && xp === 100, JSON.stringify({ cash: state.player.cash, eq: state.player.equipment, bank: bank.length, xp }));
  lock.advance(400);
  fn('gaugeTier', 1, 30000, 5, 'Толщиномер');
  ok('buyEquipment: ошибка «мало денег» не списывает и не начисляет XP', state.player.cash === 25000 && (state.player.equipment.gaugeTier || 0) === 0 && bank.length === 2 && xp === 100, JSON.stringify({ cash: state.player.cash, eq: state.player.equipment, bank: bank.length, xp }));
  lock.advance(400);
  state.player = { ...state.player, cash: 50000 }; ctx.player = state.player; ctx.playerRef.current = state.player;
  fn('gaugeTier', 1, 30000, 5, 'Толщиномер');
  ok('buyEquipment: после ошибки блокировка освобождена и покупка проходит', state.player.cash === 20000 && state.player.equipment.gaugeTier === 1 && bank.length === 3 && xp === 150, JSON.stringify({ cash: state.player.cash, eq: state.player.equipment, bank: bank.length, xp }));
}

// ── 3. refreshContracts ──
{
  const lock = makeLock();
  const state = { player: { cash: 10000, day: 2, level: 5, contractRerollDay: 0, contractRerollCount: 0 } };
  const bank = [], pushes = []; let generated = 0;
  const ctx = {
    player: state.player, playerRef: { current: state.player }, tryAcquireActionLock: lock.tryLock,
    showPush(t, m) { pushes.push([t, m]); }, sfx: { playTap() { } }, setContracts() { generated++; },
    generateContractData: () => ({}), addBankRecord(t, title, amount, cat) { bank.push({ t, title, amount, cat }); },
    setPlayer(fn) { const next = typeof fn === 'function' ? fn(state.player) : fn; if (next !== state.player) { state.player = next; ctx.player = next; ctx.playerRef.current = next; } },
    Math, Number, Object, Array, Boolean, String
  };
  const fn = runVMFn(extract('      const refreshContracts = () => {', '      const findContractCarOnMarket = (searchTarget) => {'), 'refreshContracts', ctx);
  fn(); fn();
  ok('refreshContracts: два быстрых вызова — одни 3000 ₽ и один реролл', state.player.cash === 7000 && state.player.contractRerollCount === 1 && generated === 1 && bank.length === 1, JSON.stringify({ p: state.player, generated, bank: bank.length }));
  lock.advance(400); fn();
  ok('refreshContracts: после cooldown второй легальный реролл проходит', state.player.cash === 4000 && state.player.contractRerollCount === 2 && generated === 2 && bank.length === 2, JSON.stringify({ p: state.player, generated, bank: bank.length }));
  lock.advance(400); fn();
  ok('refreshContracts: дневной лимит 2/2 не списывает деньги', state.player.cash === 4000 && state.player.contractRerollCount === 2 && generated === 2 && bank.length === 2, JSON.stringify({ p: state.player, generated }));
  lock.advance(400);
  state.player = { ...state.player, cash: 1000, day: 3, contractRerollDay: 3, contractRerollCount: 0 }; ctx.player = state.player; ctx.playerRef.current = state.player;
  fn();
  ok('refreshContracts: ошибка «мало денег» не меняет состояние', state.player.cash === 1000 && state.player.contractRerollCount === 0 && generated === 2 && bank.length === 2, JSON.stringify({ p: state.player, generated }));
  lock.advance(400);
  state.player = { ...state.player, cash: 4000 }; ctx.player = state.player; ctx.playerRef.current = state.player;
  fn();
  ok('refreshContracts: после ошибки и cooldown реролл снова доступен', state.player.cash === 1000 && state.player.contractRerollCount === 1 && generated === 3 && bank.length === 3, JSON.stringify({ p: state.player, generated }));
}

// ── 4. upgradePerk ──
{
  const lock = makeLock();
  const state = { player: { skillPoints: 4, perks: { eye: 0 }, level: 5 } };
  const pushes = [], ach = [];
  const ctx = {
    player: state.player, playerRef: { current: state.player }, tryAcquireActionLock: lock.tryLock,
    SKILLS_DB: [{ key: 'eye', maxLevel: 5 }], getSkillRankCost: () => 1,
    showPush(t, m) { pushes.push([t, m]); }, sfx: { playCash() { } }, checkAchievements(...a) { ach.push(a); },
    setPlayer(fn) { const next = typeof fn === 'function' ? fn(state.player) : fn; if (next !== state.player) { state.player = next; ctx.player = next; ctx.playerRef.current = next; } },
    Math, Number, Object, Array, Boolean, String
  };
  const fn = runVMFn(extract('      const upgradePerk = (perkKey) => {', '      const resetPerks = () => {'), 'upgradePerk', ctx);
  fn('eye'); fn('eye');
  ok('upgradePerk: два быстрых вызова повышают ранг и тратят SP один раз', state.player.perks.eye === 1 && state.player.skillPoints === 3 && pushes.filter(p => p[0] === 'Навык улучшен!').length === 1, JSON.stringify(state.player));
  lock.advance(400); fn('eye');
  ok('upgradePerk: после cooldown следующий ранг покупается штатно', state.player.perks.eye === 2 && state.player.skillPoints === 2, JSON.stringify(state.player));
  lock.advance(400);
  state.player = { ...state.player, skillPoints: 0 }; ctx.player = state.player; ctx.playerRef.current = state.player;
  fn('eye');
  ok('upgradePerk: недостаток SP не меняет ранг', state.player.perks.eye === 2 && state.player.skillPoints === 0);
  lock.advance(400);
  state.player = { ...state.player, skillPoints: 5 }; ctx.player = state.player; ctx.playerRef.current = state.player;
  fn('eye');
  ok('upgradePerk: после ошибки и cooldown повышение снова работает', state.player.perks.eye === 3 && state.player.skillPoints === 4, JSON.stringify(state.player));
}

// ── 5. resetPerks ──
{
  const lock = makeLock();
  const state = { player: { cash: 1000000, skillPoints: 0, perks: { mechanic: 2, media: 1 }, specialization: 'mechanic', day: 1 }, garage: [] };
  const bank = [], pushes = [];
  const ctx = {
    player: state.player, playerRef: { current: state.player }, garage: [], garageRef: { current: [] }, tryAcquireActionLock: lock.tryLock,
    getStarterPerkKey: (perks) => (Number(perks.mechanic) || 0) > 0 ? 'mechanic' : null,
    getSkillResetRefund: (p) => Math.max(0, ((Number(p.perks?.mechanic) || 0) + (Number(p.perks?.media) || 0)) - 1),
    roundPrice: (v) => Math.round((Number(v) || 0) / 500) * 500,
    sfx: { playCash() { }, playBuzzer() { } }, showPush(t, m) { pushes.push([t, m]); }, addBankRecord(t, title, amount, cat) { bank.push({ t, title, amount, cat }); },
    setPlayer(fn) { const next = typeof fn === 'function' ? fn(state.player) : fn; if (next !== state.player) { state.player = next; ctx.player = next; ctx.playerRef.current = next; } },
    Math, Number, Object, Array, Boolean, String
  };
  const fn = runVMFn(extract('      const resetPerks = () => {', '      const currentTheme = settings.theme ==='), 'resetPerks', ctx);
  fn(); fn();
  ok('resetPerks: два быстрых вызова списывают один раз и возвращают SP один раз', state.player.cash === 900000 && state.player.skillPoints === 2 && state.player.perks.mechanic === 1 && state.player.perks.media === 0 && bank.length === 1 && pushes.filter(p => p[0] === 'Навыки сброшены!').length === 1, JSON.stringify({ p: state.player, bank: bank.length, pushes }));
  lock.advance(400);
  fn();
  ok('resetPerks: после сброса стартовый ранг сохранён, повторный сброс без лишней траты', state.player.cash === 900000 && state.player.skillPoints === 2 && state.player.perks.mechanic === 1, JSON.stringify(state.player));
  lock.advance(400);
  state.player = { ...state.player, perks: { mechanic: 1, media: 1 } }; ctx.player = state.player; ctx.playerRef.current = state.player;
  fn();
  ok('resetPerks: после cooldown легальный следующий сброс проходит', state.player.cash === 805000 && state.player.skillPoints === 3 && state.player.perks.mechanic === 1 && state.player.perks.media === 0 && bank.length === 2, JSON.stringify({ p: state.player, bank: bank.length }));
}

// ── 6. handleRepayLoan ──
{
  const lock = makeLock();
  const state = { player: { cash: 50000, debt: 10000, bankLoan: 10000, day: 1 } };
  const bank = [], pushes = []; let persisted = 0;
  const ctx = {
    player: state.player, playerRef: { current: state.player }, tryAcquireActionLock: lock.tryLock,
    sfx: { playCash() { } }, showPush(t, m) { pushes.push([t, m]); }, addBankRecord(t, title, amount, cat) { bank.push({ t, title, amount, cat }); },
    persistSoon() { persisted++; },
    setPlayer(fn) { const next = typeof fn === 'function' ? fn(state.player) : fn; if (next !== state.player) { state.player = next; ctx.player = next; ctx.playerRef.current = next; } },
    Math, Number, Object, Array, Boolean, String
  };
  const fn = runVMFn(extract('      const handleRepayLoan = () => {', '      const handleExecuteFullReset = () => {'), 'handleRepayLoan', ctx);
  fn(); fn();
  ok('handleRepayLoan: два быстрых вызова списывают долг один раз', state.player.cash === 40000 && state.player.debt === 0 && state.player.bankLoan === 0 && bank.length === 1 && persisted === 1, JSON.stringify({ p: state.player, bank: bank.length }));
  lock.advance(400); fn();
  ok('handleRepayLoan: повторный вызов после погашения ничего не делает', state.player.cash === 40000 && bank.length === 1, JSON.stringify(state.player));
  lock.advance(400);
  state.player = { ...state.player, cash: 5000, debt: 10000, bankLoan: 10000 }; ctx.player = state.player; ctx.playerRef.current = state.player;
  fn();
  ok('handleRepayLoan: недостаток средств не меняет долг и деньги', state.player.cash === 5000 && state.player.debt === 10000 && bank.length === 1, JSON.stringify(state.player));
  lock.advance(400);
  state.player = { ...state.player, cash: 20000 }; ctx.player = state.player; ctx.playerRef.current = state.player;
  fn();
  ok('handleRepayLoan: после ошибки и cooldown погашение проходит', state.player.cash === 10000 && state.player.debt === 0 && state.player.bankLoan === 0 && bank.length === 2, JSON.stringify({ p: state.player, bank: bank.length }));
}

// ── 7. claimCarFromSvh: вместимость домашнего гаража, привязка, дубли, lock ──
{
  const lock = makeLock();
  const homeBranch = { id: 'branch_home_msk', cityId: 'msk', cityName: 'Москва', isHome: true, capacity: 1 };
  const portBranch = { id: 'branch_vld', cityId: 'vld', cityName: 'Владивосток', isHome: false, capacity: 1 };
  const branches = { branch_home_msk: homeBranch, branch_vld: portBranch };
  const state = { player: null, garage: [], selected: null };
  const pushes = [];
  function sync() { ctx.player = state.player; ctx.playerRef.current = state.player; ctx.garage = state.garage; ctx.garageRef.current = state.garage; }
  const ctx = {
    tryAcquireActionLock: lock.tryLock, branchesRef: { current: branches }, deliveriesRef: { current: [] },
    playerRef: { current: state.player }, garageRef: { current: state.garage }, garage: state.garage, player: state.player,
    sfx: { playCash() { }, playBuzzer() { } }, showPush(t, m) { pushes.push([t, m]); },
    getHomeBranchInfo: () => ({ homeBranchId: 'branch_home_msk', homeCityName: 'Москва' }),
    hasFreeGarageSlotForPurchase: (playerLike, garageLike, branchesLike, targetCity) => {
      const branch = targetCity === 'Москва' ? homeBranch : portBranch;
      return garageLike.filter(c => c.branchId === branch.id && !c.isSold).length < branch.capacity;
    },
    getBranchOccupancy: (garageLike, branchId) => garageLike.filter(c => c.branchId === branchId && !c.isSold).length,
    withLogisticsDefaults: (car, playerLike, homeBranchId, branchesLike) => {
      // Имитация ключевой части реального helper: без явного currentCity/branchId авто ушло бы в портовый филиал.
      const carCity = car.currentCity || 'Москва';
      const localBranch = carCity === 'Москва' ? homeBranchId : (car.branchId || 'branch_vld');
      const isHome = carCity === 'Москва';
      return { ...car, branchId: car.branchId || localBranch, logisticsStatus: isHome ? 'at_branch' : 'at_seller_lot', currentCity: carCity };
    },
    setPlayer(fn) { const next = typeof fn === 'function' ? fn(state.player) : fn; if (next !== state.player) { state.player = next; sync(); } },
    setGarage(fn) { const next = typeof fn === 'function' ? fn(state.garage) : fn; if (next !== state.garage) { state.garage = next; sync(); } },
    setSelectedGarageCarId(id) { state.selected = id; },
    Math, Number, Object, Array, Boolean, String
  };
  const fn = runVMFn(extract('      function claimCarFromSvh(carId) {', '      function sellCarFromSvh(carId) {'), 'claimCarFromSvh', ctx);
  const makeSvhCar = (id) => ({ id, fullName: 'СВХ ' + id, currentCity: 'Владивосток', branchId: 'branch_vld', isOwned: false, pricingModel: 2 });
  // A. Домашний гараж полон, портовый свободен: выкуп должен отказать.
  state.garage = [{ id: 'own-home', branchId: 'branch_home_msk', isSold: false }];
  state.player = { homeCity: 'Москва', city: 'Москва', currentCity: 'Владивосток', garageCapacity: 1, svhStorage: [makeSvhCar('svh-1')] };
  sync(); pushes.length = 0;
  fn('svh-1');
  ok('claimCarFromSvh: при полном домашнем гараже отказ, авто остаётся на СВХ', state.player.svhStorage.some(c => c.id === 'svh-1') && state.garage.length === 1 && pushes.some(p => p[0] === 'Гараж полон!'), JSON.stringify({ svh: state.player.svhStorage.length, garage: state.garage.length, pushes }));
  lock.advance(400);
  // B. Домашний свободен, портовый заполнен: авто должно уйти в домашний, а не в переполненный портовый.
  state.garage = [{ id: 'port-car', branchId: 'branch_vld', isSold: false }];
  state.player = { ...state.player, svhStorage: [makeSvhCar('svh-1')] }; sync(); pushes.length = 0;
  fn('svh-1');
  const moved = state.garage.find(c => c.id === 'svh-1');
  ok('claimCarFromSvh: выкуп проверяет домашний гараж и привязывает авто к домашнему филиалу', Boolean(moved) && moved.branchId === 'branch_home_msk' && moved.currentCity === 'Москва' && moved.logisticsStatus === 'at_branch' && state.player.svhStorage.length === 0 && state.garage.filter(c => c.id === 'svh-1').length === 1, JSON.stringify({ garage: state.garage, svh: state.player.svhStorage }));
  lock.advance(400);
  // C. Гонка: два синхронных вызова и дубликат id не создают второй автомобиль.
  state.garage = [{ id: 'port-car', branchId: 'branch_vld', isSold: false }];
  state.player = { ...state.player, svhStorage: [makeSvhCar('svh-2')] }; sync(); pushes.length = 0;
  fn('svh-2'); fn('svh-2');
  ok('claimCarFromSvh: два быстрых вызова добавляют авто один раз', state.garage.filter(c => c.id === 'svh-2').length === 1 && state.player.svhStorage.length === 0 && state.garage.filter(c => c.id === 'svh-2')[0].branchId === 'branch_home_msk', JSON.stringify({ garage: state.garage, svh: state.player.svhStorage }));
  lock.advance(400);
  state.player = { ...state.player, svhStorage: [{ ...makeSvhCar('svh-2'), isOwned: false }] }; sync(); pushes.length = 0;
  fn('svh-2');
  ok('claimCarFromSvh: если авто уже в гараже, дубликат не создаётся и СВХ очищается', state.garage.filter(c => c.id === 'svh-2').length === 1 && state.player.svhStorage.length === 0 && pushes.some(p => p[0] === 'Автомобиль уже в гараже'), JSON.stringify({ garage: state.garage, svh: state.player.svhStorage, pushes }));
  lock.advance(400);
  // D. Следующая легальная операция после cooldown.
  state.garage = [{ id: 'port-car', branchId: 'branch_vld', isSold: false }];
  state.player = { ...state.player, svhStorage: [makeSvhCar('svh-3')] }; sync();
  fn('svh-3');
  ok('claimCarFromSvh: следующая легальная операция после cooldown проходит', state.garage.some(c => c.id === 'svh-3' && c.branchId === 'branch_home_msk') && state.player.svhStorage.length === 0);
}

// ── 8. Жизненный цикл звонков: ID, автозвонок vs турбо, пропущенный, rejected ──
{
  const timers = makeTimers();
  const garage = [];
  const marketCars = [];
  const pushLog = [];
  const state = { incomingCall: null };
  const incomingCallRef = { current: null };
  const incomingCallTimerRef = { current: null };
  const incomingCallCloseTimerRef = { current: null };
  const nextCallScheduleTimerRef = { current: null };
  const incomingCallSeqRef = { current: 0 };
  const player = { level: 5, hasCompletedIntro: true, cash: 500000 };
  const ctx = {
    useCallback: (fn) => fn, Math: Object.assign(Object.create(Math), { random: () => 0 }), Number, Object, Array, Boolean, String, Date,
    setTimeout: timers.setTimeout, clearTimeout: timers.clearTimeout,
    incomingCallRef, incomingCallTimerRef, incomingCallCloseTimerRef, nextCallScheduleTimerRef, incomingCallSeqRef,
    adPausedRef: { current: false }, activeApp: 'garage', activeInspectingPart: null, paintGame: null, diagnosticGame: null, tutorialActive: false,
    player, playerRef: { current: player }, garageRef: { current: garage }, incomingCall: null,
    sfx: { stopRev() { }, stopRingtone() { }, playPhoneRing() { }, playTap() { }, playCash() { }, playBuzzer() { }, playSuccess() { } },
    showPush(t, m) { pushLog.push([t, m]); },
    setIncomingCall(v) { state.incomingCall = typeof v === 'function' ? v(state.incomingCall) : v; incomingCallRef.current = state.incomingCall; },
    setMarketCars(fn) { marketCars.splice(0, marketCars.length, ...(fn(marketCars) || [])); },
    setGarage(fn) { garage.splice(0, garage.length, ...(fn(garage) || [])); },
    getCarMarketEstimate: (car) => ({ estimate: Number(car.customSellingPrice) || 500000 }),
    getMarkupAnalysis: () => ({ maxAllowedRub: 1000000, marketDiffPct: 0, pct: 10 }),
    getHighTierSaleDiscount: () => 1,
    roundPrice: (v) => Math.round((Number(v) || 0) / 500) * 500,
    canPerformCarAction: () => ({ allowed: true, reason: null })
  };
  vm.createContext(ctx);
  const dismissCode = extract('      const dismissIncomingCall = useCallback((expectedCallId = null) => {', '      const handleAnswerIncomingCall = useCallback', html);
  const triggerCode = extract('      const triggerBuyerCallForCar = (specificCar = null) => {', '      const addBankRecord = (type, title', html);
  vm.runInContext(dismissCode + '\n' + triggerCode + '\nthis.__dismiss = dismissIncomingCall; this.__trigger = triggerBuyerCallForCar;', ctx, { filename: 'call-lifecycle.js' });
  const dismiss = ctx.__dismiss, trigger = ctx.__trigger;
  const carA = { id: 'car-a', fullName: 'Машина A', tier: 'budget', isListed: true, customSellingPrice: 500000, currentValue: 500000, buyPrice: 300000, repairSpent: 0, drive: 'FWD', rejectedBuyers: [] };
  garage.push(carA); marketCars.push(carA);
  const started = trigger(carA);
  const callA = state.incomingCall;
  ok('calls: новый звонок получает уникальный callId', started === true && Boolean(callA) && typeof callA.callId === 'string' && callA.callId.length > 5, JSON.stringify(callA && { callId: callA.callId }));
  ok('calls: активный звонок не перезаписывается повторным/автозвонком', trigger(carA) === false && state.incomingCall === callA && incomingCallRef.current === callA);
  const timerA = timers.timers.get(incomingCallTimerRef.current);
  ok('calls: таймер пропущенного звонка зарегистрирован', Boolean(timerA));
  // Старый таймер звонка A после закрытия A и создания звонка B не должен закрыть B.
  const oldCallACallback = timerA.fn;
  dismiss(callA.callId);
  const callDismissResult = dismiss(callA.callId);
  ok('calls: пропущенный/отклонённый звонок пишет покупателя в rejectedBuyers', callDismissResult === false || callDismissResult === true ? garage.find(c => c.id === 'car-a').rejectedBuyers.includes(callA.buyer.name) && pushLog.some(p => String(p[0]).includes('Пропущенный вызов')) : false, JSON.stringify({ rejected: garage.find(c => c.id === 'car-a').rejectedBuyers, pushLog }));
  const carB = { ...carA, id: 'car-b', fullName: 'Машина B', rejectedBuyers: [] };
  garage.push(carB);
  const startedB = trigger(carB);
  const callB = state.incomingCall;
  ok('calls: после закрытия A можно создать новый звонок B', startedB === true && Boolean(callB) && callB.callId !== callA.callId && callB.car.id === 'car-b', JSON.stringify(callB && { callId: callB.callId, car: callB.car.id }));
  oldCallACallback();
  ok('calls: устаревший таймер A не закрывает и не меняет звонок B', state.incomingCall === callB && incomingCallRef.current === callB && callB.callId === state.incomingCall.callId);
  const staleDismiss = dismiss(callA.callId);
  ok('calls: dismiss со старым callId игнорируется', staleDismiss === false && state.incomingCall === callB && incomingCallRef.current === callB);
  // Пропущенный звонок по таймеру: тот же путь, что и явный отказ (rejectedBuyers + push).
  timers.advance(28000);
  ok('calls: таймер 28с закрывает актуальный звонок и записывает покупателя в rejectedBuyers', state.incomingCall === null && incomingCallRef.current === null && garage.find(c => c.id === 'car-b').rejectedBuyers.includes(callB.buyer.name) && pushLog.filter(p => String(p[0]).includes('Пропущенный вызов')).length >= 2, JSON.stringify({ state: state.incomingCall, rejected: garage.find(c => c.id === 'car-b').rejectedBuyers, pushLog }));
  ok('calls: после пропущенного таймера не остаётся висящего таймера звонка', incomingCallTimerRef.current === null && incomingCallCloseTimerRef.current === null);
  // Fallback-пул не предлагает уже отклонённых reseller/pro.
  const carC = { ...carA, id: 'car-c', fullName: 'Машина C', tier: 'unknown-tier', rejectedBuyers: ['Марат (Региональный перекуп)', 'Павел (Автоподборщик под ключ)', 'Валерий (Ценитель / Педант)'] };
  garage.push(carC);
  const rejectedFallback = trigger(carC);
  ok('calls: fallback-пул не выбирает отклонённых покупателей', rejectedFallback === false && state.incomingCall === null, JSON.stringify({ rejectedFallback, call: state.incomingCall && state.incomingCall.buyer && state.incomingCall.buyer.name }));
  const carD = { ...carA, id: 'car-d', fullName: 'Машина D', tier: 'unknown-tier', rejectedBuyers: [] };
  garage.push(carD);
  const okFallback = trigger(carD);
  ok('calls: при пустом основном пуле fallback всё ещё работает для неотклонённых', okFallback === true && state.incomingCall && state.incomingCall.car.id === 'car-d' && ['reseller', 'pro'].includes(state.incomingCall.buyer.type), JSON.stringify({ okFallback, buyer: state.incomingCall && state.incomingCall.buyer }));
  ok('calls: таймер 2.5с не anonymously закрывает новый звонок и хранится в ref', html.includes('incomingCallCloseTimerRef.current = setTimeout(() => {') && html.includes('!prev || prev.callId !== endedCallId ? prev : null') && !html.includes('setTimeout(() => setIncomingCall(null), 2500)'));
  ok('calls: автозвонок хранит оба таймера в nextCallScheduleTimerRef и очищает предыдущий', html.includes('nextCallScheduleTimerRef.current = setTimeout(() => {') && html.includes('triggerBuyerCallForCar(pick.car);') && html.includes('if (nextCallScheduleTimerRef.current) clearTimeout(nextCallScheduleTimerRef.current);'));
}

// ── 9. handleTurboFallback: не списывает деньги, если звонок не создан ──
{
  const lock = makeLock();
  const state = { player: { cash: 5000, level: 5 }, turboModalCar: { id: 'turbo-car', fullName: 'Турбо', isListed: true, customSellingPrice: 500000, currentValue: 500000, buyOffer: 0 }, adPaused: true, failed: false, modalClosed: false };
  const pushes = [];
  let triggerResult = false, triggerCalls = 0;
  const ctx = {
    player: state.player, playerRef: { current: state.player }, tryAcquireActionLock: lock.tryLock,
    turboModalCar: state.turboModalCar, getTurboFallbackPrice: () => 1000,
    canPerformCarAction: () => ({ allowed: true, reason: null }),
    showPush(t, m) { pushes.push([t, m]); },
    nextCallScheduleTimerRef: { current: null }, adPausedRef: { current: true },
    triggerBuyerCallForCar: () => { triggerCalls++; return triggerResult; },
    setPlayer(fn) { const next = typeof fn === 'function' ? fn(state.player) : fn; if (next !== state.player) { state.player = next; ctx.player = next; ctx.playerRef.current = next; } },
    setTurboModalCar(v) { state.turboModalCar = v; }, setTurboAdFailed(v) { state.failed = v; },
    sfx: { playCash() { }, playPhoneRing() { } }, Math, Number, Object, Array, Boolean, String
  };
  const fn = runVMFn(extract('      const handleTurboFallback = () => {', '      // Просмотр ролика (энергетик)'), 'handleTurboFallback', ctx);
  fn();
  ok('turbo fallback: при активном звонке (trigger=false) не списывает деньги и не закрывает окно', triggerResult === false && triggerCalls === 1 && state.player.cash === 5000 && state.turboModalCar !== null && pushes.some(p => p[0] === 'Линия занята'), JSON.stringify({ cash: state.player.cash, pushes }));
  lock.advance(700);
  triggerResult = true; pushes.length = 0;
  fn();
  ok('turbo fallback: при успешном создании звонка списывает ровно один раз', state.player.cash === 4000 && state.turboModalCar === null && pushes.some(p => p[0] === '🔥 Турбо-звонок'), JSON.stringify({ cash: state.player.cash, pushes }));
}

// ── 10. Аукцион: восстановление isBotThinking, защита результата и повторного старта ──
{
  ok('auction reload: сохранённый isBotThinking сбрасывается при инициализации', html.includes("return box && typeof box === 'object' ? { ...box, isBotThinking: false } : null;"));
  ok('auction bid: повторная ставка во время хода ботов игнорируется', html.includes('if (!garageAuctionBox || garageAuctionBox.isBotThinking) return;'));
  ok('auction result: handleBuyAuctionBox не запускается вне шага bid/во время хода ботов', html.includes('if (!garageAuctionBox || garageAuctionStep !== \'bid\' || garageAuctionBox.isBotThinking) return;'));
  ok('auction result: resolveGarageOverflowChoice ограничен фазой overflow_lock и одноразовым wonCar', html.includes("if (containerAuction.phase !== 'overflow_lock' || !containerAuction.wonCar) return;"));
  ok('auction timers: таймер ботов сохраняется в ref и очищается', html.includes('garageAuctionBotTimerRef.current = setTimeout(() => {') && html.includes('if (garageAuctionBotTimerRef.current) clearTimeout(garageAuctionBotTimerRef.current);'));
  ok('auction pass: пас блокируется во время размышления ботов/вне bid', html.includes('if (!garageAuctionBox || garageAuctionBox.isBotThinking || garageAuctionStep !== \'bid\') return;'));
  ok('scrap: повторное подтверждение утилизации не начисляет деньги дважды', html.includes('if (!car || car.isSold) return;') && html.includes('if (!(garageRef.current || garage || []).some(c => c.id === car.id)) return;') && /car\.isSold = true;\r?\n\s*const scrapPrice = Math\.max\(8000/.test(html));
}

// ── 11. SAF/WebView↔RN: App.tsx ветки, нативный busy-контракт, HTML pending guard ──
{
  const startMarker = "if (data?.type === 'SAVE_FILE_EXPORT' && data.text) {";
  const endMarker = "if (data?.type === 'OPEN_OAUTH' && data.url) {";
  const branches = extract(startMarker, endMarker, appTsx);
  const wrapped = 'async function handleSaveFileMessage(data: any) {\n' + branches + '\n}';
  const js = esbuild.transformSync(wrapped, { loader: 'ts' }).code;
  const timer = makeTimers();
  const injected = [];
  const inFlight = { current: false };
  const calls = { export: 0, import: 0 };
  let pendingExport = null, pendingImport = null;
  const SaveTransfer = {
    exportText: () => { calls.export++; return new Promise((resolve, reject) => { pendingExport = { resolve, reject }; }); },
    importText: () => { calls.import++; return new Promise((resolve, reject) => { pendingImport = { resolve, reject }; }); }
  };
  const ctx = {
    saveTransferInFlightRef: inFlight, injectToGame(script) { injected.push(script); }, SaveTransfer,
    String, JSON, Error, Promise, Number, Object, Boolean, Array, Math, console: { log() { }, error() { } }
  };
  vm.createContext(ctx);
  vm.runInContext(js + '\nthis.__handle = handleSaveFileMessage;', ctx, { filename: 'app-save-branches.js' });
  const handle = ctx.__handle;
  const tick = () => new Promise(r => setImmediate(r));
  (async () => {
    // Экспорт запущен, импорт в это время не должен дойти до нативного модуля.
    const pExport1 = handle({ type: 'SAVE_FILE_EXPORT', text: 'data', filename: 'a.baryga' });
    ok('SAF App: экспорт выставляет in-flight guard', inFlight.current === true && calls.export === 1);
    await handle({ type: 'SAVE_FILE_IMPORT' });
    ok('SAF App: одновременный импорт отклоняется, нативный модуль не вызывается', calls.import === 0 && inFlight.current === true && injected.some(s => s.includes('Другая операция с файлом уже выполняется.')), JSON.stringify({ calls, injected }));
    pendingExport.resolve('uri'); await pExport1;
    ok('SAF App: успешный экспорт освобождает блокировку и сообщает об успехе', inFlight.current === false && injected.some(s => s.includes('__onSaveFileExported(true')), JSON.stringify({ inFlight: inFlight.current, injected: injected.slice(-2) }));
    // Отмена импорта: блокировка освобождается, HTML получает сообщение отмены без применения данных.
    const pImportCancel = handle({ type: 'SAVE_FILE_IMPORT' });
    ok('SAF App: импорт выставляет in-flight guard', inFlight.current === true && calls.import === 1);
    pendingImport.reject({ code: 'cancelled' }); await pImportCancel;
    ok('SAF App: отмена импорта освобождает блокировку и сообщает об отмене', inFlight.current === false && injected.some(s => s.includes('__onSaveFileImported') && s.includes('Импорт отменён.')), JSON.stringify({ inFlight: inFlight.current, injected: injected.slice(-2) }));
    // Ошибка нативного busy (хвост старого диалога) не должна навсегда оставить lock.
    const pImportBusy = handle({ type: 'SAVE_FILE_IMPORT' });
    pendingImport.reject({ code: 'busy', message: 'Другая операция с файлом уже выполняется.' }); await pImportBusy;
    ok('SAF App: нативная ошибка busy освобождает блокировку и показывает отдельную причину', inFlight.current === false && injected.some(s => s.includes('Файл уже открывается в другом диалоге.')), JSON.stringify({ inFlight: inFlight.current, injected: injected.slice(-2) }));
    // Отмена экспорта и обычная ошибка.
    const pExportCancel = handle({ type: 'SAVE_FILE_EXPORT', text: 'data', filename: 'b.baryga' });
    pendingExport.reject({ code: 'cancelled' }); await pExportCancel;
    ok('SAF App: отмена экспорта освобождает блокировку и сообщает об отмене', inFlight.current === false && injected.some(s => s.includes('__onSaveFileExported') && s.includes('Экспорт отменён.')), JSON.stringify(inFlight.current));
    const pExportErr = handle({ type: 'SAVE_FILE_EXPORT', text: 'data', filename: 'c.baryga' });
    pendingExport.reject({ code: 'write_failed', message: 'нет места' }); await pExportErr;
    ok('SAF App: ошибка экспорта освобождает блокировку и передаёт причину', inFlight.current === false && injected.some(s => s.includes('__onSaveFileExported(false') && s.includes('нет места')));
    // После всех ошибок легальный импорт снова доступен.
    const pImportOk = handle({ type: 'SAVE_FILE_IMPORT' });
    pendingImport.resolve({ base64: 'Zm9v', filename: 'ok.baryga' }); await pImportOk;
    ok('SAF App: после отмен/ошибок легальный импорт работает и буфер не повреждён', calls.import === 3 && inFlight.current === false && injected.some(s => s.includes('__onSaveFileImported("Zm9v"') && s.includes('ok.baryga')), JSON.stringify({ calls, inFlight: inFlight.current, last: injected.slice(-1) }));
    ok('SAF HTML: pending guard на экспорт/импорт и сброс в терминальных колбэках', html.includes('const saveFileTransferRef = useRef(false);') && (html.match(/if \(saveFileTransferRef\.current\) \{/g) || []).length >= 2 && html.includes("Дождитесь завершения текущей операции с файлом.") && (html.match(/saveFileTransferRef\.current = false;/g) || []).length >= 4, 'occurrences=' + (html.match(/saveFileTransferRef\.current = false;/g) || []).length);
    ok('SAF HTML: отмена/ошибка/успех показываются понятными сообщениями', html.includes("showPush('Экспорт отменён', 'Файл не выбран — текущее сохранение не изменено.')") && html.includes("showPush('Импорт отменён', 'Текущее сохранение не изменено.')"));
    ok('SAF native: общий isBusy для экспорта и импорта', kt.includes('private val isBusy: Boolean') && kt.includes('get() = exportPromise != null || importPromise != null') && (kt.match(/if \(isBusy\) \{/g) || []).length === 2, 'busyChecks=' + (kt.match(/if \(isBusy\) \{/g) || []).length);
    ok('SAF native: обе отмены/ошибки освобождают promise до reject (формат не меняется)', kt.includes('promise.reject("cancelled", "Сохранение отменено")') && kt.includes('promise.reject("cancelled", "Выбор файла отменён")') && kt.includes('Intent.ACTION_CREATE_DOCUMENT') && kt.includes('Intent.ACTION_OPEN_DOCUMENT'));
    console.log(`\nSTAGE 5.1 CRITICAL TESTS: ${pass} passed, ${fail} failed`);
    process.exit(fail ? 1 : 0);
  })().catch((e) => { console.error(e); process.exit(1); });
}
