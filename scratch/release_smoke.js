// Предрелизный smoke-тест: загружает игру в VM и проверяет ключевые функции.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const ts = require(path.join(ROOT, 'node_modules', 'typescript'));

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const tag = '<script type="text/babel">';
const jsx = html.slice(html.indexOf(tag) + tag.length, html.lastIndexOf('</script>'));
const code = ts.transpileModule(jsx, {
  compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None }
}).outputText;

const exported = `
;globalThis.__E = {
  roundPrice, getRequiredXP, generateCarLot, syncCarDiagnostics, resolveEngineFault,
  getAllKnownDefects, getCarMarketEstimate, getPaintThickness, evaluateGostPlate,
  getPerkBonusValue, BALANCE_CONFIG, EQUIP_PRICES, ACHIEVEMENTS_DB, MARKET_TIER_UNLOCK,
  getSkillRankCost, getMaxSkillPointsPool, getSpentSkillPoints, SKILLS_DB, PLAYER_RANKS,
  getCityBuyMod, getCityDemandMod, calculateCarrierQuote
};`;

function el() {
  return {
    style: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    addEventListener() {}, removeEventListener() {}, appendChild() {}, setAttribute() {},
    getAttribute() { return null; }, querySelector() { return el(); }, querySelectorAll() { return []; },
    getBoundingClientRect() { return { top: 0, left: 0, width: 1, height: 1, right: 1, bottom: 1 }; },
    closest() { return null; }, dataset: {}, textContent: ''
  };
}
const noop = () => {};
function C(p) { this.props = p || {}; this.state = {}; }
C.prototype.setState = function (u) { this.state = Object.assign({}, this.state, u); };
C.prototype.render = () => null;
const R = {
  Component: C, PureComponent: C, createElement: () => ({ props: {} }), Fragment: 'F', memo: f => f,
  useState: v => [typeof v === 'function' ? v() : v, noop], useEffect: noop, useRef: v => ({ current: v }),
  useMemo: f => f(), useCallback: f => f, useLayoutEffect: noop, useReducer: (r, i) => [i, noop],
  useContext: () => ({}), createContext: () => ({ Provider: () => null }), forwardRef: f => f,
  createRef: () => ({ current: null }), cloneElement: e => e, isValidElement: () => true,
  Children: { map: (c, f) => [].concat(c).map(f), toArray: c => [].concat(c), count: c => [].concat(c).length }
};
const ctx = {
  console: { log: noop, warn: noop, error: noop },
  React: R, ReactDOM: { createRoot: () => ({ render: noop }), render: noop },
  document: {
    getElementById: () => el(), createElement: () => el(), querySelector: () => el(),
    querySelectorAll: () => [], addEventListener: noop, removeEventListener: noop,
    body: el(), head: el(), documentElement: el(), hidden: false, visibilityState: 'visible',
    createTextNode: () => ({})
  },
  localStorage: { getItem: () => null, setItem: noop, removeItem: noop, clear() {}, key: () => null, length: 0 },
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
  Math, Date, JSON, Intl, Number, String, Array, Object, Boolean, Error, TypeError, Map, Set,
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
ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx;
vm.createContext(ctx);
vm.runInContext(code + exported, ctx, { filename: 'game.js' });
const E = ctx.__E;

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) pass++;
  else { fail++; console.log('FAIL:', name, extra); }
};

// 1. Округление цен
[1, 249, 250, 499, 500, 749, 750, 1234, 1250, 999999].forEach(v => {
  const r = E.roundPrice(v);
  ok('roundPrice multiple 500 for ' + v, r % 500 === 0, r);
});
ok('roundPrice(0) = 0', E.roundPrice(0) === 0);

// 2. XP растёт монотонно
let prevXp = 0;
for (let lvl = 1; lvl <= 60; lvl++) {
  const xp = E.getRequiredXP(lvl);
  ok('xp > 0 on lvl ' + lvl, xp > 0, xp);
  ok('xp grows on lvl ' + lvl, xp > prevXp, xp + ' vs ' + prevXp);
  prevXp = xp;
}
  ok('xp lvl1 = 100', E.getRequiredXP(1) === 100, E.getRequiredXP(1));

