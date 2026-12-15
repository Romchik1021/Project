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
  getCityBuyMod, getCityDemandMod, calculateCarrierQuote,
  getCompressionPlan, evaluateCompressionResult, formatCompressionFinding, formatDefectName,
  buildBargainArgumentGroups, getBargainGroupPct, getBargainArgumentHints, getAiRepairEstimate,
  CITIES_DB, getDistance, getMaxTravelDistByLevel, getSaleDemandMod, getHotSpotDemandBonus, getFarmFatigue,
  getListingLeadDays, calculateDealExposure, generateTimeCapsuleCar, generateAviationLuxuryCar,
  getSellerBargainFloors, getSellerFloorSummary, getMaxMarkupForTier, getSaleAccounting,
  getCarEcuProfile, getCarSpecs, getCarDiagInfo, getMarkupAnalysis
  , getPatienceStars, getProCodingCost, getLegalizationFee, generateContractData, getFreelancePayout, getPlateScrapMarkup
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
okSrc('dealProfit tracked', src.includes('dealProfit: (prev.dealProfit || 0) + totalDealProfit'));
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

// 10. Мини-игра компрессометра: план замеров, разбор сырых показаний, торг.
const plan = E.getCompressionPlan({
  id: 'plan-1',
  hidden: {
    cylinderScoring: [false, true, false, false],
    valveDefects: [null, null, 'burnt_valve', null],
    pistonCarbon: [1, 1, 1, 1],
    pistonRings: [true, false, false, false],
    hasOilAdditiveTrick: false,
  },
});
ok('compression plan faults mapped', JSON.stringify(plan.faults) === JSON.stringify(['rings', 'scoring', 'valve', 'ok']), JSON.stringify(plan.faults));
ok('compression plan cold normal', plan.hotEngine === false && plan.additive === false);
const additivePlan = E.getCompressionPlan({ id: 'add', hidden: { hasOilAdditiveTrick: true, pistonRings: [true, true, true, true] } });
ok('additive plan all cylinders hot', additivePlan.additive === true && additivePlan.hotEngine === true && additivePlan.faults.every((f) => f === 'additive'));
const emptyPlan = E.getCompressionPlan({ id: 'empty', hidden: {} });
ok('empty hidden plan ok', emptyPlan.faults.every((f) => f === 'ok'));

const read = (dry, wet, extra = {}) => ({ dry, wet, dryReliable: true, wetReliable: true, oiled: wet !== null, leaking: false, ...extra });
const evalRes = (readings, car = {}, payloadExtra = {}) => E.evaluateCompressionResult(car, { complete: true, readings: readings.map((r, i) => ({ cylinder: i + 1, ...r })), hotEngine: false, batteryLeft: 60, ...payloadExtra });

const normalRes = evalRes([
  read(12.2, null), read(12.4, null), read(12.4, null), read(12.2, null),
]);
ok('compression normal -> ok, no argument', normalRes.verdict === 'ok' && normalRes.basePct === 0 && normalRes.coveredDefects.length === 0);

const valveRes = evalRes([
  read(12.2, null), read(6.8, 7.0, { leaking: true, oiled: true }), read(12.4, null), read(12.2, null),
]);
ok('compression valve 1 cyl -> 14%', valveRes.findings.some((f) => f.key === 'burnt_valve' && Math.abs(f.pct - 0.14) < 1e-9) && Math.abs(valveRes.basePct - 0.14) < 1e-9, JSON.stringify(valveRes.findings));
ok('compression valve covered in known defects', valveRes.coveredDefects.includes('burnt_valve'));

const valve2Res = evalRes([
  read(6.8, 7.0, { leaking: true }), read(7.0, 7.2, { leaking: true }), read(12.4, null), read(12.2, null),
]);
ok('compression valve 2 cyl -> 18%', Math.abs(valve2Res.basePct - 0.18) < 1e-9, valve2Res.basePct);

const scoringRes = evalRes([read(7.0, 7.3), read(12.4, null), read(12.2, null), read(12.3, null)]);
ok('compression scoring 1 cyl -> 10%', scoringRes.coveredDefects.includes('cylinder_scoring') && Math.abs(scoringRes.basePct - 0.10) < 1e-9, JSON.stringify(scoringRes.findings));
const scoring2Res = evalRes([read(7.0, 7.3), read(7.2, 7.5), read(12.2, null), read(12.3, null)]);
ok('compression scoring 2 cyl -> 12%', Math.abs(scoring2Res.basePct - 0.12) < 1e-9, scoring2Res.basePct);

const carbonRes = evalRes([read(9.2, 9.6), read(12.4, null), read(12.2, null), read(12.3, null)]);
ok('compression carbon 1 cyl -> 5%', carbonRes.coveredDefects.includes('carbon_deposit') && Math.abs(carbonRes.basePct - 0.05) < 1e-9, JSON.stringify(carbonRes.findings));

const ringsRes = evalRes([read(7.8, 12.4), read(12.4, null), read(12.2, null), read(12.3, null)]);
ok('compression rings 1 cyl -> 9%', ringsRes.coveredDefects.includes('rings_wear') && Math.abs(ringsRes.basePct - 0.09) < 1e-9 && ringsRes.trick === false, JSON.stringify(ringsRes.findings));

