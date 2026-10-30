const fs = require('fs');
const path = require('path');
const vm = require('vm');

const htmlPath = path.join(__dirname, '..', 'index.html');
const lines = fs.readFileSync(htmlPath, 'utf8').split('\n');

const sliceLines = (start, end) => lines.slice(start - 1, end).join('\n');

// Extract pure non-JSX logic blocks directly from index.html
const code = [
  sliceLines(4189, 4480), // BALANCE_CONFIG
  sliceLines(4601, 4638), // shouldTriggerJackpot
  sliceLines(6463, 6478), // BODY_ZONE_LABELS
  sliceLines(6712, 6820), // getAllKnownDefects
  sliceLines(6821, 6886), // getDefectBaseRepairCost
  sliceLines(6887, 7161), // getCarMarketEstimate
  sliceLines(7162, 7190)  // calculateSellerFloors
].join('\n\n').replace(/\bconst\b/g, 'var');

const sandbox = {
  window: {},
  Math,
  Date,
  String,
  Number,
  Array,
  Object,
  Set,
  Map,
  JSON,
  console
};
sandbox.window = sandbox;

const vmContext = vm.createContext(sandbox);
vm.runInContext(code, vmContext);

const getCarMarketEstimate = vmContext.getCarMarketEstimate;
const shouldTriggerJackpot = vmContext.shouldTriggerJackpot;
const calculateSellerFloors = vmContext.calculateSellerFloors;
const getAllKnownDefects = vmContext.getAllKnownDefects;

let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`✓ [PASS] ${testName}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${testName} - ${details}`);
    failed++;
  }
}

console.log('====================================================');
console.log('   FULL SYSTEM QA & BALANCE AUDIT SUITE (HEADLESS)');
console.log('====================================================\n');

// ------------------------------------------------------------------
// 1. TEST getCarMarketEstimate (Repair ROI >= 1.35x)
// ------------------------------------------------------------------
console.log('--- TEST GROUP 1: Repair ROI & getCarMarketEstimate ---');
try {
  // Control Test Case: Car bought for 30 000 with defective GBC (8 000) and fender (3 500)
  // Total investments: 41 500
  const testCarUnrepaired = {
    id: 'test_car_1',
    fullName: 'Тестовый Седан 2012',
    tier: 'budget',
    buyPrice: 30000,
    repairSpent: 0,
    govPrice: 50000,
    marketValue: 50000,
    bodyParts: {
      fender_front_left: { id: 'fender_front_left', name: 'Переднее левое крыло', status: 'dent', thickness: 115 }
    },
    mechanicalDefects: [
      { id: 'gbc_gasket', type: 'engine', name: 'Пробита прокладка ГБЦ', detail: { type: 'engine' } }
    ]
  };

  const estBefore = getCarMarketEstimate(testCarUnrepaired);
  assert(estBefore && estBefore.estimate < 50000, 'getCarMarketEstimate penalizes unrestored defects', `Estimate before: ${estBefore.estimate}`);

  // After repair: defects eliminated, repairSpent = 11500
  const testCarRepaired = {
    id: 'test_car_1',
    fullName: 'Тестовый Седан 2012',
    tier: 'budget',
    buyPrice: 30000,
    repairSpent: 11500,
    govPrice: 50000,
    marketValue: 50000,
    bodyParts: {
      fender_front_left: { id: 'fender_front_left', name: 'Переднее левое крыло', status: 'factory', thickness: 115 }
    },
    mechanicalDefects: []
  };

  const estAfter = getCarMarketEstimate(testCarRepaired);
  const totalInvested = testCarRepaired.buyPrice + testCarRepaired.repairSpent; // 41500
  const repairReturn = estAfter.estimate - testCarRepaired.buyPrice; // Value added over buy price
  const repairMultiplier = repairReturn / testCarRepaired.repairSpent;

  assert(estAfter.estimate >= totalInvested, `Repaired car estimate covers all investments (${estAfter.estimate} >= ${totalInvested})`, `Got ${estAfter.estimate}`);
  assert(repairMultiplier >= 1.35, `Repair ROI multiplier >= 1.35x (Actual: ${repairMultiplier.toFixed(2)}x)`, `Multiplier: ${repairMultiplier.toFixed(2)}`);

} catch (err) {
  assert(false, 'getCarMarketEstimate execution', err.message);
}

