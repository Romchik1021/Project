const fs = require('fs');
const path = require('path');
const vm = require('vm');

// 1. Seeded PRNG (mulberry32)
function createMulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 2. Compile and load environment from index.html
function loadGameEnvironment(seed = 123456789) {
  const htmlPath = path.resolve(__dirname, '../index.html');
  const babelPath = path.resolve(__dirname, '../vendor/babel.min.js');

  const html = fs.readFileSync(htmlPath, 'utf8');
  const babelCode = fs.readFileSync(babelPath, 'utf8');

  const startTag = '<script type="text/babel">';
  const endTag = '</script>';
  const sIdx = html.indexOf(startTag);
  const eIdx = html.lastIndexOf(endTag);
  const code = html.slice(sIdx + startTag.length, eIdx);

  // Compile with Babel
  const babelCtx = { window: {}, console };
  vm.createContext(babelCtx);
  vm.runInContext(babelCode, babelCtx);
  const transformed = babelCtx.Babel.transform(code, { presets: ['react'] }).code;

  const noop = () => {};
  const mockEl = {
    appendChild: noop,
    removeChild: noop,
    addEventListener: noop,
    removeEventListener: noop,
    style: {},
    classList: { add: noop, remove: noop, contains: () => false },
    innerHTML: '',
    getBoundingClientRect: () => ({ top: 0, left: 0, width: 100, height: 100 })
  };

  class MockComponent {
    constructor(p) { this.props = p; this.state = {}; }
  }

  const prng = createMulberry32(seed);

  const sandbox = {
    console,
    Math: Object.create(Math),
    window: {
      addEventListener: noop,
      removeEventListener: noop,
      innerWidth: 400,
      innerHeight: 800,
      scrollTo: noop,
      location: { reload: noop },
      performance: { now: () => Date.now() }
    },
    performance: { now: () => Date.now() },
    document: {
      getElementById: () => mockEl,
      createElement: () => mockEl,
      addEventListener: noop,
      removeEventListener: noop,
      head: mockEl,
      body: mockEl,
      hidden: false
    },
    navigator: { userAgent: 'node' },
    localStorage: {
      _data: {},
      getItem(k) { return this._data[k] || null; },
      setItem(k, v) { this._data[k] = String(v); },
      removeItem(k) { delete this._data[k]; },
      clear() { this._data = {}; }
    },
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Audio: class { play() {} pause() {} },
    Image: class {},
    React: {
      Component: MockComponent,
      createElement: () => ({}),
      useState: v => [typeof v === 'function' ? v() : v, noop],
      useEffect: noop,
      useMemo: fn => fn(),
      useCallback: fn => fn,
      useRef: v => ({ current: v }),
      createContext: () => ({ Provider: () => null, Consumer: () => null }),
      memo: c => c,
      Fragment: 'Fragment'
    },
    ReactDOM: {
      createRoot: () => ({ render: noop }),
      render: noop
    },
    Lucide: {},
    lucide: { createIcons: noop }
  };

  sandbox.Math.random = prng;
  sandbox.window.window = sandbox.window;
  sandbox.window.document = sandbox.document;
  sandbox.window.Math = sandbox.Math;

  const context = vm.createContext(sandbox);
  vm.runInContext(transformed, context);

  return {
    context,
    prng,
    generateCarLot: vm.runInContext('generateCarLot', context),
    calculateSellerFloors: vm.runInContext('calculateSellerFloors', context),
    getCarMarketEstimate: vm.runInContext('getCarMarketEstimate', context),
    getMarkupAnalysis: vm.runInContext('getMarkupAnalysis', context),
    getCarBodyParts: vm.runInContext('getCarBodyParts', context),
    calculateDealExposure: vm.runInContext('calculateDealExposure', context),
    BALANCE_CONFIG: vm.runInContext('BALANCE_CONFIG', context),
    CAR_TEMPLATES: vm.runInContext('CAR_TEMPLATES', context)
  };
}