const trickRes = evalRes(
  [read(10.9, 12.8), read(10.9, 12.9), read(11.0, 13.0), read(10.8, 12.8)],
  { hidden: { hasOilAdditiveTrick: true } },
  { hotEngine: true }
);
ok('compression additive trick -> rings 15% + trick', trickRes.trick === true && Math.abs(trickRes.basePct - 0.15) < 1e-9 && trickRes.coveredDefects.includes('rings_wear'), trickRes.basePct + '/' + trickRes.trick);
ok('compression trick tag present', trickRes.tags.join(';').includes('загуститель'));
const trickOneRes = evalRes(
  [read(10.9, 12.8), read(12.2, null), read(12.4, null), read(12.3, null)],
  { hidden: { hasOilAdditiveTrick: true } },
  { hotEngine: true }
);
ok('compression trick 1 cyl -> 12%', trickOneRes.trick === true && Math.abs(trickOneRes.basePct - 0.12) < 1e-9, trickOneRes.basePct);

const unverifiedRes = evalRes([read(7.2, null, { oiled: false }), read(12.4, null), read(12.2, null), read(12.3, null)]);
ok('compression low dry without oil -> 2% weak', unverifiedRes.verdict === 'negotiable' && unverifiedRes.coveredDefects.length === 0 && Math.abs(unverifiedRes.basePct - 0.02) < 1e-9 && unverifiedRes.findings.some((f) => f.key === 'compression_unverified'), JSON.stringify(unverifiedRes.findings));

const unreliableRes = evalRes([
  { dry: 7.2, wet: null, dryReliable: false, wetReliable: false, oiled: false, leaking: false },
  read(12.4, null), read(12.2, null), read(12.3, null),
]);
ok('compression unreliable dry -> 2% weak partial', unreliableRes.quality === 'partial' && Math.abs(unreliableRes.basePct - 0.02) < 1e-9 && unreliableRes.verdict !== 'ok', JSON.stringify(unreliableRes.findings));

const cappedRes = evalRes([
  read(6.8, 7.0, { leaking: true }), read(7.0, 7.2, { leaking: true }),
  read(7.8, 12.4), read(7.9, 12.5),
]);
ok('compression sum capped at 25%', Math.abs(cappedRes.basePct - 0.25) < 1e-9, cappedRes.basePct);
const incompleteRes = E.evaluateCompressionResult({}, { complete: true, readings: [{ cylinder: 1, dry: 12.2, dryReliable: true }] });
ok('compression incomplete rejected', incompleteRes.complete === false && incompleteRes.basePct === 0);

ok('compression finding label', E.formatCompressionFinding({ key: 'rings_wear', cylinders: [2, 3] }).includes('колец') && E.formatCompressionFinding({ key: 'rings_wear', cylinders: [2] }).includes('#2'));
ok('rings_wear defect name', typeof E.formatDefectName('rings_wear', {}) === 'string' && E.formatDefectName('rings_wear', {}).includes('колец'));

// Торг: группа «Замер компрессии» и вычитание дефектов из общей группы «Двигатель».
const compCar = {
  askingPrice: 100000, seller: { stubbornness: 50 },
  knownDefects: ['rings_wear', 'burnt_valve', 'engine_audio'],
  compressionChecked: true,
  compressionResult: {
    complete: true, verdict: 'negotiable', trick: true, basePct: 0.25,
    findings: [
      { key: 'burnt_valve', cylinders: [2], pct: 0.14 },
      { key: 'rings_wear', cylinders: [1, 3], pct: 0.15, trick: true },
    ],
  },
};
const groups = E.buildBargainArgumentGroups(compCar);
const compGroup = groups.find((g) => g.key === 'compression');
const engineGroup = groups.find((g) => g.key === 'engine');
ok('bargain compression group exists', compGroup && Math.abs(compGroup.basePct - 0.25) < 1e-9 && compGroup.defects.includes('rings_wear') && compGroup.defects.includes('burnt_valve'), JSON.stringify(compGroup));
ok('bargain engine excludes compression defects', engineGroup && engineGroup.defects.join(',') === 'engine_audio', JSON.stringify(engineGroup));
const compGrowthCar = { ...compCar, compressionResult: { ...compCar.compressionResult, trick: false, basePct: 0.14, findings: [{ key: 'burnt_valve', cylinders: [2], pct: 0.14 }] }, knownDefects: ['burnt_valve'] };
const compHints0 = E.getBargainArgumentHints(compGrowthCar, { perks: { bargain: 0 } }).find((g) => g.key === 'compression');
const compHints5 = E.getBargainArgumentHints(compGrowthCar, { perks: { bargain: 5 } }).find((g) => g.key === 'compression');
ok('bargain compression hint grows with bargain perk', compHints0 && compHints5 && compHints5.discount > compHints0.discount, (compHints0 && compHints0.discount) + ' -> ' + (compHints5 && compHints5.discount));
const compPct5 = E.getBargainGroupPct(compGroup, compCar, { perks: { bargain: 5 } });
ok('bargain compression pct capped at 25%', Math.abs(compPct5 - 0.25) < 1e-9, compPct5);
const compUsedCar = { ...compCar, usedDefectArgs: ['compression', 'rings_wear', 'burnt_valve'] };
const usedGroups = E.buildBargainArgumentGroups(compUsedCar);
ok('bargain used compression group removed', !usedGroups.some((g) => g.key === 'compression'));
const compBaseCar = { ...compCar, compressionResult: { ...compCar.compressionResult, trick: false, basePct: 0.14, findings: [{ key: 'burnt_valve', cylinders: [2], pct: 0.14 }] }, knownDefects: ['burnt_valve'] };
const baseComp = E.buildBargainArgumentGroups(compBaseCar).find((g) => g.key === 'compression');
ok('bargain compression base pct 14% at rank 0', Math.abs(E.getBargainGroupPct(baseComp, compBaseCar, { perks: {} }) - 0.14) < 1e-9);

