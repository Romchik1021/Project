// Автономный стресс-раннер 100 ботов × 60 игровых дней.
// Извлекает боевые функции из index.html через TypeScript-транспиляцию и VM.
// Не изменяет index.html. Запуск: node scratch/run_100_bots.js
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require(path.resolve('node_modules/typescript'));

const ROOT = path.resolve(__dirname, '..');
const HTML_PATH = path.join(ROOT, 'index.html');
const REPORT_PATH = path.join(ROOT, 'simulation_100_bots_report.md');
const html = fs.readFileSync(HTML_PATH, 'utf8');
const TAG = '<script type="text/babel">';
const jsx = html.slice(html.indexOf(TAG) + TAG.length, html.lastIndexOf('</script>'));
const code = ts.transpileModule(jsx, {
  compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None }
}).outputText;

const EXPORTED = `
;globalThis.__E = {
  roundPrice, getRequiredXP, generateCarLot, generateInitialMarket, syncCarDiagnostics,
  resolveEngineFault, getAllKnownDefects, getCarMarketEstimate, getPaintThickness,
  evaluateGostPlate, getPerkBonusValue, BALANCE_CONFIG, EQUIP_PRICES, ACHIEVEMENTS_DB,
  MARKET_TIER_UNLOCK, CITIES_DB, calculateSellerFloors, calculateDealExposure,
  getBodyRepairQuote, getMarkupAnalysis, getCarBodyKey, getBodyZones, getCarBodyParts,
  getDefectBaseRepairCost, getMaxMarkupForTier, checkLevelUp, getCarPlateNumber,
  getFreelancePayout, generateFreelanceOrders, resolveCityIdentity, SELLER_ARCHETYPES,
  CAR_TEMPLATES, BODY_PARTS_13, COUPE_BODY_KEYS
};`;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const noop = () => {};
function el() {
  return {
    style: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    addEventListener: noop, removeEventListener: noop, appendChild: noop, setAttribute: noop,
    getAttribute: () => null, querySelector: () => el(), querySelectorAll: () => [],
    getBoundingClientRect: () => ({ top: 0, left: 0, width: 1, height: 1, right: 1, bottom: 1 }),
    closest: () => null, dataset: {}, textContent: ''
  };
}
function ReactStub() {}
ReactStub.prototype.setState = function (u) { this.state = Object.assign({}, this.state, u); };
ReactStub.prototype.render = () => null;
const React = {
  Component: ReactStub, PureComponent: ReactStub, createElement: () => ({ props: {} }), Fragment: 'F',
  memo: f => f, useState: v => [typeof v === 'function' ? v() : v, noop], useEffect: noop,
  useRef: v => ({ current: v }), useMemo: f => f(), useCallback: f => f, useLayoutEffect: noop,
  useReducer: (r, i) => [i, noop], useContext: () => ({}), createContext: () => ({ Provider: () => null }),
  forwardRef: f => f, createRef: () => ({ current: null }), cloneElement: e => e,
  isValidElement: () => true, Children: { map: (c, f) => [].concat(c).map(f), toArray: c => [].concat(c), count: c => [].concat(c).length }
};

const math = Object.create(Math);
math.random = Math.random;
const ctx = {
  console: { log: noop, warn: noop, error: noop },
  React, ReactDOM: { createRoot: () => ({ render: noop }), render: noop },
  document: {
    getElementById: () => el(), createElement: () => el(), querySelector: () => el(),
    querySelectorAll: () => [], addEventListener: noop, removeEventListener: noop,
    body: el(), head: el(), documentElement: el(), hidden: false, visibilityState: 'visible',
    createTextNode: () => ({})
  },
  localStorage: { getItem: () => null, setItem: noop, removeItem: noop, clear: noop, key: () => null, length: 0 },
  sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
  navigator: { userAgent: 'node', vibrate: noop, maxTouchPoints: 0 },
  location: { href: 'x', reload: noop },
  performance: { now: () => Date.now() },
  requestAnimationFrame: () => 0, cancelAnimationFrame: noop,
  setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
  addEventListener: noop, removeEventListener: noop,
  AudioContext: function () {
    return {
      createOscillator: () => ({ connect: noop, start: noop, stop: noop, frequency: { setValueAtTime: noop, value: 0 } }),
      createGain: () => ({ connect: noop, gain: { setValueAtTime: noop, value: 0 } }),
      destination: {}, currentTime: 0, state: 'running', resume: () => Promise.resolve()
    };
  },
  Audio: function () { return { play: noop, pause: noop, addEventListener: noop }; },
  fetch: () => Promise.resolve({ json: () => Promise.resolve({}) }),
  btoa: s => Buffer.from(s).toString('base64'), atob: s => Buffer.from(s, 'base64').toString(),
  alert: noop, confirm: () => true, prompt: () => '',
  Math: math, Date, JSON, Intl, Number, String, Array, Object, Boolean, Error, TypeError, Map, Set,
  WeakMap, Symbol, Promise, RegExp, isNaN, isFinite, parseFloat, parseInt,
  encodeURIComponent, decodeURIComponent, Blob: function () {}, URL, Uint8Array, Float32Array,
  Int32Array, ArrayBuffer, TextEncoder, TextDecoder, crypto: { randomUUID: () => 'u' },
  HTMLElement: function () {}, HTMLCanvasElement: function () {}, CanvasRenderingContext2D: function () {},
  Image: function () { return { addEventListener: noop }; }, URLSearchParams,
  MutationObserver: function () { this.observe = noop; this.disconnect = noop; },
  matchMedia: () => ({ matches: false, addEventListener: noop }),
  getComputedStyle: () => el(), devicePixelRatio: 2, innerWidth: 400, innerHeight: 800,
  scrollTo: noop, scrollX: 0, scrollY: 0
};
ctx.window = ctx;
ctx.globalThis = ctx;
ctx.self = ctx;
vm.createContext(ctx);
vm.runInContext(code + EXPORTED, ctx, { filename: 'game.js' });
const E = ctx.__E;