// 3. Генерация машин
let genOk = true;
for (let i = 0; i < 200; i++) {
  const car = E.generateCarLot(i + 1, 'Москва', null, 5);
  if (!car || !car.hidden || !Array.isArray(car.obdErrors) || !Array.isArray(car.knownDefects)) { genOk = false; break; }
}
ok('generateCarLot x200', genOk);

// 4. getAllKnownDefects не подмешивает скрытую правду
const hiddenCar = {
  id: 'hidden-test', knownDefects: [], paint: {}, bodyParts: {},
  hidden: {
    hasPledge: true, hasLegalBan: true, isDuplicateTitle: true, hasAntifraudVin: true,
    engineNumberAltered: true, hasTwistedOdo: true, engineSmoke: true, hasErasedErrors: true,
    hasMaskedSRS: true
  },
  legalCheckedTiers: [1, 2, 3], legalCheckedTier: 3, obdChecked: true, engineChecked: true,
  endoscopeChecked: true, dipstickChecked: true, obdErrors: [{ code: 'P0171', name: 'x' }]
};
const hiddenDefects = E.getAllKnownDefects(hiddenCar);
const spoilers = ['legal', 'pledge', 'duplicate_title', 'vin_mismatch', 'engine_swap', 'twisted_odo', 'obd', 'erased_errors', 'masked_srs', 'engine_audio', 'cylinder_scoring', 'smoke'];
ok('no hidden legal/obd/engine spoilers', !spoilers.some(x => hiddenDefects.includes(x)), JSON.stringify(hiddenDefects));

const markedCar = {
  knownDefects: ['pledge', 'smoke', 'engine_audio', 'obd'],
  paint: {}, bodyParts: {}, hidden: {}
};
const markedDefects = E.getAllKnownDefects(markedCar);
ok('marked defects preserved', ['pledge', 'smoke', 'engine_audio', 'obd'].every(x => markedDefects.includes(x)), JSON.stringify(markedDefects));

const probedCar = {
  knownDefects: [], paint: {}, bodyParts: {}, hidden: {},
  probedParts: { door_fl: 'Шпакля 500 мкм', hood: 'Окрас 220 мкм', roof: '120 мкм (Fe)' }
};
const probedDefects = E.getAllKnownDefects(probedCar);
ok('probe-derived body defects kept', probedDefects.includes('door_fl') && probedDefects.includes('hood'), JSON.stringify(probedDefects));
ok('clean probe not a defect', !probedDefects.includes('roof'), JSON.stringify(probedDefects));

// 5. Диагностика: эмульсия не выдаёт себя за стук вкладышей
ok('engineSmoke -> normal fault', E.resolveEngineFault({ hidden: { engineSmoke: true } }) === 'normal');
ok('engineFault rod_knock kept', E.resolveEngineFault({ hidden: { engineSmoke: true, engineFault: 'rod_knock' } }) === 'rod_knock');

const emul = E.syncCarDiagnostics({
  id: 'emul', hasEcu: true, obdErrors: [{ code: 'P0171', name: 'x' }],
  hidden: { engineSmoke: true, engineFault: 'normal' }
});
ok('sync: hasEmulsion true', emul.hasEmulsion === true, emul.hasEmulsion);
ok('sync: no fake P0300', !emul.obdErrors.some(e => e.code === 'P0300'), JSON.stringify(emul.obdErrors));
ok('sync: P0171 kept', emul.obdErrors.some(e => e.code === 'P0171'));

const chain = E.syncCarDiagnostics({ id: 'chain', hasEcu: true, obdErrors: [], hidden: { engineFault: 'chain' } });
ok('sync: chain -> P0016', chain.obdErrors.some(e => e.code === 'P0016'), JSON.stringify(chain.obdErrors));

const carb = E.syncCarDiagnostics({ id: 'carb', mechanicalDefect: 'carb_jets', obdErrors: [{ code: 'P0171' }], hidden: {} });
ok('sync: carb has no ECU codes', carb.hasEcu === false && carb.obdErrors.length === 0);