const normalCompCar = { askingPrice: 100000, seller: { stubbornness: 50 }, knownDefects: ['engine_audio'], compressionChecked: true, compressionResult: { complete: true, verdict: 'ok', findings: [] } };
const engineNormal = normalCompCar.knownDefects.length ? { key: 'engine', defects: ['engine_audio'], basePct: 0 } : null;
ok('normal compression weakens engine argument x0.75', Math.abs(E.getBargainGroupPct(engineNormal, normalCompCar, { perks: {} }) - 0.085 * 0.75) < 1e-9, E.getBargainGroupPct(engineNormal, normalCompCar, { perks: {} }));
const engineNoComp = E.getBargainGroupPct(engineNormal, { askingPrice: 100000, knownDefects: [] }, { perks: {} });
ok('engine argument unchanged without compression', Math.abs(engineNoComp - 0.085) < 1e-9);
const weakHints = E.getBargainArgumentHints({ ...normalCompCar, usedDefectArgs: [] }, { perks: {} }).find((g) => g.key === 'engine');
ok('normal compression hint shows engine discount', weakHints && weakHints.discount > 0);

// Оценка и ремонт: кольца видны в полной оценке, ИИ-ремонт учитывает капремонт ЦПГ.
const ringSample = E.generateCarLot(11, 'Москва', 'budget', 5);
const ringClean = JSON.parse(JSON.stringify(ringSample));
ringClean.hidden.pistonRings = [false, false, false, false];
ringClean.hasRingsWear = false;
const ringDirty = JSON.parse(JSON.stringify(ringSample));
ringDirty.hidden.pistonRings = [true, false, false, false];
ringDirty.hasRingsWear = true;
const ringCleanEst = E.getCarMarketEstimate(ringClean).estimate;
const ringDirtyEst = E.getCarMarketEstimate(ringDirty).estimate;
ok('rings lower full market estimate', ringDirtyEst < ringCleanEst, ringDirtyEst + ' vs ' + ringCleanEst);
const aiClean = E.getAiRepairEstimate({ ...ringClean, obdErrors: [], hasRodKnock: false, hasEmulsion: false, hasValveDefect: false, hasInjectorClog: false, knownDefects: [], hasRingsWear: false, hidden: { ...ringClean.hidden, pistonRings: [false, false, false, false] } }, { perks: {}, mastery: {}, equipment: {} });
const aiRings = E.getAiRepairEstimate({ ...ringClean, obdErrors: [], hasRodKnock: false, hasEmulsion: false, hasValveDefect: false, hasInjectorClog: false, knownDefects: ['rings_wear'], hasRingsWear: true, hidden: { ...ringClean.hidden, pistonRings: [true, false, false, false] } }, { perks: {}, mastery: {}, equipment: {} });
ok('AI repair estimate includes rings repair', aiRings > aiClean, aiRings + ' vs ' + aiClean);
const achNew = Object.fromEntries(E.ACHIEVEMENTS_DB.map(a => [a.id, a]));
ok('compression achievements registered', Boolean(achNew.compression_check && achNew.additive_caught));
okSrc('compression modal template embedded', src.includes('id="compression-game-template"'));
okSrc('compression modal used in JSX', src.includes('<CompressionGameModal'));
okSrc('compression fee 1000 in inspect', src.includes('Компрессометр и работа обойдутся в 1 000 ₽'));
okSrc('compression legacy 800 button removed', !src.includes('Измерить компрессию (800 ₽)'));
okSrc('compression jumpstart 500', src.includes('Прикуривание АКБ') && src.includes("fromCash = Math.min(cashNow, 500)"));
okSrc('compression group merged in bargaining', src.includes("defectArgKey === 'compression'") && src.includes("case 'compression': pct = Math.min(0.25"));
okSrc('old instant workbench compression removed', !src.includes('Найдено: ${found.map(d => formatDefectName(d, car)).join')); 

// 11. Транспортный аудит (P0/P1): событийные лоты, доступность городов, спрос, ночной аудит.
const starterCities = ['Москва', 'Подольск', 'Тверь', 'Владивосток', 'Хабаровск', 'Благовещенск', 'Новосибирск', 'Омск', 'Красноярск', 'Самара', 'Казань', 'Краснодар'];
const noDirections = starterCities.filter(origin => !E.CITIES_DB.some(c => c.name !== origin && c.minLvl <= 1 && E.getDistance(origin, c.name) <= E.getMaxTravelDistByLevel(1)));
ok('travel: every starter city has >=1 direction at level 1', noDirections.length === 0, noDirections.join(', '));
ok('travel: far-east cities not all locked to level 6', E.CITIES_DB.filter(c => ['Владивосток', 'Хабаровск', 'Благовещенск'].includes(c.name)).every(c => c.minLvl <= 2), JSON.stringify(E.CITIES_DB.filter(c => ['Владивосток', 'Хабаровск', 'Благовещенск'].includes(c.name)).map(c => c.name + ':' + c.minLvl)));
const capsule = E.generateTimeCapsuleCar('Тверь');
const vip = E.generateAviationLuxuryCar('Тверь');
ok('travel: capsule asking is 85% of market (not deep discount)', Math.abs(capsule.askingPrice / capsule.marketValue - 0.85) < 0.01, capsule.askingPrice + '/' + capsule.marketValue);
ok('travel: vip asking is 92% of market', Math.abs(vip.askingPrice / vip.marketValue - 0.92) < 0.01, vip.askingPrice + '/' + vip.marketValue);
okSrc('travel: capsule event chance lowered to 3%', src.includes('} else if (roll < 0.38 && capsuleReady) {'));
okSrc('travel: vip event chance lowered to 3% + luxury unlock gate', src.includes('if (roll < 0.03 && vipReady) {') && src.includes('MARKET_TIER_UNLOCK.luxury') && src.includes('luxuryUnlocked'));
okSrc('travel: road loot cooldowns persisted', src.includes('roadLootDays: { ...(p.roadLootDays || {}), capsule: eventDay }') && src.includes('roadLootDays: { ...(p.roadLootDays || {}), vip: eventDay }') && src.includes('(eventDay - capsuleLastDay) >= 3') && src.includes('(eventDay - vipLastDay) >= 5'));

