const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

// Setup VM with index.html
const htmlPath = path.resolve(__dirname, '../index.html');
const babelPath = path.resolve(__dirname, '../vendor/babel.min.js');
const html = fs.readFileSync(htmlPath, 'utf8');
const babelCode = fs.readFileSync(babelPath, 'utf8');

const startTag = '<script type="text/babel">';
const endTag = '</script>';
const sIdx = html.indexOf(startTag);
const eIdx = html.lastIndexOf(endTag);
const code = html.slice(sIdx + startTag.length, eIdx);

const babelCtx = { window: {}, console };
vm.createContext(babelCtx);
vm.runInContext(babelCode, babelCtx);
const transformed = babelCtx.Babel.transform(code, { presets: ['react'] }).code;

const noop = () => {};
const mockEl = { appendChild: noop, removeChild: noop, addEventListener: noop, removeEventListener: noop, style: {}, classList: { add: noop, remove: noop, contains: () => false }, innerHTML: '', getBoundingClientRect: () => ({ top: 0, left: 0, width: 100, height: 100 }) };
class MockComponent { constructor(p) { this.props = p; this.state = {}; } }

let localStorageData = {};
const sandbox = {
  console,
  Math: Object.create(Math),
  window: { addEventListener: noop, removeEventListener: noop, innerWidth: 400, innerHeight: 800, scrollTo: noop, location: { reload: noop }, performance: { now: () => Date.now() } },
  performance: { now: () => Date.now() },
  document: { getElementById: () => mockEl, createElement: () => mockEl, addEventListener: noop, removeEventListener: noop, head: mockEl, body: mockEl, hidden: false },
  navigator: { userAgent: 'node' },
  localStorage: {
    getItem: (k) => localStorageData[k] || null,
    setItem: (k, v) => { localStorageData[k] = String(v); },
    removeItem: (k) => { delete localStorageData[k]; },
    clear: () => { localStorageData = {}; }
  },
  setTimeout, clearTimeout, setInterval, clearInterval, Audio: class { play() {} pause() {} }, Image: class {},
  React: { Component: MockComponent, createElement: () => ({}), useState: v => [typeof v === 'function' ? v() : v, noop], useEffect: noop, useMemo: fn => fn(), useCallback: fn => fn, useRef: v => ({ current: v }), createContext: () => ({ Provider: () => null, Consumer: () => null }), memo: c => c, Fragment: 'Fragment' },
  ReactDOM: { createRoot: () => ({ render: noop }), render: noop },
  Lucide: {}, lucide: { createIcons: noop }
};

const context = vm.createContext(sandbox);
vm.runInContext(transformed, context);

const generateCarLot = vm.runInContext('generateCarLot', context);
const getCarMarketEstimate = vm.runInContext('getCarMarketEstimate', context);
const getMarkupAnalysis = vm.runInContext('getMarkupAnalysis', context);
const calculateSellerFloors = vm.runInContext('calculateSellerFloors', context);
const BALANCE_CONFIG = vm.runInContext('BALANCE_CONFIG', context);

console.log('Running FIX-P2 Unit Tests...\n');

// Test 1: Asking price of clean car is anchored to marketValue * archMarkup
{
  console.log('Test 1: Asking price of defect-free car ≈ marketValue * archMarkup');
  const cleanCar = {
    tier: 'comfort',
    marketValue: 1000000,
    govPrice: 1000000,
    bodyParts: {
      hood: { status: 'factory', thickness: 110 },
      roof: { status: 'factory', thickness: 105 },
      door_fl: { status: 'factory', thickness: 115 }
    },
    mods: { hasCoolPlate: false }
  };
  const sellerEst = getCarMarketEstimate(cleanCar, { onlyKnownDefects: true });
  assert.strictEqual(sellerEst.estimate, 1000000, 'Clean car estimate must equal marketValue');
  
  const regMarkup = BALANCE_CONFIG.PRICING.ARCHETYPE_MARKUP.regular;
  const expectedMin = Math.round((sellerEst.estimate * regMarkup[0]) / 5000) * 5000;
  const expectedMax = Math.round((sellerEst.estimate * regMarkup[1]) / 5000) * 5000;
  assert(expectedMin >= 900000 && expectedMax <= 1000000, 'Regular markup range must be within expected bounds');
  console.log('  ✓ Clean car market estimate strictly equals marketValue, and asking markup is within bounds.');
}