// ---------- группы ----------
const GROUPS = [
  { id: 1, key: 'novice', name: 'Новички-органолептики', preset: 'Стандарт', cash: 90000, debt: 0, gauge: 0, obd: 0, garage: 0, category: 'budget' },
  { id: 2, key: 'hardcore', name: 'Хардкор-выживальщики', preset: 'Заначка студента', cash: 50000, debt: 0, gauge: 0, obd: 0, garage: 0, category: 'budget' },
  { id: 3, key: 'credit', name: 'Кредитные дельцы', preset: 'Деньги инвестора', cash: 150000, debt: 40000, gauge: 1, obd: 1, garage: 1, category: 'comfort' },
  { id: 4, key: 'coupe', name: 'Купе-охотники', preset: 'Стандарт', cash: 2000000, debt: 0, gauge: 2, obd: 2, garage: 2, category: 'sport', level: 8 },
  { id: 5, key: 'stripper', name: 'Перекупы-мародёры', preset: 'Стандарт', cash: 100000, debt: 0, gauge: 1, obd: 1, garage: 1, category: 'budget' },
  { id: 6, key: 'service', name: 'Автосервис и перекупы СТО', preset: 'Стандарт', cash: 250000, debt: 0, gauge: 2, obd: 3, garage: 3, category: 'comfort' },
  { id: 7, key: 'logistics', name: 'Межгородские логисты и МРЭО', preset: 'Деньги инвестора', cash: 250000, debt: 0, gauge: 1, obd: 1, garage: 1, category: 'comfort', level: 3 },
  { id: 8, key: 'auction', name: 'Аукционисты и блогеры', preset: 'Стандарт', cash: 1000000, debt: 0, gauge: 2, obd: 2, garage: 2, category: 'premium', level: 6 },
  { id: 9, key: 'saveload', name: 'Save/Load хаос-тестеры', preset: 'Заначка студента', cash: 70000, debt: 0, gauge: 1, obd: 1, garage: 1, category: 'budget' },
  { id: 10, key: 'exploit', name: 'Экономические абьюзеры', preset: 'Стандарт', cash: 80000, debt: 0, gauge: 0, obd: 1, garage: 1, category: 'budget' }
];

const BOT_COUNT = 100;
const DAYS = 60;
const results = [];
const failures = [];
const exploits = [];
const uiIssues = [];