ctx.__marketCtx = { hotSpot: null, farm: null, day: 5 };
const demandCar = { tier: 'budget', currentCity: 'Москва', city: 'Москва', marketValue: 100000, govPrice: 100000, askingPrice: 100000, customSellingPrice: 100000, mods: {}, hidden: {} };
const leadBaseMoscow = E.getListingLeadDays(demandCar, 5, '', true);
ctx.__marketCtx = { hotSpot: null, farm: null, day: 5 };
const leadBaseVld = E.getListingLeadDays({ ...demandCar, currentCity: 'Владивосток', city: 'Владивосток' }, 5, '', true);
ok('demand: Moscow lead days shorter than Vladivostok', leadBaseMoscow < leadBaseVld, leadBaseMoscow + ' vs ' + leadBaseVld);
ctx.__marketCtx = { hotSpot: { cityName: 'Москва', tier: 'any', bonusPct: 20, expiresDay: 6 }, farm: null, day: 5 };
const leadHot = E.getListingLeadDays(demandCar, 5, '', true);
ctx.__marketCtx = { hotSpot: null, farm: { cityName: 'Москва', days: 5 }, day: 5 };
const leadFatigued = E.getListingLeadDays(demandCar, 5, '', true);
ok('demand: hot spot speeds up and farm fatigue slows lead days', leadHot < leadBaseMoscow && leadFatigued > leadBaseMoscow, 'base=' + leadBaseMoscow + ' hot=' + leadHot + ' fatigue=' + leadFatigued);
const modPlain = (ctx.__marketCtx = { hotSpot: null, farm: null, day: 5 }, E.getSaleDemandMod(demandCar, 'Москва'));
ctx.__marketCtx = { hotSpot: null, farm: { cityName: 'Москва', days: 5 }, day: 5 };
const modFatigue = E.getSaleDemandMod(demandCar, 'Москва');
ok('demand: getSaleDemandMod includes farm fatigue', modFatigue < modPlain, modPlain + ' -> ' + modFatigue);
ctx.__marketCtx = { hotSpot: null, farm: null, day: 5 };
okSrc('demand: live call loop recomputes lead days and multiplies chance', src.includes('liveLeadDays') && src.includes('const callChance = Math.min(0.9, baseChance * pick.demandMod)') && src.includes('getListingLeadDays(car, callPlayer.level, callPlayer.homeCluster, true)'));

okSrc('travel nights: advanceTravelTime performs overnight audit', src.includes('const advanceTravelTime = (mins, label = \'\')') && src.includes('processCarrierTransitNight(currentDeliveries, currentGarage, nightPlayer, nightDay)') && src.includes('BALANCE_CONFIG.calculateOvernightDeductions(nightPlayer)'));
okSrc('travel nights: arrival uses advanceTravelTime and passes summary', src.includes('const nightSummary = advanceTravelTime(totalMinutes, `Прибытие в г. ${targetCity}`);') && src.includes('appliedBuff,') && src.includes('nightSummary') && src.includes('setTravelArrivalSummary({'));
okSrc('travel nights: arrival modal shows night summary', src.includes('Ночёвок в пути: {ns.nights}'));
okSrc('travel lock: distinct level vs distance reasons', src.includes('levelLocked') && src.includes('distLocked') && src.includes('Нужен ${c.minLvl} уровень города'));

// 12. Диагностический аудит P0/P1: полы торга, ЭБУ/SRS, учёт сделок, маржа.
const bargainCar = {
  tier: 'budget', pricingModel: 2, askingPrice: 100000, agreedPrice: 100000, absoluteFloor: 70000,
  seller: { minFloorPct: 0.88, stubbornness: 50, maxPatience: 5 }, mods: {}, hidden: {}, paint: {}
};
const bFloors = E.getSellerBargainFloors(bargainCar);
ok('bargain: canonical soft floor 88% of asking', bFloors.softFloor === 88000, bFloors.softFloor);
ok('bargain: hard absolute never below 70%, flexible >= absolute and <= soft', bFloors.absoluteFloor >= 70000 && bFloors.flexibleFloor >= bFloors.absoluteFloor && bFloors.flexibleFloor <= bFloors.softFloor, JSON.stringify(bFloors));
okSrc('bargain: currentFloor no longer collapses to agreedPrice', !src.includes('Math.min(roundPrice(baseAsking * archFloorPct), updatedAgreedPrice)') && src.includes('const { absoluteFloor, softFloor } = getSellerBargainFloors(liveCar)'));
okSrc('bargain: early refusal only at hard absoluteFloor', src.includes('const isAtFloor = updatedAgreedPrice <= absoluteFloor;'));
okSrc('bargain: hints and placeholder use canonical floors', src.includes('const sellerFloor = getSellerBargainFloors(car).flexibleFloor;') && src.includes('const floors = getSellerBargainFloors(car);'));
okSrc('bargain: 800ms window locked + input disabled while seller types', src.includes('nowMs - guard.lockedAt < 1000') && src.includes('isSellerTyping={isSellerTyping}') && src.includes('const busy = Boolean(isBlocked || isSellerTyping)'));
okSrc('bargain: initial message uses functional update and live car', src.includes("setMarketCars(prev => prev.map(c => {") && src.includes('const liveCar0 = marketCarsRef.current?.find'));