// 3. Helper: Calculate repair cost for all defects on a car
function calculateTotalRepairCost(car, getCarBodyParts) {
  let bodyCost = 0;
  const bodyParts = car.bodyParts || getCarBodyParts(car);
  Object.values(bodyParts).forEach(p => {
    if (p.status === 'bondo' || p.status === 'dent' || p.status === 'scratch' || (p.cost && p.cost > 0)) {
      bodyCost += (p.cost || (car.tier === 'budget' ? 5000 : 7000));
    }
  });

  let cylCost = 0;
  const hasCylScuffs = car.hasCylinderScuffs || (car.hidden?.cylinderScoring && car.hidden.cylinderScoring.some(Boolean));
  if (hasCylScuffs) {
    cylCost = car.tier === 'budget' ? 22000 : (car.tier === 'comfort' ? 32000 : 45000);
  }

  let emulCost = 0;
  const hasEmul = car.hasEmulsion || car.hidden?.engineSmoke;
  if (hasEmul) {
    emulCost = car.tier === 'budget' ? 14000 : (car.tier === 'comfort' ? 22000 : (car.tier === 'business' ? 32000 : 48000));
  }

  let valveCost = 0;
  const hasValves = car.hasValveDefect || (car.hidden?.valveDefects && car.hidden.valveDefects.some(Boolean)) || (car.hidden?.engineFault === 'lifters');
  if (hasValves) {
    valveCost = car.tier === 'budget' ? 12000 : (car.tier === 'comfort' ? 18000 : 26000);
  }

  let mechCost = 0;
  if (car.mechanicalDefect) {
    mechCost = (typeof car.mechanicalDefect === 'object' && car.mechanicalDefect?.cost) ? car.mechanicalDefect.cost : 3500;
  }

  let obdCost = (car.obdErrors?.length || 0) * 2500;

  return {
    total: bodyCost + cylCost + emulCost + valveCost + mechCost + obdCost,
    bodyCost,
    cylCost,
    emulCost,
    valveCost,
    mechCost,
    obdCost
  };
}

// 4. Create fully repaired clone of car
function createRepairedCar(car, getCarBodyParts, isDetailed = false) {
  const origParts = car.bodyParts || getCarBodyParts(car);
  const cleanParts = {};
  const cleanPaint = {};
  Object.keys(origParts).forEach(k => {
    cleanParts[k] = { ...origParts[k], status: 'factory', thickness: 115, cost: 0 };
    cleanPaint[k] = 115;
  });

  return {
    ...car,
    bodyParts: cleanParts,
    paint: cleanPaint,
    hasCylinderScuffs: false,
    hasEmulsion: false,
    hasValveDefect: false,
    mechanicalDefect: null,
    obdErrors: [],
    knownDefects: [],
    isDetailed,
    pricingModel: 2,
    hidden: {
      ...(car.hidden || {}),
      cylinderScoring: [false, false, false, false],
      valveDefects: [null, null, null, null],
      engineSmoke: false,
      engineFault: 'normal'
    }
  };
}

// Percentile helper
function getPercentiles(arr) {
  if (arr.length === 0) return { p10: 0, median: 0, p90: 0 };
  const sorted = [...arr].sort((a, b) => a - b);
  const p10 = sorted[Math.floor(sorted.length * 0.10)];
  const median = sorted[Math.floor(sorted.length * 0.50)];
  const p90 = sorted[Math.floor(sorted.length * 0.90)];
  return { p10, median, p90 };
}