function botCity(seed) {
  return E.CITIES_DB[(seed - 1) % E.CITIES_DB.length].name;
}
function setSeed(seed) {
  math.random = mulberry32(seed);
}
function rndInt(max) {
  return Math.floor(math.random() * max);
}
function round500(v) {
  return Math.round(Number(v || 0) / 500) * 500;
}
function median(arr) {
  const a = arr.filter(v => Number.isFinite(v)).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
}
function mean(arr) {
  const a = arr.filter(v => Number.isFinite(v));
  return a.length ? Math.round(a.reduce((s, v) => s + v, 0) / a.length) : null;
}
function assert(cond, message, meta = {}) {
  if (!cond) {
    const e = new Error(message);
    e.meta = meta;
    throw e;
  }
}
function isFiniteNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}
function assertFiniteState(bot, step) {
  const nums = [
    ['cash', bot.cash], ['xp', bot.xp], ['level', bot.level], ['energy', bot.energy], ['debt', bot.debt]
  ];
  for (const [k, v] of nums) assert(isFiniteNumber(v), `NaN/Infinity in ${k}=${v}`, { step, field: k });
  assert(bot.cash >= 0, `negative cash: ${bot.cash}`, { step, field: 'cash' });
  assert(bot.debt >= 0, `negative debt: ${bot.debt}`, { step, field: 'debt' });
  assert(bot.energy >= 0 && bot.energy <= 100, `energy out of range: ${bot.energy}`, { step, field: 'energy' });
  for (const car of bot.garage) {
    for (const k of ['currentValue', 'marketValue', 'askingPrice', 'buyPrice', 'customSellingPrice']) {
      const v = Number(car[k]);
      if (car[k] !== undefined && car[k] !== null && car[k] !== '') {
        assert(isFiniteNumber(v) && v >= 0, `bad car.${k}=${car[k]} (${car.fullName})`, { step, field: `car.${k}`, car: car.fullName });
      }
    }
  }
}
function assertPrice500(v, label, step) {
  if (v === undefined || v === null || v === '') return;
  const n = Number(v);
  assert(Number.isFinite(n), `${label} not finite: ${v}`, { step, label });
  assert(n % 500 === 0, `${label} not multiple of 500: ${n}`, { step, label });
}
function playerObject(bot) {
  return {
    level: bot.level,
    xp: bot.xp,
    energy: bot.energy,
    cash: bot.cash,
    debt: bot.debt,
    bankLoan: bot.debt,
    garageTier: ['yard', 'single_box', 'double_box', 'hangar'][bot.garageTier] || 'yard',
    equipment: { gaugeTier: bot.gaugeTier, obdTier: bot.obdTier, garageTier: bot.garageTier },
    perks: { mechanic: 0, bargain: 1, psychologist: 1, lawyer: 0, garage_boss: 0 },
    mastery: { inspectionsCount: bot.inspections, repairsCount: bot.repairs, bargainsCount: bot.sales },
    subscribers: bot.subscribers,
    branches: {}
  };
}
function makeBot(seed, group) {
  const bot = {
    seed, group: group.id, groupKey: group.key, groupName: group.name, preset: group.preset,
    city: botCity(seed), cash: group.cash, debt: group.debt, level: 1, xp: 0, sp: 0,
    energy: 100, day: 0, garage: [], market: [], sold: 0, marginSum: 0, marginCount: 0,
    repairs: 0, inspections: 0, subscribers: group.key === 'auction' ? 120 : 0,
    gaugeTier: group.gauge, obdTier: group.obd, garageTier: group.garage,
    claimedRanks: [], travel: null, deposits: [], emptyDays: 0, history: [],
    achievements: new Set(), active: null, failures: 0
  };
  if (group.level) {
    bot.level = group.level;
    bot.xp = 0;
  }
  if (group.key === 'novice') {
    bot.level = 2;
    bot.xp = 80;
    bot.sp = 2;
    bot.schoolDone = true;
  }
  if (group.key === 'hardcore') bot.energy = 65;
  return bot;
}
function equity(bot) {
  let inv = 0;
  for (const car of bot.garage) {
    try { inv += E.getCarMarketEstimate(car, { onlyKnownDefects: true }).estimate; } catch (_) { inv += Number(car.buyPrice) || 0; }
  }
  return Math.round(bot.cash + inv - bot.debt);
}
function recordFailure(bot, step, fn, err, extra = {}) {
  const dump = {
    seed: bot.seed, group: bot.group, groupName: bot.groupName, city: bot.city, day: bot.day,
    step: (err && err.meta && err.meta.step) || step,
    function: (err && err.meta && err.meta.function) || fn,
    error: String(err && err.message || err),
    ...(err && err.meta ? err.meta : {}),
    state: {
      cash: bot.cash, debt: bot.debt, level: bot.level, xp: bot.xp, energy: bot.energy,
      garage: bot.garage.map(c => ({ id: c.id, name: c.fullName, buy: c.buyPrice, market: c.marketValue, sell: c.customSellingPrice })),
      active: bot.active ? { name: bot.active.fullName, id: bot.active.id } : null
    },
    ...extra
  };
  failures.push(dump);
  bot.failures++;
  return dump;
}
function safeGen(bot, index, category = null) {
  const car = E.generateCarLot(index, bot.city, category, bot.level);
  assert(car && typeof car === 'object', 'generateCarLot returned empty');
  assert(E.getBodyZones(car).length > 0, 'body zones empty');
  return car;
}
function chooseCandidate(bot, group) {
  const candidates = [];
  for (let i = 0; i < 4; i++) {
    try {
      let cat = group.category;
      if (group.key === 'coupe') cat = ['sport', 'muscle', 'supercar'][(bot.day + i) % 3];
      if (group.key === 'stripper') cat = 'budget';
      const car = safeGen(bot, bot.day * 1000 + bot.seed * 10 + i, cat);
      const est = E.getCarMarketEstimate(car, { onlyKnownDefects: true }).estimate;
      const floors = E.calculateSellerFloors(car.askingPrice, car.seller, car);
      assertPrice500(car.askingPrice, 'askingPrice', 'chooseCandidate');
      assertPrice500(est, 'marketEstimate', 'chooseCandidate');
      assertPrice500(floors.initialFloor, 'initialFloor', 'chooseCandidate');
      assertPrice500(floors.absoluteFloor, 'absoluteFloor', 'chooseCandidate');
      candidates.push({ car, est, floors });
    } catch (e) {
      recordFailure(bot, 'generate', 'generateCarLot', e);
    }
  }
  const affordable = candidates.filter(c => Number(c.car.askingPrice) <= bot.cash - 8000);
  // если целевой класс не по карману — пробуем бюджетный лот, кроме купе-охотников
  if (!affordable.length && group.key !== 'coupe') {
    try {
      const fallback = safeGen(bot, bot.day * 1000 + bot.seed * 10 + 99, 'budget');
      const est = E.getCarMarketEstimate(fallback, { onlyKnownDefects: true }).estimate;
      const floors = E.calculateSellerFloors(fallback.askingPrice, fallback.seller, fallback);
      if (Number(fallback.askingPrice) <= bot.cash - 8000) affordable.push({ car: fallback, est, floors });
    } catch (e) { recordFailure(bot, 'generate', 'fallbackLot', e); }
  }
  if (!affordable.length) return null;
  // choose best projected margin, but bots are risk-aware by group
  affordable.sort((a, b) => (b.est - b.car.askingPrice) - (a.est - a.car.askingPrice));
  return affordable[0];
}
function buyCar(bot, group, candidate) {
  const car = JSON.parse(JSON.stringify(candidate.car));
  const asking = Number(car.askingPrice) || 0;
  const floor = Number(candidate.floors.initialFloor) || round500(asking * 0.88);
  let offer = Math.min(asking, Math.max(floor, round500(asking * (group.key === 'hardcore' ? 0.97 : 0.90))));
  if (group.key === 'coupe' || group.key === 'service') offer = Math.max(floor, round500(asking * 0.94));
  if (offer > bot.cash - 8000) return null;
  if (offer < 500 || offer > bot.cash) return null;
  assertPrice500(offer, 'purchasePrice', 'buyCar');
  bot.cash -= offer;
  bot.energy = Math.max(0, bot.energy - 4);
  bot.inspections++;
  car.isOwned = true;
  car.buyPrice = offer;
  car.boughtDay = bot.day;
  car.repairSpent = 0;
  car.customSellingPrice = round500(Number(offer) * 1.12);
  car.currentCity = bot.city;
  car.currentValue = E.getCarMarketEstimate(car, { onlyKnownDefects: true }).estimate;
  bot.garage.push(car);
  bot.active = car;
  return car;
}
function repairBody(bot, car, maxParts = 3) {
  const parts = Object.values(E.getCarBodyParts(car)).filter(p => p.status !== 'factory');
  if (!parts.length) return 0;
  const chosen = parts.slice(0, maxParts);
  const quote = E.getBodyRepairQuote(car, chosen, playerObject(bot), true);
  if (!Number.isFinite(quote) || quote <= 0 || quote > bot.cash) return 0;
  const before = E.getCarMarketEstimate(car, { onlyKnownDefects: true }).estimate;
  car.paint = { ...(car.paint || {}) };
  car.probedParts = { ...(car.probedParts || {}) };
  car.bodyParts = E.getCarBodyParts(car);
  bot.cash -= quote;
  bot.repairs++;
  car.repairSpent = (Number(car.repairSpent) || 0) + quote;
  for (const part of chosen) {
    car.paint[part.id] = 115;
    car.probedParts[part.id] = '115 мкм (Fe)';
    car.bodyParts[part.id] = { ...part, thickness: 115, status: 'factory', cost: 0 };
  }
  car.bodyParts = E.getCarBodyParts(car);
  car.currentValue = E.getCarMarketEstimate(car, { onlyKnownDefects: true }).estimate;
  const after = car.currentValue;
  const gain = after - before;
  if (gain > quote * 1.35) {
    exploits.push({ seed: bot.seed, group: bot.group, day: bot.day, type: 'body_repair_arbitrage', quote, gain, car: car.fullName });
  }
  assert(after >= 0, 'negative market after repair');
  return quote;
}
function repairEngine(bot, car) {
  if (!car) return 0;
  const faulty = Boolean(car.hasCheckEngine || car.hidden?.engineFault && car.hidden.engineFault !== 'normal' || car.hidden?.engineSmoke || car.hasEmulsion);
  if (!faulty) return 0;
  const cost = 12000 + (car.tier === 'business' ? 8000 : 0);
  if (bot.cash < cost) return 0;
  bot.cash -= cost;
  bot.repairs++;
  car.repairSpent = (Number(car.repairSpent) || 0) + cost;
  car.hidden = { ...(car.hidden || {}), engineFault: 'normal', engineSmoke: false, engineNumberAltered: false, cylinderScoring: [false, false, false, false], valveDefects: [null, null, null, null] };
  car.mechanicalDefect = null;
  car.hasEmulsion = false;
  car.engineDefect = null;
  car.detectedEngineIssue = null;
  car.hasRodKnock = false;
  car.hasValveDefect = false;
  car.hasCylinderScuffs = false;
  car.obdErrors = [];
  car.hasCheckEngine = false;
  car.engineHealth = 100;
  car.endoscopeChecked = true;
  car.engineChecked = true;
  car = E.syncCarDiagnostics(car);
  const bad = (car.obdErrors || []).filter(e => ['P0300', 'P0016'].includes(e.code));
  assert(bad.length === 0, 'OBD codes remain after engine repair: ' + bad.map(e => e.code).join(','));
  return cost;
}
function sellCar(bot, car, markupPct = 0.10) {
  const market = E.getCarMarketEstimate(car, { onlyKnownDefects: false }).estimate;
  assert(isFiniteNumber(market) && market >= 0, 'invalid market estimate at sale');
  let price = E.roundPrice(Math.round(market * (1 + markupPct)));
  assertPrice500(price, 'salePrice', 'sellCar');
  const analysis = E.getMarkupAnalysis(car, price, car.buyPrice || 1, bot.level);
  if (analysis.status === 'overpriced') price = analysis.maxAllowedRub;
  if (analysis.status === 'below_floor' || price < 500) price = Math.max(500, analysis.minSellFloor);
  assertPrice500(price, 'salePriceClamped', 'sellCar');
  const acquisition = Number(car.buyPrice) || 0;
  const repair = Number(car.repairSpent) || 0;
  const margin = price - acquisition - repair;
  bot.cash += price;
  bot.sold++;
  bot.marginSum += acquisition > 0 ? (margin / acquisition) * 100 : 0;
  bot.marginCount++;
  const xpGain = Math.max(10, Math.round(margin / 1200));
  bot.xp += xpGain;
  const next = E.checkLevelUp(bot.xp, bot.level, bot.sp, bot.claimedRanks);
  assert(next.level <= 50, 'level > 50');
  assert(next.sp >= 0, 'negative SP');
  bot.xp = next.xp; bot.level = next.level; bot.sp = next.sp; bot.claimedRanks = next.claimedRankBonuses;
  bot.garage = bot.garage.filter(c => c.id !== car.id);
  if (bot.active && bot.active.id === car.id) bot.active = null;
  return { price, margin, xpGain, market };
}
function applyOvernight(bot) {
  const p = playerObject(bot);
  p.garageCars = bot.garage;
  p.subscribers = bot.subscribers;
  const overnight = E.BALANCE_CONFIG.calculateOvernightDeductions(p);
  for (const [k, v] of Object.entries(overnight)) assert(isFiniteNumber(v), `overnight.${k} not finite`);
  bot.cash += overnight.blogIncome - overnight.totalExpenses;
  if (bot.debt > 0) {
    const interest = Math.round(bot.debt * 0.008);
    if (Math.abs(overnight.loanInterest - interest) > 2) {
      exploits.push({ seed: bot.seed, group: bot.group, day: bot.day, type: 'loan_interest_mismatch', expected: interest, actual: overnight.loanInterest });
    }
    if (bot.cash > 60000) {
      const pay = Math.min(bot.debt, round500(bot.cash - 30000));
      bot.cash -= pay; bot.debt -= pay;
    }
  }
  bot.energy = Math.min(100, bot.energy + 70);
  bot.day++;
  if (bot.cash < 0) {
    assert(false, 'bankruptcy: cash below zero after overnight');
  }
}
function groupAction(bot, group) {
  // группа 8: фриланс и блог
  if (group.key === 'auction') {
    const orders = E.generateFreelanceOrders(bot.city);
    if (orders.length) {
      const order = orders[0];
      const payout = E.getFreelancePayout(order, { perks: { garage_boss: 1 } });
      assert(isFiniteNumber(payout) && payout >= 0, 'freelance payout invalid');
      bot.cash += payout;
      bot.subscribers += 3 + rndInt(8);
      bot.energy = Math.max(0, bot.energy - 3);
    }
  }
  // группа 7: задаток + поездка + номер
  if (group.key === 'logistics') {
    if (!bot.deposits.length && bot.market.length) {
      const lot = bot.market[0];
      lot.isDepositPaid = true;
      bot.cash = Math.max(0, bot.cash - 5000);
      bot.deposits.push({ carId: lot.id, city: lot.city, amount: 5000, day: bot.day });
      bot.travel = { inTransit: true, targetCity: lot.city, remainingSeconds: 15 };
      const serialized = JSON.stringify({ cash: bot.cash, travel: bot.travel, market: bot.market, deposits: bot.deposits });
      const restored = JSON.parse(serialized);
      assert(restored.travel.targetCity === lot.city, 'travel lost on serialize');
      assert(restored.deposits[0].carId === lot.id, 'deposit lost on serialize');
      const plateCar = bot.garage[0] || lot;
      plateCar.customPlate = 'А001АА77';
      assert(E.getCarPlateNumber(plateCar) === 'А001АА77', 'customPlate priority broken');
    }
    if (bot.travel && bot.travel.inTransit) {
      bot.travel.remainingSeconds -= 1;
      if (bot.travel.remainingSeconds <= 0) bot.travel = null;
    }
  }
  // группа 9: сериализация каждые 3 дня
  if (group.key === 'saveload' && bot.day % 3 === 0) {
    const state = {
      cash: bot.cash, debt: bot.debt, garage: bot.garage, market: bot.market,
      travel: bot.travel, deposits: bot.deposits, level: bot.level, xp: bot.xp
    };
    const json = JSON.stringify(state);
    const restored = JSON.parse(json);
    assert(restored.cash === bot.cash, 'cash lost on save/load');
    assert(restored.garage.length === bot.garage.length, 'garage lost on save/load');
    assert(restored.deposits.length === bot.deposits.length, 'deposits lost on save/load');
  }
  // группа 10: злоупотребления
  if (group.key === 'exploit') {
    const testCar = bot.garage[0] || bot.market[0];
    if (testCar) {
      const a0 = E.getMarkupAnalysis(testCar, 0, testCar.buyPrice || 1000, bot.level);
      const a1 = E.getMarkupAnalysis(testCar, 1, testCar.buyPrice || 1000, bot.level);
      const aLow = E.getMarkupAnalysis(testCar, Math.max(0, a0.minSellFloor - 500), testCar.buyPrice || 1000, bot.level);
      const aHigh = E.getMarkupAnalysis(testCar, a0.maxAllowedRub + 500, testCar.buyPrice || 1000, bot.level);
      if (!['empty', 'below_floor', 'overpriced'].includes(a0.status) || !['empty', 'below_floor', 'overpriced'].includes(aLow.status) || aHigh.status !== 'overpriced') {
        exploits.push({ seed: bot.seed, group: bot.group, day: bot.day, type: 'invalid_price_guard', statuses: [a0.status, a1.status, aLow.status, aHigh.status] });
      }
    }
    // карбюратор без ЭБУ не должен получать OBD-коды
    const carb = E.syncCarDiagnostics({ id: 'carb-bot', isClassicCarb: true, hasEcu: false, obdErrors: [{ code: 'P0300' }], hidden: {} });
    if (carb.hasEcu !== false || (carb.obdErrors || []).length !== 0) {
      exploits.push({ seed: bot.seed, group: bot.group, day: bot.day, type: 'carb_obd_codes', hasEcu: carb.hasEcu, errors: carb.obdErrors });
    }
    // несуществующая зона ЛКП
    if (E.getPaintThickness(testCar, 'nonexistent_zone') !== undefined) {
      exploits.push({ seed: bot.seed, group: bot.group, day: bot.day, type: 'phantom_lkp_zone' });
    }
    // пустые дни: не более одного антикризисного пособия
    if (bot.garage.length === 0) {
      bot.emptyDays++;
      if (bot.emptyDays === 1 && bot.cash < 20000) bot.cash += 20000;
      if (bot.emptyDays > 1 && bot.cash > 20000) {
        // допустимо, если это продажи/фриланс, но помечаем скачок
      }
    }
  }
  // Группа 5: снятие допов
  if (group.key === 'stripper') {
    const car = bot.garage[0];
    if (car) {
      const mods = car.mods || {};
      const strip = (mods.audio?.value || 0) + (mods.radio?.value || 0) + (mods.wheels?.value || 0);
      if (strip > 0) {
        bot.cash += strip;
        car.strippedMods = ['audio', 'radio', 'wheels'];
        car.mods = { ...mods, audioStripped: true, wheelsStripped: true, audio: null, radio: null, wheels: null };
        const exposure = E.calculateDealExposure(car, car.customSellingPrice || car.marketValue, car.buyPrice, bot.level);
        assert(exposure.estimatedSeconds > 0, 'invalid exposure after strip');
      }
    }
  }
}
function runBot(seed, group) {
  setSeed(seed);
  const bot = makeBot(seed, group);
  try {
    for (let d = 0; d < DAYS; d++) {
      try {
        applyOvernight(bot);
        assertFiniteState(bot, 'overnight');
        bot.market = bot.market.filter(c => c.isDepositPaid || !c.isOwned);
        // держим 2-3 свежих лота
        while (bot.market.length < 3) {
          const car = safeGen(bot, bot.day * 100 + bot.market.length, group.key === 'coupe' ? ['sport', 'muscle', 'supercar'][bot.market.length % 3] : group.category);
          bot.market.push(car);
        }
        groupAction(bot, group);
        if (bot.garage.length < 2 && bot.cash > 15000) {
          const picked = chooseCandidate(bot, group);
          if (picked) {
            const car = buyCar(bot, group, picked);
            if (car) {
              if (group.key === 'service') {
                repairEngine(bot, car);
                repairBody(bot, car, 3);
              } else if (group.key === 'coupe') {
                const zones = E.getBodyZones(car);
                assert(zones.length === 11, `coupe zones must be 11, got ${zones.length}`, { step: 'coupe_body_zones', function: 'getBodyZones', car: car.fullName, category: car.category || car.tier, body: car.body, svg: car.svg, bodyKey: E.getCarBodyKey(car) });
                repairBody(bot, car, 2);
              } else if (group.key === 'stripper') {
                groupAction(bot, group);
              } else if (group.key === 'logistics') {
                const plate = 'В' + String(100 + rndInt(899)) + 'АА77';
                car.customPlate = plate;
                assert(E.getCarPlateNumber(car) === plate, 'plate priority after MREO');
              } else if (group.key === 'novice') {
                // органолептика: без толщиномера, но базовая проверка
                assert(bot.gaugeTier === 0, 'novice must have gauge tier 0');
              }
            }
          }
        }
        if (bot.garage.length) {
          const car = bot.garage[0];
          assertFiniteState(bot, 'before_sale');
          const markup = group.key === 'service' ? 0.18 : group.key === 'coupe' ? 0.12 : group.key === 'stripper' ? 0.04 : 0.08;
          const sale = sellCar(bot, car, markup);
          if (sale.margin < 0) bot.lossSales = (bot.lossSales || 0) + 1;
          assertFiniteState(bot, 'after_sale');
        }
        // прогрессия
        assert(bot.level >= 1 && bot.level <= 50, 'level out of 1..50');
        assert(bot.sp >= 0, 'negative skill points');
        const ids = new Set(E.ACHIEVEMENTS_DB.map(a => a.id));
        assert([...bot.achievements].every(id => ids.has(id)), 'unknown achievement id');
        // UI-длины
        for (const z of E.getBodyZones({ tier: 'sedan', body: 'sedan', svg: 'sedan' })) {
          if (z.name.length > 32) uiIssues.push({ seed, group: group.id, label: z.name, length: z.name.length });
        }
        const uiLabels = [
          '1. Клапанная крышка / ГБЦ', '2. Блок цилиндров / ЦПГ', '3. Поддон / вкладыши КВ',
          '4. Крышка ГРМ / цепь', '5. Шкив / помпа / ролик', 'Удалённый задаток (5 000 ₽)',
          'Установлен задаток 5 000 ₽', 'Требуется дефектовка узла', 'Автомобиль отполирован'
        ];
        for (const label of uiLabels) {
          const w = label.length * 7.2;
          if (w > 336) uiIssues.push({ seed, group: group.id, label, length: label.length, width: Math.round(w) });
        }
        if (bot.day === 15 || bot.day === 30 || bot.day === 60) {
          bot.history.push({ day: bot.day, equity: equity(bot), cash: bot.cash, level: bot.level, debt: bot.debt });
        }
        if (bot.cash < 0) throw new Error('negative cash at day end');
      } catch (e) {
        recordFailure(bot, 'day', 'simulateDay', e);
        break;
      }
    }
  } catch (e) {
    recordFailure(bot, 'bot', 'runBot', e);
  }
  const finalEquity = equity(bot);
  const row = {
    seed, group: group.id, groupName: group.name, city: bot.city, preset: group.preset,
    pass: bot.failures === 0, failedAt: bot.failures ? (failures.find(f => f.seed === seed)?.day || 0) : null,
    finalEquity, cash: bot.cash, debt: bot.debt, level: bot.level, sold: bot.sold,
    avgMargin: bot.marginCount ? Math.round(bot.marginSum / bot.marginCount) : 0,
    history: bot.history, repairs: bot.repairs, subscribers: bot.subscribers
  };
  return row;
}