const classic07 = { make: 'Vzlet', model: 'Classic 07', category: 'budget', tier: 'budget', years: [2004, 2006, 2008], year: 2004, engineType: 'atmospheric', hasEcu: true, hasCanBus: false };
const c07specs = E.getCarSpecs(classic07);
ok('ecu: Classic 07 is injection with ECU but no CAN', c07specs.hasEcu === true && c07specs.hasCanBus === false, JSON.stringify(c07specs));
ok('ecu: 2004 budget has no SRS; 2008 budget gets SRS', E.getCarSpecs(classic07).hasAirbags === false && E.getCarSpecs({ ...classic07, years: undefined, year: 2008 }).hasAirbags === true);
ok('ecu: diag is consistent with hasCanBus (2004 and 2008)', E.getCarDiagInfo(classic07).diagType === 'gen2_kline' && E.getCarDiagInfo({ ...classic07, year: 2008 }).diagType === 'gen2_kline', E.getCarDiagInfo(classic07).diagType + '/' + E.getCarDiagInfo({ ...classic07, year: 2008 }).diagType);
const cheb = { make: 'RUNE', model: 'Cheburek 2101', category: 'budget', tier: 'budget', year: 1980, engineType: 'carburetor', hasEcu: false, hasCanBus: false };
ok('ecu: carburetor has no ECU/SRS and gen1 diag', E.getCarSpecs(cheb).hasEcu === false && E.getCarSpecs(cheb).hasAirbags === false && E.getCarDiagInfo(cheb).diagType === 'gen1_carb');
ok('ecu: profile respects explicit hasEcu=false', E.getCarEcuProfile({ ...classic07, hasEcu: false }).hasEcu === false);
okSrc('ecu: SRS module and masked_srs gated by real airbags', src.includes('hasMaskedSRS: (isClassicCarb || !actualHasAirbags) ? false : !!arch.tricks?.maskedSRS') && src.includes('if (actualHasAirbags) {') && src.includes('m.id === \'srs\' && !obdProfile.hasAirbags'));
okSrc('ecu: OBD scan blocked without ECU and phantom P0171 unreachable', src.includes('if (!obdProfile.hasEcu) {') && src.includes('obdProfile.hasAirbags && activeCar.hidden?.hasMaskedSRS'));

const saleCar = {
  tier: 'comfort', pricingModel: 2, buyPrice: 100000, repairSpent: 10000, marketValue: 180000, govPrice: 180000,
  askingPrice: 180000, currentValue: 180000, reservedDeposit: 20000, mods: {}, hidden: {}, paint: {},
  easterEgg: { id: 'cool_plate', title: 'Крутая блакатка', bonusPrice: 5000, value: 5000, percent: 0.05 }
};
const saleAcct = E.getSaleAccounting(saleCar, 150000);
ok('sale: accounting includes egg once and respects reserved deposit', saleAcct.profit === 49000 && saleAcct.grossSale === 159000 && saleAcct.finalPayment === 139000, JSON.stringify({ profit: saleAcct.profit, gross: saleAcct.grossSale, finalPayment: saleAcct.finalPayment, egg: saleAcct.eggBonus }));
const saleAcctNoDep = E.getSaleAccounting({ ...saleCar, reservedDeposit: 0 }, 150000);
ok('sale: finalPayment differs only by deposit', saleAcctNoDep.finalPayment === 159000 && saleAcctNoDep.profit === saleAcct.profit, saleAcctNoDep.finalPayment + '/' + saleAcctNoDep.profit);
okSrc('sale: share margin/push/wholesale bestDeal use unified accounting', src.includes('marginPct: dealMarginPct') && src.includes('(Навар: +${totalDealProfit.toLocaleString()} ₽)') && src.includes('bestDeal: (!prev.bestDeal || dealProfit > prev.bestDeal.profit) ? wholesaleDeal : prev.bestDeal'));
okSrc('sale: auction purchase counted in carsBought and bank car_buy', src.includes('carsBought: prev.carsBought + 1, carPurchaseCosts: prev.carPurchaseCosts + finalPrice') && src.includes("finalPrice, 'car_buy');"));