// 6. Оценка рынка: эмульсия видна только в полной проверке
const sample = E.generateCarLot(7, 'Москва', 'comfort', 5);
const clean = JSON.parse(JSON.stringify(sample));
clean.hidden.engineSmoke = false;
clean.hasEmulsion = false;
const dirty = JSON.parse(JSON.stringify(sample));
dirty.hidden.engineSmoke = true;
dirty.hasEmulsion = true;
const cleanFull = E.getCarMarketEstimate(clean, { onlyKnownDefects: false }).estimate;
const dirtyFull = E.getCarMarketEstimate(dirty, { onlyKnownDefects: false }).estimate;
ok('emulsion lowers full estimate', dirtyFull < cleanFull, dirtyFull + ' vs ' + cleanFull);
const cleanKnown = E.getCarMarketEstimate(clean, { onlyKnownDefects: true }).estimate;
const dirtyKnown = E.getCarMarketEstimate(dirty, { onlyKnownDefects: true }).estimate;
ok('emulsion hidden from seller-known estimate', dirtyKnown === cleanKnown, dirtyKnown + ' vs ' + cleanKnown);

// 7. Прочие функции
const samplePaint = E.getPaintThickness(sample, 'hood');
ok('getPaintThickness numeric', typeof samplePaint === 'number' && samplePaint > 0, samplePaint);
const plate = E.evaluateGostPlate('О', '707', 'ОО', '77', '77');
ok('evaluateGostPlate returns markup', plate && typeof plate.markup === 'number' && typeof plate.sellPrice === 'number', JSON.stringify(plate));

// 8. Конфиги и награды
const P = E.BALANCE_CONFIG.PRICING;
ok('markup budget 15', P.MAX_MARKUP_TIER.budget === 15, P.MAX_MARKUP_TIER.budget);
ok('markup luxury 9', P.MAX_MARKUP_TIER.luxury === 9);

// 8.1 Прогрессия: ранги, стоимость перков
ok('ranks to lvl 50', E.PLAYER_RANKS.length === 14 && E.PLAYER_RANKS[E.PLAYER_RANKS.length - 1].minLvl === 50, E.PLAYER_RANKS.length);
ok('rank cost 1/1/1/2/3', E.getSkillRankCost(1) === 1 && E.getSkillRankCost(3) === 1 && E.getSkillRankCost(4) === 2 && E.getSkillRankCost(5) === 3);
ok('skill pool = 88', E.getMaxSkillPointsPool() === E.SKILLS_DB.length * 8, E.getMaxSkillPointsPool());
ok('spent SP for 5/5 = 8', E.getSpentSkillPoints({ eye: 5 }) === 8, E.getSpentSkillPoints({ eye: 5 }));

// 8.2 География: арбитраж и автовоз
ok('buy mod samara budget < 1', E.getCityBuyMod('Самара', 'budget') < 1, E.getCityBuyMod('Самара', 'budget'));
ok('buy mod default = 1', E.getCityBuyMod('Тверь', 'budget') === 1);
ok('demand msk > 1', E.getCityDemandMod('Москва') > 1, E.getCityDemandMod('Москва'));
const qCar = { currentValue: 200000, marketValue: 200000 };
const q1 = E.calculateCarrierQuote(qCar, 'Москва', 'Екатеринбург', false, false, 0);
const q2 = E.calculateCarrierQuote(qCar, 'Москва', 'Екатеринбург', false, false, 1);
ok('carrier batch discount 20%', q1.allowed && q2.allowed && q2.cost < q1.cost && q2.batchDiscount === 0.8, q1.cost + ' -> ' + q2.cost);
ok('floor budget 0.82', P.MIN_FLOOR_BY_TIER.budget === 0.82, P.MIN_FLOOR_BY_TIER.budget);
ok('floor luxury 0.94', P.MIN_FLOOR_BY_TIER.luxury === 0.94);
ok('equip gauge 25/70k', E.EQUIP_PRICES.gaugeTier[1] === 25000 && E.EQUIP_PRICES.gaugeTier[2] === 70000);
  ok('equip obd 18/60/300k', E.EQUIP_PRICES.obdTier[1] === 18000 && E.EQUIP_PRICES.obdTier[2] === 60000 && E.EQUIP_PRICES.obdTier[3] === 300000);