function runEconomySimulation(carsPerTier = 5000, seed = 42) {
  console.log(`Starting Economy Simulation (${carsPerTier} cars/tier, seed=${seed})...`);
  const env = loadGameEnvironment(seed);
  const { generateCarLot, calculateSellerFloors, getCarMarketEstimate, getMarkupAnalysis, getCarBodyParts, calculateDealExposure } = env;

  const TIERS = ['budget', 'comfort', 'business', 'premium', 'sport', 'luxury'];
  const results = {};
  const dailyProfitResults = {};

  for (const tier of TIERS) {
    results[tier] = {
      A: [],
      B: [],
      C: [],
      D: []
    };
    dailyProfitResults[tier] = {
      A: [],
      B: [],
      C: [],
      D: []
    };

    for (let i = 0; i < carsPerTier; i++) {
      const car = generateCarLot(i + 1, null, tier);
      car.pricingModel = 2;

      // Strategy A («вслепую»): buy askingPrice, repair nothing, sell at Market
      {
        const buyPrice = car.askingPrice;
        const estInfo = getCarMarketEstimate(car);
        const salePrice = estInfo.estimate;
        const profit = salePrice - buyPrice;
        const roi = (profit / buyPrice) * 100;
        results[tier].A.push(roi);

        const exp = calculateDealExposure(car, salePrice, buyPrice);
        const totalSec = exp.estimatedSeconds + 5; // +5s покупка
        const profitPerDay = (profit / totalSec) * 60; // 1 игровой день = 60с
        dailyProfitResults[tier].A.push(profitPerDay);
      }

      // Strategy B («вслепую на Макс»): buy askingPrice, repair nothing, sell at maxAllowedRub
      {
        const buyPrice = car.askingPrice;
        const estInfo = getCarMarketEstimate(car);
        const analysis = getMarkupAnalysis(car, estInfo.estimate, buyPrice, 1);
        const salePrice = analysis.maxAllowedRub;
        const profit = salePrice - buyPrice;
        const roi = (profit / buyPrice) * 100;
        results[tier].B.push(roi);

        const exp = calculateDealExposure(car, salePrice, buyPrice);
        const totalSec = exp.estimatedSeconds + 5;
        const profitPerDay = (profit / totalSec) * 60;
        dailyProfitResults[tier].B.push(profitPerDay);
      }

      // Strategy C («торг»): buy initialFloor, repair all defects, sell at Market
      {
        const floors = calculateSellerFloors(car.askingPrice, car.seller, car);
        const buyPrice = car.minFloorPrice || floors.initialFloor;
        const repairInfo = calculateTotalRepairCost(car, getCarBodyParts);
        const totalCost = buyPrice + repairInfo.total;
        const repairedCar = createRepairedCar(car, getCarBodyParts, false);
        const estInfo = getCarMarketEstimate(repairedCar);
        const salePrice = estInfo.estimate;
        const profit = salePrice - totalCost;
        const roi = (profit / totalCost) * 100;
        results[tier].C.push(roi);

        const exp = calculateDealExposure(repairedCar, salePrice, totalCost);
        const totalSec = exp.estimatedSeconds + 20; // +20s торг и ремонт
        const profitPerDay = (profit / totalSec) * 60;
        dailyProfitResults[tier].C.push(profitPerDay);
      }

      // Strategy D («профи»): inspect -> absoluteFloor -> repair -> detailing -> sell maxAllowedRub
      {
        const floors = calculateSellerFloors(car.askingPrice, car.seller, car);
        const buyPrice = car.absoluteFloor || floors.absoluteFloor;
        const repairInfo = calculateTotalRepairCost(car, getCarBodyParts);
        const detailingPrice = 2500;
        const totalCost = buyPrice + repairInfo.total + detailingPrice;
        const repairedCar = createRepairedCar(car, getCarBodyParts, true);
        const estInfo = getCarMarketEstimate(repairedCar);
        const analysis = getMarkupAnalysis(repairedCar, estInfo.estimate, totalCost, 1);
        const salePrice = analysis.maxAllowedRub;
        const profit = salePrice - totalCost;
        const roi = (profit / totalCost) * 100;
        results[tier].D.push(roi);

        const exp = calculateDealExposure(repairedCar, salePrice, totalCost);
        const totalSec = exp.estimatedSeconds + 35; // +35s полный осмотр, торг, ремонт, детейлинг
        const profitPerDay = (profit / totalSec) * 60;
        dailyProfitResults[tier].D.push(profitPerDay);
      }
    }
  }

  // Aggregate summary
  const summary = {};
  const dailySummary = {};
  for (const tier of TIERS) {
    summary[tier] = {
      A: getPercentiles(results[tier].A),
      B: getPercentiles(results[tier].B),
      C: getPercentiles(results[tier].C),
      D: getPercentiles(results[tier].D)
    };
    dailySummary[tier] = {
      A: getPercentiles(dailyProfitResults[tier].A),
      B: getPercentiles(dailyProfitResults[tier].B),
      C: getPercentiles(dailyProfitResults[tier].C),
      D: getPercentiles(dailyProfitResults[tier].D)
    };
  }

  return { results, summary, dailySummary };
}

