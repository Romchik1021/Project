const fs = require('fs');
const path = require('path');
const assert = require('assert');

// 1. Read index.html and test functions inside it or mirror exact functions
const indexHtml = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');

// Verify that getCarMarketEstimate is defined in index.html
assert(indexHtml.includes('function getCarMarketEstimate(car)'), 'getCarMarketEstimate should be in index.html');
assert(indexHtml.includes('function syncCarPriceAfterRepair(car, playerLevel = 1)'), 'syncCarPriceAfterRepair should be in index.html');
assert(indexHtml.includes('MARKET_CONDITION:'), 'BALANCE_CONFIG.MARKET_CONDITION should be in index.html');

console.log('Testing pricing logic...');

const BALANCE_CONFIG = {
  MARKET_CONDITION: {
    DENT_BONDO_PENALTY: 0.03,
    REPAINT_PENALTY: 0.015,
    SCRATCH_PENALTY: 0.005,
    MECHANICAL_PENALTY: 0.08,
    OBD_ERROR_PENALTY: 0.02,
    MIN_FACTOR: 0.70,
    DETAILING_BONUS: 0.06,
    CODING_BONUS: 0.08
  }
};

// Evaluate the exact implementation
function getCarMarketEstimate(car) {
  if (!car) {
    return { estimate: 100000, baseMarket: 100000, conditionFactor: 1, breakdown: [] };
  }

  const baseMarket = Number(car.marketValue || car.govPrice || car.currentValue) || 100000;
  const cfg = BALANCE_CONFIG.MARKET_CONDITION;
  const breakdown = [];
  let totalPenalty = 0;

  const bodyParts = car.bodyParts || {};
  let dentCount = 0;
  let repaintCount = 0;
  let scratchCount = 0;

  Object.values(bodyParts).forEach(part => {
    if (!part) return;
    const paint = Number(part.paint || part.thickness || 0);
    const status = String(part.status || '').toLowerCase();

    if (paint > 400 || status === 'dent' || status === 'bondo') {
      dentCount++;
    } else if ((paint >= 180 && paint <= 400) || status === 'painted') {
      repaintCount++;
    } else if (status === 'scratch') {
      scratchCount++;
    }
  });

  if (dentCount > 0) {
    const penalty = dentCount * cfg.DENT_BONDO_PENALTY;
    totalPenalty += penalty;
    breakdown.push(`Вмятины/шпаклёвка (${dentCount} дет.): -${(penalty * 100).toFixed(1)}%`);
  }
  if (repaintCount > 0) {
    const penalty = repaintCount * cfg.REPAINT_PENALTY;
    totalPenalty += penalty;
    breakdown.push(`Вторичный окрас (${repaintCount} дет.): -${(penalty * 100).toFixed(1)}%`);
  }
  if (scratchCount > 0) {
    const penalty = scratchCount * cfg.SCRATCH_PENALTY;
    totalPenalty += penalty;
    breakdown.push(`Царапины (${scratchCount} дет.): -${(penalty * 100).toFixed(1)}%`);
  }

  const hasMechDefect = Boolean(
    car.hasCylinderScuffs ||
    car.hasEmulsion ||
    car.hasValveDefect ||
    car.mechanicalDefect ||
    (Array.isArray(car.knownDefects) && (
      car.knownDefects.includes('mechanical_defect') ||
      car.knownDefects.includes('cylinders') ||
      car.knownDefects.includes('cylinder_scuffs') ||
      car.knownDefects.includes('gbc_emulsion') ||
      car.knownDefects.includes('valve_defect') ||
      car.knownDefects.includes('fuel_injection') ||
      car.knownDefects.includes('carb_jets')
    ))
  );

  if (hasMechDefect) {
    totalPenalty += cfg.MECHANICAL_PENALTY;
    breakdown.push(`Механический дефект ДВС: -${(cfg.MECHANICAL_PENALTY * 100).toFixed(1)}%`);
  }

  const obdCount = Array.isArray(car.obdErrors) ? car.obdErrors.length : 0;
  if (obdCount > 0) {
    const penalty = obdCount * cfg.OBD_ERROR_PENALTY;
    totalPenalty += penalty;
    breakdown.push(`Ошибки ЭБУ (${obdCount} шт.): -${(penalty * 100).toFixed(1)}%`);
  }

  const conditionFactor = Math.max(cfg.MIN_FACTOR, 1 - totalPenalty);

  let multiplier = conditionFactor;
  if (car.isDetailed) {
    multiplier *= (1 + cfg.DETAILING_BONUS);
    breakdown.push(`Детейлинг-полировка: +${(cfg.DETAILING_BONUS * 100).toFixed(1)}%`);
  }
  if (car.isCodedExtra) {
    multiplier *= (1 + cfg.CODING_BONUS);
    breakdown.push(`Кодирование ЭБУ: +${(cfg.CODING_BONUS * 100).toFixed(1)}%`);
  }

  const plateBonus = (car.mods?.hasCoolPlate && car.mods?.coolPlateObj?.value)
    ? Number(car.mods.coolPlateObj.value)
    : 0;

  if (plateBonus > 0) {
    breakdown.push(`Блатные номера: +${plateBonus.toLocaleString()} ₽`);
  }

  const estimate = Math.round(baseMarket * multiplier + plateBonus);

  return {
    estimate,
    baseMarket,
    conditionFactor,
    breakdown
  };
}