ok('margin: legacy pricingModel no longer inflates caps', E.getMaxMarkupForTier('budget', 20, 1) === E.getMaxMarkupForTier('budget', 20, 2), E.getMaxMarkupForTier('budget', 20, 1));
const appraisalCar = { tier: 'budget', category: 'budget', pricingModel: 2, year: 2020, baseMarketValue: 200000, marketValue: 200000, govPrice: 200000, buyPrice: 100000, repairSpent: 0, mods: {}, hidden: {}, paint: {} };
const appraisal = E.getMarkupAnalysis(appraisalCar, 150000, 100000, 1);
ok('margin: ordinary-lot maxAllowed capped at +35% to cost', appraisal.maxAllowedRub <= 135000, appraisal.maxAllowedRub + ' vs ' + appraisal.effectiveMarket);
okSrc('margin: garage valuation uses full estimate (same as buyers)', !src.includes('getCarMarketEstimate(targetCar, { onlyKnownDefects: true })') && !src.includes('getMarkupAnalysis(targetCar, sellingPrice, baseCost, player.level, { onlyKnownDefects: true })'));
okSrc('margin: egg excluded from appraisal foundBonus', src.includes('// P1: car.easterEgg не входит в оценку') && !src.includes('...(car.easterEgg ? [car.easterEgg] : [])'));

// 13. P2/P3: звёзды терпения, эндоскоп, вёрстка, риск/время поездок, дневной отчёт.
const starsZero = E.getPatienceStars({ patience: 0, seller: { maxPatience: 5 } });
const starsPlus = E.getPatienceStars({ patience: 7 });
ok('patience: 0 stars stays 0 (no maxPatience fallback)', starsZero.value === 0 && starsZero.text === '☆☆☆☆☆', starsZero.text);
ok('patience: >5 shows stars plus remainder', starsPlus.value === 7 && starsPlus.text.endsWith('+2'), starsPlus.text);
okSrc('patience: all seller cards use getPatienceStars', src.includes('getPatienceStars(selectedCar).text') && src.includes('getPatienceStars(activeCar).text') && !src.includes('patienceCount = selectedCar?.patience ||'));

okSrc('endoscope: protocol photos saved in car and restored on car change', src.includes('endoscopePhotos: endoscopeInspection.photos.slice(0, 12)') && src.includes('activeCar?.endoscopePhotos') && src.includes("endoscopeSource: 'market'"));
okSrc('endoscope: garage/repair source does not show 0/12 as unverified', src.includes("endoscopeSource === 'workbench' || endoscopeSource === 'repair'") && src.includes('Проверено в гараже (без фото)'));
okSrc('obd UI: module list is dynamic / no ECU message', src.includes('ЭБУ отсутствует — OBD-сканер недоступен') && src.includes('activeCar.obdModules?.length ? activeCar.obdModules'));

okSrc('args dropdown: above sticky header, taller, detail wraps', src.includes('max-h-[45dvh] overflow-y-auto overscroll-contain') && src.includes('z-[60]') && src.includes('line-clamp-2 whitespace-normal break-words'));
okSrc('stethoscope: node title truncates separately, icons/check do not squeeze', src.includes('flex items-center gap-1.5 min-w-0 flex-1') && src.includes('<span className="truncate">{node.title}</span>') && src.includes('ml-1.5 text-emerald-400 font-black text-xs shrink-0'));
okSrc('stethoscope: idle status no longer truncated', src.includes('font-medium whitespace-nowrap'));