function formatReportTable(summary, title = 'Simulation Results') {
  let md = `### ${title}\n\n`;
  md += '| Tier | Стратегия A (Вслепую) [p10 / med / p90] | Стратегия B (Вслепую на Макс) [p10 / med / p90] | Стратегия C (Торг + Ремонт) [p10 / med / p90] | Стратегия D (Профи + Детейл) [p10 / med / p90] |\n';
  md += '|---|---|---|---|---|\n';

  const TIERS = ['budget', 'comfort', 'business', 'premium', 'sport', 'luxury'];
  for (const tier of TIERS) {
    const s = summary[tier];
    const fmt = p => `${p.p10 >= 0 ? '+' : ''}${p.p10.toFixed(1)}% / **${p.median >= 0 ? '+' : ''}${p.median.toFixed(1)}%** / ${p.p90 >= 0 ? '+' : ''}${p.p90.toFixed(1)}%`;
    md += `| **${tier}** | ${fmt(s.A)} | ${fmt(s.B)} | ${fmt(s.C)} | ${fmt(s.D)} |\n`;
  }
  return md;
}

function formatDailyProfitTable(dailySummary, title = 'Profit per in-game day (60s = 1 day)') {
  let md = `### ${title}\n\n`;
  md += '| Tier | Стратегия C: медианный доход / день | Стратегия D: медианный доход / день |\n';
  md += '|---|---|---|\n';

  const TIERS = ['budget', 'comfort', 'business', 'premium', 'sport', 'luxury'];
  for (const tier of TIERS) {
    const sC = dailySummary[tier].C;
    const sD = dailySummary[tier].D;
    const fmtRub = v => `${v >= 0 ? '+' : ''}${Math.round(v).toLocaleString('ru-RU')} ₽/день`;
    md += `| **${tier}** | ${fmtRub(sC.median)} | ${fmtRub(sD.median)} |\n`;
  }
  return md;
}

const p2Report = `### Отчёт симулятора экономики (P2: привязка к рыночной оценке, % штрафы)

| Tier | Стратегия A (Вслепую) [p10 / med / p90] | Стратегия B (Вслепую на Макс) [p10 / med / p90] | Стратегия C (Торг + Ремонт) [p10 / med / p90] | Стратегия D (Профи + Детейл) [p10 / med / p90] |
|---|---|---|---|---|
| **budget** | -17.8% / **-8.0%** / +2.8% | -13.9% / **-3.3%** / +8.0% | -29.3% / **+6.9%** / +34.9% | -17.4% / **+29.2%** / +58.4% |
| **comfort** | -17.2% / **-7.5%** / +3.2% | -13.9% / **-3.8%** / +7.3% | +2.1% / **+13.8%** / +26.9% | +17.1% / **+30.6%** / +45.5% |
| **business** | -18.6% / **-8.2%** / +2.7% | -16.1% / **-5.4%** / +5.8% | +4.8% / **+14.3%** / +34.4% | +17.4% / **+28.0%** / +50.8% |
| **premium** | -17.9% / **-7.5%** / +3.2% | -15.5% / **-4.8%** / +6.3% | +6.8% / **+16.6%** / +35.0% | +19.6% / **+30.8%** / +51.9% |
| **sport** | -18.5% / **-8.6%** / +2.5% | -15.2% / **-4.9%** / +6.6% | +4.9% / **+21.5%** / +34.9% | +19.6% / **+39.0%** / +54.3% |
| **luxury** | -17.0% / **-6.3%** / +5.4% | -14.5% / **-3.5%** / +8.6% | +7.9% / **+21.7%** / +37.2% | +20.4% / **+36.2%** / +54.1% |
`;

if (require.main === module) {
  const { summary, dailySummary } = runEconomySimulation(5000, 42);
  const p3Report = formatReportTable(summary, 'Отчёт симулятора экономики (P3: рублёвые штрафы + калибровка)');
  const dailyTable = formatDailyProfitTable(dailySummary, 'Метрика «Доход в игровой день» (P3, экспозиция + переговоры/ремонт)');
  
  const fullReport = `${p2Report}\n${p3Report}\n${dailyTable}\n`;
  console.log('\n' + fullReport);

  const reportPath = path.resolve(__dirname, 'sim_economy_report.md');
  fs.writeFileSync(reportPath, fullReport, 'utf8');
  console.log(`Saved report to ${reportPath}`);
}

module.exports = {
  runEconomySimulation,
  formatReportTable
};
