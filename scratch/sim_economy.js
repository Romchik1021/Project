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
    mechCost = 3500;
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
  const { generateCarLot, calculateSellerFloors, getCarMarketEstimate, getMarkupAnalysis, getCarBodyParts } = env;

  const TIERS = ['budget', 'comfort', 'business', 'premium', 'sport', 'luxury'];
  const results = {};

  for (const tier of TIERS) {
    results[tier] = {
      A: [],
      B: [],
      C: [],
      D: []
    };

    for (let i = 0; i < carsPerTier; i++) {
      const car = generateCarLot(i + 1, null, tier);

      // Strategy A («вслепую»): buy askingPrice, repair nothing, sell at Market
      {
        const buyPrice = car.askingPrice;
        const estInfo = getCarMarketEstimate(car);
        const salePrice = estInfo.estimate;
        const profit = salePrice - buyPrice;
        const roi = (profit / buyPrice) * 100;
        results[tier].A.push(roi);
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
      }
    }
  }

  // Aggregate summary
  const summary = {};
  for (const tier of TIERS) {
    summary[tier] = {
      A: getPercentiles(results[tier].A),
      B: getPercentiles(results[tier].B),
      C: getPercentiles(results[tier].C),
      D: getPercentiles(results[tier].D)
    };
  }

  return { results, summary };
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

const baselineReport = `### Отчёт симулятора экономики (Baseline ДО изменений)

| Tier | Стратегия A (Вслепую) [p10 / med / p90] | Стратегия B (Вслепую на Макс) [p10 / med / p90] | Стратегия C (Торг + Ремонт) [p10 / med / p90] | Стратегия D (Профи + Детейл) [p10 / med / p90] |
|---|---|---|---|---|
| **budget** | +11.5% / **+30.7%** / +54.3% | +39.4% / **+63.4%** / +93.1% | +2.3% / **+30.3%** / +55.3% | +42.4% / **+87.7%** / +126.6% |
| **comfort** | +4.9% / **+19.4%** / +34.9% | +28.0% / **+45.7%** / +64.5% | +38.2% / **+51.2%** / +65.7% | +101.6% / **+121.6%** / +144.2% |
| **business** | -1.5% / **+11.5%** / +26.1% | +18.1% / **+33.8%** / +51.4% | +38.6% / **+49.4%** / +65.1% | +102.3% / **+117.6%** / +144.0% |
| **premium** | -1.3% / **+12.2%** / +26.9% | +18.4% / **+34.6%** / +52.3% | +43.3% / **+54.5%** / +69.6% | +110.5% / **+126.2%** / +151.5% |
| **sport** | -1.1% / **+12.0%** / +26.7% | +20.7% / **+36.6%** / +54.6% | +42.1% / **+56.2%** / +69.3% | +109.9% / **+133.9%** / +153.1% |
| **luxury** | -20.6% / **-3.0%** / +18.8% | -4.7% / **+16.4%** / +42.6% | +14.2% / **+36.9%** / +58.9% | +67.9% / **+101.8%** / +135.7% |
`;

if (require.main === module) {
  const { summary } = runEconomySimulation(5000, 42);
  const afterReport = formatReportTable(summary, 'Отчёт симулятора экономики (ПОСЛЕ FIX-P2: привязка к рыночной оценке)');
  
  const fullReport = `${baselineReport}\n${afterReport}\n`;
  console.log('\n' + fullReport);

  const reportPath = path.resolve(__dirname, 'sim_economy_report.md');
  fs.writeFileSync(reportPath, fullReport, 'utf8');
  console.log(`Saved report to ${reportPath}`);
}

module.exports = {
  runEconomySimulation,
  formatReportTable
};