okSrc('travel: intercept risk UI matches 2/12/38', src.includes("travelState.mode === 'train' ? 'Риск перехвата 12%' : 'Риск перехвата 2%'"));
okSrc('travel: plane/train time distance-based', src.includes('gameMinutes = Math.max(120, Math.round((dist / 800) * 60))') && src.includes('const trainSpeed = dist <= 150 ? 140 : 90;') && src.includes('Math.round((dist / trainSpeed) * 60)'));
okSrc('travel: poputka texts use actual hours', src.includes('${travelHoursLabel} на попутке') && src.includes('После ${travelHoursLabel} в убитой машине'));
okSrc('travel: stale target cleared on other city/arrival', src.includes('targetedCarObj && targetedCarObj.city === cityObj.name') && src.includes('else if (targetedCarId) setTargetedCarId(null);'));
okSrc('travel: arrival clears road event overlay', src.includes('setActiveTravelEvent(null);') && src.includes('setTargetedCarId(null);'));
okSrc('travel: carrier/fuel expenses in daily stats and report', src.includes('carrierCosts: (prev.carrierCosts || 0) + quote.cost') && src.includes('fuelCosts: (prev.fuelCosts || 0) + result.fuelCost') && src.includes('dailyReportModal.stats.carrierCosts') && src.includes('dailyReportModal.stats.fuelCosts'));
okSrc('travel: branch free slots use canonical helper', src.includes('const freeSlotsCount = getBranchFreeSlotsWithIncoming(branches, garage, deliveries, branch.id);'));
okSrc('travel: road event pauses countdown and arrival leaves updater', src.includes('if (activeTravelEventRef.current) return;') && src.includes('completeTravelArrival(prev);') && src.includes('const prev = travelStateRef.current;'));
okSrc('travel: self-drive blocks reserved/contract car', src.includes("reason: 'CAR_RESERVED'") && src.includes('car.reservedDeposit || car.reservedBuyer || car.reservedOffer || car.contractId || car.isReserved'));
okSrc('travel: purchase blocked while in transit', src.includes('Покупка автомобиля доступна только после прибытия в город'));
okSrc('travel: chat blocked in transit; market button targets destination', src.includes('Торг с продавцом доступен только после прибытия в город') && src.includes('setMarketFilter(prev => ({ ...prev, city: destCity }))'));
okSrc('travel: self-drive respects city level and distance limit', src.includes("reason: 'CITY_LEVEL_LOCKED'") && src.includes("reason: 'DISTANCE_LIMIT'") && src.includes('const selfDriveMaxDist = getMaxTravelDistByLevel(selfDriveLevel);'));
okSrc('travel: marketCtx updated before night rotation', src.includes('window.__marketCtx = { hotSpot: nextHotSpot, farm: nextFarmCity, day: nextD };') && src.indexOf('window.__marketCtx = { hotSpot: nextHotSpot') < src.indexOf('// 3. Ротация рынка:'));
okSrc('travel: arrival duration shows minutes under one hour', src.includes('travelTimeMinutes >= 60 ? `${Math.round(travelArrivalSummary.travelTimeMinutes / 60)} ч` : `${travelArrivalSummary.travelTimeMinutes} мин`'));
okSrc('travel: logistics discount clamp matches max rank', src.includes('const logDiscount = Math.max(0.50, 1 - ((player.perks.logistics || 0) * 0.10));') && !src.includes('Math.max(0.40, 1 - ((player.perks.logistics || 0) * 0.10))'));
okSrc('travel: KASKO rate 0.05% with 500 min and proportional payout text', src.includes('INSURANCE_RATE: 0.0005') && src.includes('Math.max(500, Math.round(carVal * (cfg.INSURANCE_RATE || 0.0005)))') && src.includes('0.5% стоимости (мин. 7 500 ₽)') && src.includes('0.05%'));
okSrc('toast: inspect padding measured from real toast height', src.includes('const [pushToastHeight, setPushToastHeight]') && src.includes('pushToastHeight + 12') && src.includes('ref={pushToastRef}'));
okSrc('travel: branch rent respects city minLvl', src.includes('Для аренды филиала в г. ${city.name} нужен ${city.minLvl} уровень города'));
okSrc('travel: short train uses high-speed and is not slower than poputka', src.includes('const trainSpeed = dist <= 150 ? 140 : 90;') && src.includes('Math.max(dist <= 150 ? 40 : 60, Math.round((dist / trainSpeed) * 60))'));
okSrc('contracts: sale and reward accounted in dailyStats/bestDeal/totalProfit', src.includes('const contractProfit = Math.max(0, profit) + contractReward;') && src.includes('carSalesRevenue: (prev.carSalesRevenue || 0) + totalIncome') && src.includes('bestDeal: (!prev.bestDeal || contractProfit > prev.bestDeal.profit) ? contractDeal : prev.bestDeal') && src.includes('totalProfit: p.totalProfit + contractProfit'));

// 14. Аудит экономики: P0 ГРЗ-распил, P1 допы/контракты/бонусы/OBD, P2 флаги/блог.
okSrc('economy P0: plate scrap pays markup, not inflated value', src.includes('markup: Number(plateItem.markup) || 15000') && src.includes("const plateBase = itemKey === 'plate'") && src.includes('getPlateScrapMarkup(car) || Number(income) || 0') && src.includes("partOutItem(targetCar.id, 'plate', plateVal)"));
okSrc('economy P1 F2: mods count in estimate and part-out pays 50%', src.includes('const modsExtra = Math.max(0, Number(car.mods?.audio?.value) || 0)') && src.includes('Аудио и диски: +') && src.includes('const wheelsSell = Math.round(wheelsVal * 0.5);') && src.includes('const audioSell = Math.round(audioVal * 0.5);') && src.includes("partOutItem(targetCar.id, 'wheels', wheelsSell)") && src.includes("partOutItem(targetCar.id, 'sub', audioSell)"));
okSrc('economy P1 F3: contracts reward 4%, offer+reward within saleLimit, paid/limited reroll', src.includes('const reward = Math.round((budget * 0.04) / 1000) * 1000;') && src.includes('const offerCap = Math.max(1000, saleLimit - contractReward);') && src.includes('const targetPrice = Math.min(offerCap,') && src.includes('const refreshCost = 3000;') && src.includes('if (usedToday >= 2)'));
okSrc('economy P1 F4: coding/legal/original fees are proportional', src.includes('function getProCodingCost(car)') && src.includes('const codingCost = getProCodingCost(targetCar);') && src.includes('function getLegalizationFee(car)') && src.includes('const fee = getLegalizationFee(car);') && src.includes('carPriceBasis * 0.01') && src.includes('getProCodingCost(targetCar).toLocaleString()'));
okSrc('economy P1 F5: ELM reset refreshes price; major/vip can uncover deception', src.includes('// P1 F5: после сброса ошибок пересчитываем цену/пол') && src.includes("buyer.type === 'major' || buyer.type === 'vip'"));
okSrc('economy P2 F8: capsule/VIP marked as special resale', src.includes("specialTag: 'Капсула времени',") && src.includes('specialTag: \'VIP-Аукцион\',') && src.includes('isCapsule: true') && src.includes('isAuctionCar: true'));
okSrc('economy P2 F9: blog video costs 5 energy', src.includes('const blogEnergyCost = 5;') && src.includes('energy: Math.max(0, (p.energy || 0) - blogEnergyCost)'));