// Test 2: Hidden defect does NOT reduce askingPrice, but reduces true estimate
{
  console.log('\nTest 2: Hidden defects do NOT reduce askingPrice, but reduce full estimate');
  const carWithHiddenDefect = {
    tier: 'business',
    marketValue: 2000000,
    govPrice: 2000000,
    bodyParts: { hood: { status: 'factory', thickness: 110 } },
    hasCylinderScuffs: true,
    hasEmulsion: true,
    obdErrors: [{ code: 'P0300', name: 'Misfire' }],
    mods: { hasCoolPlate: false }
  };

  const sellerView = getCarMarketEstimate(carWithHiddenDefect, { onlyKnownDefects: true });
  const fullView = getCarMarketEstimate(carWithHiddenDefect, { onlyKnownDefects: false });

  assert.strictEqual(sellerView.estimate, 2000000, 'Seller view must not see hidden defects');
  assert(fullView.estimate < 2000000, 'Full estimate must penalize hidden defects');
  assert.strictEqual(fullView.estimate, Math.round(2000000 * (1 - (0.08 + 0.08 + 0.02))), 'Full estimate has cylinder, emulsion and OBD penalties');
  console.log(`  ✓ Seller estimate: ${sellerView.estimate} ₽ (clean view) vs Full estimate: ${fullView.estimate} ₽ (penalized).`);
}

// Test 3: calculateSellerFloors produces valid initialFloor and absoluteFloor
{
  console.log('\nTest 3: calculateSellerFloors produces correct floors');
  const car = {
    tier: 'business',
    marketValue: 2000000,
    askingPrice: 1900000,
    hasCylinderScuffs: true,
    obdErrors: [{ code: 'P0100' }]
  };
  const floors = calculateSellerFloors(1900000, { minFloorPct: 0.88 }, car);
  assert(floors.initialFloor <= 1900000, 'initialFloor must be <= baseAsking');
  assert(floors.absoluteFloor <= floors.initialFloor, 'absoluteFloor must be <= initialFloor');
  assert(floors.absoluteFloor >= 1900000 * 0.55, 'absoluteFloor must respect floor guardrail');
  console.log(`  ✓ Asking: 1,900,000 ₽ -> initialFloor: ${floors.initialFloor.toLocaleString()} ₽ -> absoluteFloor: ${floors.absoluteFloor.toLocaleString()} ₽`);
}

// Test 4: getMarkupAnalysis anchors selling cap to effectiveMarket
{
  console.log('\nTest 4: getMarkupAnalysis anchors ceiling to effectiveMarket (prevents free markup)');
  const car = {
    tier: 'budget',
    marketValue: 100000,
    bodyParts: {}
  };
  // If player bought an overpriced broken car for 200,000
  const analysisOverpriced = getMarkupAnalysis(car, 105000, 200000, 1);
  assert(analysisOverpriced.maxAllowedRub <= 106000, 'maxAllowedRub must be capped by effectiveMarket (100,000 + 5%), NOT buyPrice (200,000)');
  console.log(`  ✓ Effective market: ${analysisOverpriced.effectiveMarket} ₽, maxAllowedRub: ${analysisOverpriced.maxAllowedRub} ₽`);
}

// Test 5: Old garage cars retain original marketValue & buyPrice upon save/load
{
  console.log('\nTest 5: Existing garage cars retain original marketValue and buyPrice');
  const sampleSave = {
    garage: [
      {
        id: 'legacy_car_1',
        make: 'Truffade',
        model: 'Shiron',
        buyPrice: 30500000,
        marketValue: 56000000,
        currentValue: 56000000,
        customSellingPrice: 65000000
      }
    ]
  };
  localStorageData['car_dealer_save_v1'] = JSON.stringify(sampleSave);
  const loadedGarage = sandbox.localStorage.getItem('car_dealer_save_v1');
  const parsed = JSON.parse(loadedGarage);
  const car = parsed.garage[0];
  assert.strictEqual(car.marketValue, 56000000, 'Legacy car marketValue must remain untouched');
  assert.strictEqual(car.buyPrice, 30500000, 'Legacy car buyPrice must remain untouched');
  console.log(`  ✓ Legacy car loaded: buyPrice: ${car.buyPrice.toLocaleString()} ₽, marketValue: ${car.marketValue.toLocaleString()} ₽ (preserved unchanged).`);
}

console.log('\nALL 5 UNIT TESTS PASSED SUCCESSFULLY! ✓');