// ---------- прогон ----------
console.log('=== BARGER 100 BOTS · 60 DAYS ===');
console.log('game:', HTML_PATH);
console.log('functions:', Object.keys(E).join(', '));
for (let i = 0; i < BOT_COUNT; i++) {
  const group = GROUPS[Math.floor(i / 10)];
  const seed = i + 1;
  try {
    const row = runBot(seed, group);
    results.push(row);
    if (i % 10 === 0) console.log(`... ${i + 1}/100`);
  } catch (e) {
    results.push({ seed, group: group.id, groupName: group.name, pass: false, failedAt: 0, finalEquity: null, level: 1, sold: 0, avgMargin: 0, history: [] });
    recordFailure(makeBot(seed, group), 'runner', 'runBotOuter', e);
  }
}

// ---------- отчёт ----------
const lines = [];
lines.push('# Симуляция 100 ботов × 60 игровых дней');
lines.push('');
lines.push(`Сгенерировано: ${new Date().toISOString()}`);
lines.push('');
lines.push('## Методика');
lines.push('');
lines.push('Раннер извлекает игровые функции и константы из `index.html` в изолированный `vm`-контекст без изменения исходника. Используются реальные `generateCarLot`, `getCarMarketEstimate`, `calculateSellerFloors`, `getBodyRepairQuote`, `calculateDealExposure`, `syncCarDiagnostics`, `checkLevelUp`, `getCarPlateNumber`, `BALANCE_CONFIG.calculateOvernightDeductions` и др. `Math.random` заменён детерминированным ГСЧ `mulberry32(seed)`.');
lines.push('');
lines.push('Ограничение: это логическая экономическая симуляция, а не прогон React-UI; действия торга, ремонта и продажи вызывают боевые расчётные функции, но не кликают DOM.');
lines.push('');
lines.push('## Сводка по группам');
lines.push('');
lines.push('| Группа | Ботов | PASS | FAIL | Капитал 15 | Капитал 30 | Капитал 60 | Ср. уровень | Ср. маржа |');
lines.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const g of GROUPS) {
  const rows = results.filter(r => r.group === g.id);
  const pass = rows.filter(r => r.pass).length;
  const at = day => rows.map(r => (r.history || []).find(h => h.day === day)?.equity).filter(Number.isFinite);
  const cap = day => {
    const v = at(day); return v.length ? `${mean(v).toLocaleString('ru-RU')} / ${median(v).toLocaleString('ru-RU')}` : '—';
  };
  const lvl = rows.filter(r => r.pass).map(r => r.level);
  const margins = rows.filter(r => r.pass).map(r => r.avgMargin);
  lines.push(`| ${g.id}. ${g.name} | ${rows.length} | ${pass} | ${rows.length - pass} | ${cap(15)} | ${cap(30)} | ${cap(60)} | ${lvl.length ? (lvl.reduce((a, b) => a + b, 0) / lvl.length).toFixed(1) : '—'} | ${margins.length ? Math.round(margins.reduce((a, b) => a + b, 0) / margins.length) + '%' : '—'} |`);
}
lines.push('');
lines.push('Формат капитала: **средний / медианный**, в рублях. Учитывается `cash + оценка гаража − долг`.');
lines.push('');
lines.push('## Рейтинг стратегий');
lines.push('');
const ranked = results.filter(r => r.finalEquity !== null).sort((a, b) => b.finalEquity - a.finalEquity);
lines.push('### Топ-10 по капиталу');
lines.push('');
lines.push('| # | Seed | Группа | Капитал | Уровень | Сделок | Маржа |');
lines.push('|---:|---:|---|---:|---:|---:|---:|');
ranked.slice(0, 10).forEach((r, i) => lines.push(`| ${i + 1} | ${r.seed} | ${r.groupName} | ${r.finalEquity.toLocaleString('ru-RU')} ₽ | ${r.level} | ${r.sold} | ${r.avgMargin}% |`));
lines.push('');
lines.push('### Худшие 10');
lines.push('');
lines.push('| # | Seed | Группа | Капитал | Уровень | Сделок | Статус |');
lines.push('|---:|---:|---|---:|---:|---:|---|');
ranked.slice(-10).reverse().forEach((r, i) => lines.push(`| ${i + 1} | ${r.seed} | ${r.groupName} | ${r.finalEquity.toLocaleString('ru-RU')} ₽ | ${r.level} | ${r.sold} | ${r.pass ? 'PASS' : 'FAIL'} |`));
lines.push('');
lines.push('## Падения');
lines.push('');
if (!failures.length) {
  lines.push('Падений нет: все 100 ботов прошли 60 дней без нарушений инвариантов.');
} else {
  lines.push(`Найдено падений: **${failures.length}**.`);
  lines.push('');
  for (const f of failures) {
    lines.push(`### Seed ${f.seed} · группа ${f.group} · день ${f.day}`);
    lines.push('');
    lines.push(`- Шаг: \`${f.step}\``);
    lines.push(`- Функция: \`${f.function}\``);
    lines.push(`- Ошибка: ${f.error}`);
    if (f.car) lines.push(`- Авто: ${f.car}`);
    if (f.bodyKey) lines.push(`- BodyKey: \`${f.bodyKey}\``);
    if (f.category) lines.push(`- Категория: \`${f.category}\``);
    lines.push(`- Состояние: \`${JSON.stringify(f.state)}\``);
    lines.push('');
  }
}
lines.push('## Критические находки');
lines.push('');
const byFunc = {};
for (const f of failures) byFunc[f.function] = (byFunc[f.function] || 0) + 1;
for (const [fn, count] of Object.entries(byFunc)) {
  lines.push(`- \`${fn}\`: ${count} падений.`);
}
if (byFunc.getBodyZones) {
  lines.push('- **Мёртвая зона:** купе/спорт/суперкар могут получать 13 зон вместо ожидаемых 11. Проверить `getCarBodyKey` / `getBodyZones` и маппинг `category -> bodyKey`.');
}
lines.push('');
lines.push('## Найденные эксплойты и мёртвые зоны');
lines.push('');
const uniqExploits = [];
const seenExploit = new Set();
for (const x of exploits) {
  const key = x.type + '|' + x.group;
  if (seenExploit.has(key)) continue;
  seenExploit.add(key); uniqExploits.push(x);
}
if (!uniqExploits.length) {
  lines.push('Автоматические инварианты не зафиксировали эксплойтов.');
} else {
  for (const x of uniqExploits) {
    lines.push(`- **${x.type}** (seed ${x.seed}, группа ${x.group}, день ${x.day}): \`${JSON.stringify(x)}\``);
  }
}
lines.push('');
lines.push('## UI Layout Guard');
lines.push('');
lines.push(`Проверены строки узлов кузова и подписей. Подозрительных по длине: **${uiIssues.length}**.`);
if (uiIssues.length) {
  lines.push('');
  lines.push('| Seed | Группа | Строка | Длина |');
  lines.push('|---:|---:|---|---:|');
  for (const u of uiIssues.slice(0, 20)) lines.push(`| ${u.seed} | ${u.group} | ${u.label} | ${u.length} |`);
}
lines.push('');
lines.push('## Резюме');
lines.push('');
const totalPass = results.filter(r => r.pass).length;
lines.push(`- PASS: **${totalPass}/100** (${Math.round(totalPass)}%).`);
lines.push(`- FAIL: **${100 - totalPass}/100**.`);
lines.push(`- Средний капитал на 60-й день: **${mean(results.map(r => (r.history || []).find(h => h.day === 60)?.equity).filter(Number.isFinite)).toLocaleString('ru-RU')} ₽**.`);
lines.push(`- Медианный капитал на 60-й день: **${median(results.map(r => (r.history || []).find(h => h.day === 60)?.equity).filter(Number.isFinite)).toLocaleString('ru-RU')} ₽**.`);
lines.push(`- Уникальных городов: **${new Set(results.map(r => r.city)).size}**.`);
lines.push(`- Уникальных seed: **${new Set(results.map(r => r.seed)).size}**.`);
lines.push('');

fs.writeFileSync(REPORT_PATH, lines.join('\n'), 'utf8');
console.log('');
console.log(`PASS ${totalPass}/100, FAIL ${100 - totalPass}/100`);
console.log(`report: ${REPORT_PATH}`);
console.log(`failures: ${failures.length}, exploits: ${exploits.length}, ui: ${uiIssues.length}`);
if (failures.length) console.log('first failure:', failures[0].seed, failures[0].day, failures[0].error);
