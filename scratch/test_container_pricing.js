// Test script for container car economics
function getMaxMarkupForTier(tier, playerLevel = 1) {
  const baseMarkupByTier = {
    budget: 25,
    comfort: 25,
    business: 25,
    premium: 26,
    sport: 28,
    luxury: 30
  };
  const base = baseMarkupByTier[tier] || 25;
  const levelBonus = Math.min(10, Math.floor(playerLevel * 0.5));
  return base + levelBonus;
}

function getMarkupAnalysis(car, sellingPrice, baseCost, playerLevel = 1) {
  const effectiveCost = Math.max(1000, Number(baseCost) || Number(car?.agreedPrice) || Number(car?.askingPrice) || 50000);
  const marketVal = Math.max(1000, Number(car?.currentValue || car?.marketValue || car?.govPrice) || effectiveCost);
  const referenceVal = Math.max(effectiveCost, marketVal);
  const maxMarkupPct = getMaxMarkupForTier(car?.tier || car?.category || 'budget', playerLevel);
  
  const minSellFloor = Math.round((Math.min(effectiveCost, marketVal * 0.70) * 0.70) / 1000) * 1000;
  const maxAllowedRub = Math.round((referenceVal * (1 + maxMarkupPct / 100)) / 1000) * 1000;
  
  if (!sellingPrice || sellingPrice <= 0) {
    return { pct: 0, marketDiffPct: 0, status: 'empty', label: 'Укажите цену', maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
  }

  const costRoiPct = Math.round(((sellingPrice - effectiveCost) / effectiveCost) * 100);
  const marketDiffPct = Math.round(((sellingPrice - marketVal) / marketVal) * 100);

  if (sellingPrice < minSellFloor) {
    return { pct: costRoiPct, marketDiffPct, status: 'below_floor', label: 'Слишком дешево (подозрение в утиле)', maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
  }
  if (sellingPrice > maxAllowedRub) {
    return { pct: costRoiPct, marketDiffPct, status: 'overpriced', label: `⚠️ Завышена (>+${maxMarkupPct}% к рынку) — лот зависнет`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
  }
  if (sellingPrice < effectiveCost) {
    return { pct: costRoiPct, marketDiffPct, status: 'loss', label: `В минус (${costRoiPct}%) / Быстрый сброс`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
  }

  const isHighSpreadCar = marketVal > effectiveCost * 1.25;

  if (isHighSpreadCar) {
    if (marketDiffPct <= -25) {
      return { pct: costRoiPct, marketDiffPct, status: 'fast', label: `Горячий сброс ниже рынка (${marketDiffPct}%)`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
    }
    if (marketDiffPct <= 0) {
      return { pct: costRoiPct, marketDiffPct, status: 'market', label: `Рыночная цена (${marketDiffPct}%)`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
    }
    if (marketDiffPct <= maxMarkupPct * 0.6) {
      return { pct: costRoiPct, marketDiffPct, status: 'great', label: `Навар к рынку (+${marketDiffPct}%)`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
    }
    return { pct: costRoiPct, marketDiffPct, status: 'great', label: `Максимальный навар (+${marketDiffPct}% к рынку)`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
  }

  if (costRoiPct <= 5) {
    return { pct: costRoiPct, marketDiffPct, status: 'fast', label: 'Быстрый выкуп со скидкой', maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
  }
  if (costRoiPct <= maxMarkupPct * 0.6) {
    return { pct: costRoiPct, marketDiffPct, status: 'market', label: `Рыночная цена (+${costRoiPct}%)`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
  }
  return { pct: costRoiPct, marketDiffPct, status: 'great', label: `Максимальный навар (+${costRoiPct}%)`, maxAllowed: maxMarkupPct, maxAllowedRub, minSellFloor };
}

function calculateDealExposure(car, sellingPrice, baseCost) {
  const cost = Math.max(1000, Number(baseCost) || Number(car?.agreedPrice) || 50000);
  const marketVal = Math.max(1000, Number(car?.currentValue || car?.marketValue || car?.govPrice) || cost);
  
  const marketMarkupPct = ((sellingPrice - marketVal) / marketVal) * 100;
  const costMarkupPct = ((sellingPrice - cost) / cost) * 100;
  const effectiveMarkup = (cost > marketVal) ? Math.max(marketMarkupPct, costMarkupPct) : marketMarkupPct;
  
  let baseWaitSeconds = 45;
  const tier = car?.tier || car?.category || 'budget';

  const tierTimeMultiplier = {
    budget: 0.6,
    comfort: 1.0,
    business: 1.4,
    premium: 1.5,
    sport: 1.8,
    luxury: 2.8
  }[tier] || 1.0;

  if (effectiveMarkup <= -15) {
    baseWaitSeconds = 12;
  } else if (effectiveMarkup <= 0) {
    baseWaitSeconds = 25;
  } else if (effectiveMarkup <= 10) {
    baseWaitSeconds = 50;
  } else if (effectiveMarkup <= 25) {
    baseWaitSeconds = 90;
  } else {
    baseWaitSeconds = 180;
  }

  let penaltyMultiplier = 1.0;
  if (car?.mods?.audioStripped || car?.mods?.wheelsStripped || car?.strippedMods?.includes('sub') || car?.strippedMods?.includes('wheels')) {
    penaltyMultiplier += 0.35;
  }

  const estimatedSeconds = Math.round(baseWaitSeconds * tierTimeMultiplier * penaltyMultiplier);
  const maxMarkupPct = getMaxMarkupForTier(tier);

  return {
    estimatedSeconds,
    callChancePerTick: Math.min(0.85, (1 / (estimatedSeconds * 0.4))),
    isFrozen: effectiveMarkup > maxMarkupPct
  };
}

// Test vehicle from screenshot
const containerCar = {
  fullName: 'Land Titan 300 GR [Контейнерный конфискат]',
  tier: 'premium',
  buyPrice: 800000,
  currentValue: 3600000,
  marketValue: 3600000,
  repairSpent: 0,
  isContainerCar: true
};

const baseCost = containerCar.buyPrice + containerCar.repairSpent;

console.log('--- TEST 1: Analysis at 3 600 000 (Market) ---');
const an1 = getMarkupAnalysis(containerCar, 3600000, baseCost, 1);
console.log(an1);

console.log('--- TEST 2: Analysis at 4 536 000 (Max allowed +26%) ---');
const an2 = getMarkupAnalysis(containerCar, 4536000, baseCost, 1);
console.log(an2);

console.log('--- TEST 3: Analysis at 5 000 000 (Overpriced) ---');
const an3 = getMarkupAnalysis(containerCar, 5000000, baseCost, 1);
console.log(an3);

console.log('--- TEST 4: Exposure at 3 600 000 ---');
const exp1 = calculateDealExposure(containerCar, 3600000, baseCost);
console.log(exp1);

console.log('--- TEST 5: Exposure at 5 000 000 ---');
const exp2 = calculateDealExposure(containerCar, 5000000, baseCost);
console.log(exp2);

console.log('--- TEST 6: Save Migration Healing ---');
const oldClampedSavedPrice = 1008000;
const marketVal = Number(containerCar.currentValue || containerCar.marketValue) || baseCost;
const maxAllowedRub = getMarkupAnalysis(containerCar, marketVal, baseCost, 1).maxAllowedRub;
const isSquashedByBug = oldClampedSavedPrice > 0 && marketVal >= 500000 && oldClampedSavedPrice < marketVal * 0.70 && marketVal > baseCost * 1.35;
const effectiveSellingPrice = (oldClampedSavedPrice > 0 && !isSquashedByBug)
  ? Math.min(oldClampedSavedPrice, maxAllowedRub)
  : Math.round((marketVal * 1.0) / 1000) * 1000;
console.log('Healed selling price:', effectiveSellingPrice);

console.log('--- TEST 7: Normal Budget Car (Zero regression check) ---');
const normalCar = {
  fullName: 'Lada Priora',
  tier: 'budget',
  buyPrice: 150000,
  currentValue: 180000,
  marketValue: 180000,
  repairSpent: 10000
};
const normalBaseCost = normalCar.buyPrice + normalCar.repairSpent; // 160 000
console.log('Normal at 180 000 (Market):', getMarkupAnalysis(normalCar, 180000, normalBaseCost, 1));
console.log('Normal at 200 000 (High):', getMarkupAnalysis(normalCar, 200000, normalBaseCost, 1));
console.log('Normal at 250 000 (Overpriced):', getMarkupAnalysis(normalCar, 250000, normalBaseCost, 1));
console.log('Normal Exposure at 180 000:', calculateDealExposure(normalCar, 180000, normalBaseCost));
console.log('Normal Exposure at 250 000:', calculateDealExposure(normalCar, 250000, normalBaseCost));