const modsSample = { tier: 'business', category: 'business', pricingModel: 2, buyPrice: 0, repairSpent: 0, baseMarketValue: 1000000, marketValue: 1000000, govPrice: 1000000, currentValue: 1000000, hidden: {}, paint: {} };
const estNoMods = E.getCarMarketEstimate({ ...modsSample, mods: {} }).estimate;
const estWithMods = E.getCarMarketEstimate({ ...modsSample, mods: { hasSub: true, hasWheels: true, audio: { value: 50000 }, wheels: { value: 100000 } } }).estimate;
ok('economy: audio+wheels add 150k to market estimate', estWithMods - estNoMods === 150000, estWithMods + ' vs ' + estNoMods);
ok('economy: pro coding cost 1% (min 5k)', E.getProCodingCost({ currentValue: 50000000 }) === 500000 && E.getProCodingCost({ currentValue: 100000 }) === 5000, E.getProCodingCost({ currentValue: 50000000 }) + '/' + E.getProCodingCost({ currentValue: 100000 }));
ok('economy: legalization fee 1% (min 50k)', E.getLegalizationFee({ baseMarketValue: 50000000 }) === 500000 && E.getLegalizationFee({ baseMarketValue: 100000 }) === 50000, E.getLegalizationFee({ baseMarketValue: 50000000 }) + '/' + E.getLegalizationFee({ baseMarketValue: 100000 }));
const economyContract = E.generateContractData('c1', 0, 10);
ok('economy: contract reward is 4% of budget', economyContract.reward === Math.round((economyContract.budget * 0.04) / 1000) * 1000, economyContract.reward + '/' + economyContract.budget);
ok('economy: freelance payout boosted ×1.75', E.getFreelancePayout({ price: 1000 }, { perks: {} }) === 1750, E.getFreelancePayout({ price: 1000 }, { perks: {} }));
okSrc('economy P2 F6: garage auction start 140-180k, buyout +45k', src.includes('const startPrice = 140000 + Math.floor(Math.random() * 5) * 10000;') && src.includes('buyoutPrice: startPrice + 45000'));
okSrc('economy P2 F7: body repair quote respects real cost cap', src.includes('const estimateBefore = getCarMarketEstimate(car).estimate;') && src.includes('bodyParts: simBody }).estimate;') && !src.includes('getCarMarketEstimate(car, { ignoreCostCap: true }).estimate'));
okSrc('economy P2 F11: holding fee 0.08%/day', src.includes('Math.round(carValue * 0.0008)'));
const legacyPlateMarkup = E.getPlateScrapMarkup({ mods: { coolPlateObj: { plate: 'М555ММ154', title: 'Три пятёрки', value: 240000 } } });
ok('economy leftovers: legacy titled plate computes markup from text, not inflated value', legacyPlateMarkup > 0 && legacyPlateMarkup < 240000, legacyPlateMarkup);
const foundPlateMarkup = E.getPlateScrapMarkup({ mods: { coolPlateObj: { plate: 'А777МР777', title: 'Спецсерия АМР', value: 30000 } } });
ok('economy regression: trunk-found plate payout capped by stored value', foundPlateMarkup === 30000, foundPlateMarkup);
okSrc('economy regression: new found plate stores markup=bonus', src.includes('value: bonus,') && src.includes('markup: bonus,') && src.includes('return Math.min(Number(ev.markup), Number(obj.value) || Number(ev.markup));'));
okSrc('economy leftovers: legacy plate fallback used by partOut and both UIs', src.includes('getPlateScrapMarkup(car) || Number(income) || 0') && src.includes('Number(plateObj.markup) || Number(plateObj.value)') === false && src.includes('getPlateScrapMarkup(selectedCar)') && src.includes('getPlateScrapMarkup(targetCar)'));
okSrc('economy leftovers: carb original adds 1% car value', src.includes('const basis = Math.max(100000, Number(car?.currentValue) || 0, Number(car?.marketValue) || 0, Number(car?.baseMarketValue) || 0);') && src.includes('final += Math.round(basis * 0.01);'));
okSrc('economy leftovers: all buyers cut for stripped mods', src.includes('if (hasStripped) {') && src.includes('const dislikesStripped =') && src.includes('const cutPct = dislikesStripped ?'));
okSrc('economy leftovers: totalModsVal uses 50% sell values in both UIs', src.includes('(selectedCar.mods?.hasWheels ? wheelsSell : 0) + (selectedCar.mods?.hasSub ? audioSell : 0)') && src.includes('(targetCar.mods?.hasWheels ? wheelsSell : 0) + (targetCar.mods?.hasSub ? audioSell : 0)'));
okSrc('economy leftovers: freelance UI uses payout helper and updated promo', src.includes('getFreelancePayout(activeFreelanceOrder, player).toLocaleString()') && src.includes('3 500 – 9 000 ₽') && !src.includes('2 000 – 5 000 ₽'));
okSrc('economy leftovers: coding/legalization added to repairSpent; contract refusal uses targetPrice', src.includes('repairSpent: (Number(c.repairSpent) || 0) + codingCost') && src.includes('repairSpent: (Number(c.repairSpent) || 0) + fee') && src.includes('if (targetPrice > contract.budget * 1.08'));
(() => {
  const partialStart = src.indexOf('const partialCar = {');
  const sellerStart = src.indexOf('const sellerView = getCarMarketEstimate(partialCar', partialStart);
  const partialBlock = partialStart >= 0 && sellerStart > partialStart ? src.slice(partialStart, sellerStart) : '';
  ok('economy: sellerView asking includes audio/wheels mods', partialBlock.includes('audio,') && partialBlock.includes('wheels,') && partialBlock.includes('hasSub: Boolean(audio && audio.value > 0)'), partialBlock.length);
})();

console.log(`\nSMOKE: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