ok('equip garage 110/180/400k', E.EQUIP_PRICES.garageTier[1] === 110000 && E.EQUIP_PRICES.garageTier[2] === 180000 && E.EQUIP_PRICES.garageTier[3] === 400000);
ok('market unlock', E.MARKET_TIER_UNLOCK.budget === 1 && E.MARKET_TIER_UNLOCK.comfort === 2 && E.MARKET_TIER_UNLOCK.business === 4 && E.MARKET_TIER_UNLOCK.premium === 6 && E.MARKET_TIER_UNLOCK.sport === 8 && E.MARKET_TIER_UNLOCK.luxury === 10);

const ach = Object.fromEntries(E.ACHIEVEMENTS_DB.map(a => [a.id, a]));
const rewards = {
  phoenix_car: 15000, profit_max: 30000, not_beaten_not_painted: 20000,
  shark_bargain: 3000, detective: 2000, guild_master: 60000,
  all_cars_in_garage: 10000000, auction_restorer: 40000
};
Object.entries(rewards).forEach(([id, reward]) => {
  ok('ach reward ' + id, ach[id] && ach[id].reward === reward, ach[id] ? ach[id].reward : 'missing');
});

// 9. Статические проверки исходника
const src = html;
const okSrc = (name, cond, extra = '') => ok('[src] ' + name, cond, extra);
okSrc('Korshun instant branch', src.includes('if (ownedGaugeTier >= 2)'));
okSrc('no gauge>=1 shortcut', !src.includes('if (ownedGaugeTier >= 1)'));
okSrc('hasRealRepair flags >= 8', (src.match(/hasRealRepair: true/g) || []).length >= 8, (src.match(/hasRealRepair: true/g) || []).length);
okSrc('phoenix uses hasRealRepair', src.includes("car.hasRealRepair === true"));
okSrc('no Нельзяграм', !src.includes('Нельзяграм'));
okSrc('no completeDBCar', !src.includes('completeDBCar'));
okSrc('no hidden pledge injection', !src.includes("if (car.hidden?.hasPledge) set.add('pledge')"));
okSrc('legal cards no hidden', (() => {
  const s = src.indexOf('const isChecked1 = Boolean');
  const e = src.indexOf('const isChecked3 = Boolean');
  const part = src.slice(s, e + 3000);
  return s > 0 && e > s && !part.includes('activeCar.hidden');
})(), 'legal card block');
okSrc('missedLegal stored', src.includes('missedLegal: Array.from'));
okSrc('SMS claims branch', src.includes("scandal.problem === 'pledge'") && src.includes('isSmsClaim'));
okSrc('dealProfit tracked', src.includes('dealProfit: (prev.dealProfit || 0) + calculatedProfit + eggBonus'));
okSrc('rejectedBuyers', src.includes('rejectedBuyers'));
okSrc('toast below header', src.includes('top-[76px]'));
okSrc('bank filter margin', src.includes('mt-2.5 flex flex-wrap gap-1.5'));
okSrc('share grid 3 cols', src.includes('grid grid-cols-3 gap-1.5'));
okSrc('P0171 hint', src.includes('P0171 (бедная смесь): косвенный признак'));
okSrc('stethoscope gate', src.includes('player.level >= 2 && (player.equipment?.garageTier || 0) >= 1'));
okSrc('equipment button component', src.includes('function EquipBuyButton') && src.includes('Number(price).toLocaleString()'));
okSrc('roundPrice helper', src.includes('function roundPrice(value)'));

// Детейлинг не должен ставить hasRealRepair
const detIdx = src.indexOf('detailingPrice');
const detBlock = src.slice(detIdx, detIdx + 1500);
okSrc('detailing is not a real repair', detIdx > 0 && !detBlock.includes('hasRealRepair'));

console.log(`\nSMOKE: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