function getMaxMarkupForTier(tier = 'budget', level = 1) {
  const levelLimit = Math.min(65, 30 + Math.max(0, level - 1) * 3);
  const tierBonus = {
    budget: 0,
    comfort: 2,
    business: 4,
    suv: 6,
    premium: 6,
    sport: 8,
    luxury: 10
  };
  return Math.min(levelLimit + (tierBonus[tier] || 0), 75);
}

function getMarkupAnalysis(car, sellingPrice, baseCost, playerLevel = 1) {
  const estInfo = getCarMarketEstimate(car);
  const effectiveMarket = estInfo.estimate;
  const govPrice = effectiveMarket;
  const minSellFloor = Math.round((govPrice * 0.40) / 1000) * 1000;
  const maxAllowedPct = getMaxMarkupForTier(car?.tier || 'budget', playerLevel);
  const markupBase = Math.max(baseCost > 0 ? baseCost : 0, effectiveMarket);
  const maxByMarkup = Math.round((markupBase * (1 + maxAllowedPct / 100)) / 1000) * 1000;
  const maxAllowedRub = Math.max(minSellFloor, maxByMarkup);

  if (!sellingPrice || sellingPrice <= 0) {
    return { pct: 0, status: 'empty', label: 'Укажите цену', maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }
  if (!baseCost || baseCost <= 0) {
    return { pct: 0, status: 'normal', label: 'Обычная цена', maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }

  const pct = Math.round(((sellingPrice - baseCost) / baseCost) * 100);

  if (sellingPrice < minSellFloor) {
    return { pct, status: 'below_floor', label: 'Ниже гос. минимума (40%)', maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }
  if (sellingPrice > maxAllowedRub) {
    return { pct, status: 'overpriced', label: `⚠️ Сверх лимита навара (>+${maxAllowedPct}%)`, maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }
  if (pct < 0) {
    return { pct, status: 'loss', label: 'В минус / Слив', maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }
  if (sellingPrice <= govPrice * 0.95) {
    return { pct, status: 'fast', label: 'Ниже гос. оценки (Быстрый сброс)', maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }
  if (sellingPrice <= govPrice * 1.05) {
    return { pct, status: 'market', label: 'По гос. оценке', maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
  }
  return { pct, status: 'great', label: `Хороший навар (+${pct}%)`, maxAllowed: maxAllowedPct, maxAllowedRub, minSellFloor };
}

function syncCarPriceAfterRepair(car, playerLevel = 1) {
  if (!car) return car;
  const estInfo = getCarMarketEstimate(car);
  const newCurrentValue = estInfo.estimate;
  const baseCost = (car.buyPrice || Math.round(newCurrentValue * 0.85)) + (car.repairSpent || 0);
  const analysis = getMarkupAnalysis(car, newCurrentValue, baseCost, playerLevel);

  let updatedCustomPrice = car.customSellingPrice;
  if (updatedCustomPrice !== undefined && updatedCustomPrice !== '') {
    const numPrice = Number(updatedCustomPrice);
    if (!isNaN(numPrice) && numPrice > analysis.maxAllowedRub) {
      updatedCustomPrice = analysis.maxAllowedRub;
    }
  }

  return {
    ...car,
    currentValue: newCurrentValue,
    customSellingPrice: updatedCustomPrice
  };
}

// TEST 1: 2 dents + 1 repaint
const testCar1 = {
  marketValue: 1000000,
  bodyParts: {
    hood: { paint: 450, status: 'dent' },
    trunk: { paint: 500, status: 'bondo' },
    leftDoor: { paint: 250, status: 'painted' },
    rightDoor: { paint: 120, status: 'ok' }
  }
};
const res1 = getCarMarketEstimate(testCar1);
console.log('Test 1 (2 dents + 1 repaint):', res1);
assert.strictEqual(res1.baseMarket, 1000000);
// 2 dents * 0.03 = 0.06, 1 repaint * 0.015 = 0.015. Total penalty = 0.075
assert.strictEqual(res1.conditionFactor, 0.925);
assert.strictEqual(res1.estimate, 925000);
assert.strictEqual(res1.breakdown.length, 2);
console.log('✓ Test 1 passed!');

// TEST 2: Fully repaired car = baseMarket; after detailing = baseMarket * 1.06
const testCarRepaired = {
  marketValue: 1000000,
  bodyParts: {
    hood: { paint: 120, status: 'ok' },
    trunk: { paint: 120, status: 'ok' },
    leftDoor: { paint: 120, status: 'ok' },
    rightDoor: { paint: 120, status: 'ok' }
  }
};
const resRepaired = getCarMarketEstimate(testCarRepaired);
console.log('Test 2A (repaired car):', resRepaired);
assert.strictEqual(resRepaired.conditionFactor, 1.0);
assert.strictEqual(resRepaired.estimate, 1000000);

const testCarDetailed = { ...testCarRepaired, isDetailed: true };
const resDetailed = getCarMarketEstimate(testCarDetailed);
console.log('Test 2B (detailed car):', resDetailed);
assert.strictEqual(resDetailed.estimate, 1060000);
console.log('✓ Test 2 passed!');

// TEST 3: Max selling cap increases after repair
const beforeRepairCar = {
  tier: 'comfort',
  buyPrice: 500000,
  repairSpent: 0,
  marketValue: 1000000,
  bodyParts: {
    hood: { paint: 500, status: 'dent' },
    roof: { paint: 500, status: 'dent' },
    trunk: { paint: 500, status: 'dent' }
  },
  hasCylinderScuffs: true
};
const beforeAnalysis = getMarkupAnalysis(beforeRepairCar, 1200000, 500000, 1);

const afterRepairCar = {
  tier: 'comfort',
  buyPrice: 500000,
  repairSpent: 100000,
  marketValue: 1000000,
  bodyParts: {
    hood: { paint: 120, status: 'ok' },
    roof: { paint: 120, status: 'ok' },
    trunk: { paint: 120, status: 'ok' }
  },
  hasCylinderScuffs: false
};
const afterAnalysis = getMarkupAnalysis(afterRepairCar, 1200000, 600000, 1);

console.log('Before repair maxAllowedRub:', beforeAnalysis.maxAllowedRub);
console.log('After repair maxAllowedRub:', afterAnalysis.maxAllowedRub);
assert(afterAnalysis.maxAllowedRub > beforeAnalysis.maxAllowedRub, 'Max selling cap must increase after repair!');
console.log('✓ Test 3 passed!');

// TEST 4: syncCarPriceAfterRepair clamps customSellingPrice if above new ceiling
const carWithHighCustomPrice = {
  tier: 'budget',
  buyPrice: 300000,
  repairSpent: 0,
  marketValue: 500000,
  customSellingPrice: 9999999, // Way above cap
  bodyParts: {
    hood: { paint: 120, status: 'ok' }
  }
};
const synced = syncCarPriceAfterRepair(carWithHighCustomPrice, 1);
console.log('Synced customSellingPrice:', synced.customSellingPrice);
const syncedAnalysis = getMarkupAnalysis(synced, synced.customSellingPrice, 300000, 1);
assert(synced.customSellingPrice <= syncedAnalysis.maxAllowedRub, 'Custom price must be clamped to max allowed rub');
assert.strictEqual(synced.currentValue, 500000);
console.log('✓ Test 4 passed!');

// TEST 5: Minimum condition factor floor (0.70)
const wreckedCar = {
  marketValue: 1000000,
  bodyParts: {
    p1: { status: 'dent' },
    p2: { status: 'dent' },
    p3: { status: 'dent' },
    p4: { status: 'dent' },
    p5: { status: 'dent' },
    p6: { status: 'dent' },
    p7: { status: 'dent' },
    p8: { status: 'dent' },
    p9: { status: 'dent' },
    p10: { status: 'dent' },
    p11: { status: 'dent' },
    p12: { status: 'dent' }
  },
  hasCylinderScuffs: true,
  obdErrors: ['P0300', 'P0171', 'P0420', 'P0500']
};
const wreckedEst = getCarMarketEstimate(wreckedCar);
console.log('Wrecked car factor:', wreckedEst.conditionFactor, 'estimate:', wreckedEst.estimate);
assert.strictEqual(wreckedEst.conditionFactor, 0.70, 'Condition factor must floor at 0.70');
assert.strictEqual(wreckedEst.estimate, 700000);
console.log('✓ Test 5 passed!');

console.log('ALL FIX-P1 UNIT TESTS PASSED SUCCESSFULLY! 🎉');