// ------------------------------------------------------------------
// 2. TEST shouldTriggerJackpot (MREO Isolation)
// ------------------------------------------------------------------
console.log('\n--- TEST GROUP 2: MREO shouldTriggerJackpot Isolation ---');
try {
  // Scenario 1: Initial state (777 on digits, ААА on letters)
  sandbox.window.__lastSeenMreoDigits = '777';
  sandbox.window.__lastSeenMreoLetters = 'ААА';

  // Scenario 2: Player spins ONLY letters. Digits remain 777. Letters become normal 'КМТ'
  const lettersSpinNormal = {
    digits: '777',
    letters: ['К', 'М', 'Т'],
    value: 45000
  };
  const triggerLettersNormal = shouldTriggerJackpot(lettersSpinNormal);
  assert(triggerLettersNormal === false, 'shouldTriggerJackpot returns FALSE when spinning only letters with ordinary letters (digits unchanged at 777)', `Got ${triggerLettersNormal}`);

  // Scenario 3: Player spins letters, hits special series 'АМР'
  const lettersSpinSpecial = {
    digits: '777',
    letters: ['А', 'М', 'Р'],
    value: 200000
  };
  const triggerLettersSpecial = shouldTriggerJackpot(lettersSpinSpecial);
  assert(triggerLettersSpecial === true, 'shouldTriggerJackpot returns TRUE when spinning letters and hitting special series (АМР)', `Got ${triggerLettersSpecial}`);

  // Scenario 4: Player spins digits, hits 888
  sandbox.window.__lastSeenMreoDigits = '777';
  sandbox.window.__lastSeenMreoLetters = 'КМТ';
  const digitsSpinTriples = {
    digits: '888',
    letters: ['К', 'М', 'Т'],
    value: 75000
  };
  const triggerDigitsTriples = shouldTriggerJackpot(digitsSpinTriples);
  assert(triggerDigitsTriples === true, 'shouldTriggerJackpot returns TRUE when spinning digits and hitting triples (888)', `Got ${triggerDigitsTriples}`);

  // Scenario 5: Plate didn't change at all
  const triggerNoChange = shouldTriggerJackpot(digitsSpinTriples);
  assert(triggerNoChange === false, 'shouldTriggerJackpot returns FALSE when plate did not change', `Got ${triggerNoChange}`);

} catch (err) {
  assert(false, 'shouldTriggerJackpot execution', err.message);
}

// ------------------------------------------------------------------
// 3. TEST calculateSellerFloors (Price Boundaries)
// ------------------------------------------------------------------
console.log('\n--- TEST GROUP 3: calculateSellerFloors Price Boundaries ---');
try {
  const basePrice = 500000;
  const archetype = { minFloorPct: 0.85 };
  const mockCar = { tier: 'budget', marketValue: 500000, buyPrice: 400000 };

  const floors = calculateSellerFloors(basePrice, archetype, mockCar);

  assert(floors && typeof floors.initialFloor === 'number', 'calculateSellerFloors returns initialFloor', JSON.stringify(floors));
  assert(typeof floors.absoluteFloor === 'number', 'calculateSellerFloors returns absoluteFloor', JSON.stringify(floors));
  assert(floors.initialFloor <= basePrice, `initialFloor (${floors.initialFloor}) <= baseAsking (${basePrice})`);
  assert(floors.absoluteFloor <= floors.initialFloor, `absoluteFloor (${floors.absoluteFloor}) <= initialFloor (${floors.initialFloor})`);
  assert(floors.absoluteFloor >= Math.round(basePrice * 0.55), `absoluteFloor >= 55% of asking (Hard Safety Limit: ${Math.round(basePrice * 0.55)})`);

} catch (err) {
  assert(false, 'calculateSellerFloors execution', err.message);
}

// ------------------------------------------------------------------
// 4. TEST getAllKnownDefects (Deduplication)
// ------------------------------------------------------------------
console.log('\n--- TEST GROUP 4: getAllKnownDefects Deduplication ---');
try {
  const carWithDuplicates = {
    knownDefects: ['hood_dent', 'legal', 'hood_dent'], // duplicate in array
    probedParts: {
      hood: 'Шпакля 450 µm',
      fender_left: 'Завод 115 µm'
    },
    legalCheckedTiers: [1],
    hidden: {
      hasLegalBan: true // generates 'legal' defect
    }
  };

  const defectList = getAllKnownDefects(carWithDuplicates);
  assert(Array.isArray(defectList) || defectList instanceof Set, 'getAllKnownDefects returns array or set');

  const arr = Array.from(defectList);
  const uniqueCount = new Set(arr).size;
  assert(arr.length === uniqueCount, `Defects are strictly deduplicated (${arr.length} items, ${uniqueCount} unique)`, JSON.stringify(arr));
  assert(arr.includes('legal'), 'Includes legal check defect');
  assert(arr.includes('hood'), 'Includes probed hood defect');

} catch (err) {
  assert(false, 'getAllKnownDefects execution', err.message);
}

console.log('\n====================================================');
console.log(`AUDIT TEST SUMMARY: ${passed} passed, ${failed} failed.`);
console.log('====================================================');

if (failed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
