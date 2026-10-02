const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');

if (html.charCodeAt(0) === 0xFEFF) {
  throw new Error('BOM detected!');
}

console.log('--- TEST SUITE: СУТОЧНЫЙ РИТМ, ЭНЕРГИЯ И НОЧНОЙ АУДИТ ---');

const configMatch = html.match(/(const BALANCE_CONFIG = \{[\s\S]*?\n    \};)/);
if (!configMatch) throw new Error('BALANCE_CONFIG definition not found!');

const BALANCE_CONFIG = new Function(`${configMatch[1]}; return BALANCE_CONFIG;`)();

console.log('1. BALANCE_CONFIG Integrity Check:');
console.log('   - BASE_MAX:', BALANCE_CONFIG.ENERGY.BASE_MAX);
console.log('   - COFFEE_RESTORE:', BALANCE_CONFIG.ENERGY.COFFEE_RESTORE);
console.log('   - COFFEE_PRICE:', BALANCE_CONFIG.ENERGY.COFFEE_PRICE);
console.log('   - ADS_ENABLED:', BALANCE_CONFIG.ENERGY.ADS_ENABLED);
if (BALANCE_CONFIG.ENERGY.ADS_ENABLED !== false) throw new Error('ADS_ENABLED must be false!');

console.log('\n2. Energy Cost & Mastery Discounts Test:');
const costInspect0 = BALANCE_CONFIG.getActionEnergyCost('INSPECT_CAR', { inspectionsCount: 0 });
const costInspect15 = BALANCE_CONFIG.getActionEnergyCost('INSPECT_CAR', { inspectionsCount: 15 });
const costInspect35 = BALANCE_CONFIG.getActionEnergyCost('INSPECT_CAR', { inspectionsCount: 35 });
const costInspect75 = BALANCE_CONFIG.getActionEnergyCost('INSPECT_CAR', { inspectionsCount: 75 });
const costInspect200 = BALANCE_CONFIG.getActionEnergyCost('INSPECT_CAR', { inspectionsCount: 200 });

console.log(`   - Inspect (0 count): ${costInspect0}⚡ (Expected: 16)`);
console.log(`   - Inspect (15 count): ${costInspect15}⚡ (Expected: 14)`);
console.log(`   - Inspect (35 count): ${costInspect35}⚡ (Expected: 12)`);
console.log(`   - Inspect (75 count): ${costInspect75}⚡ (Expected: 11)`);
console.log(`   - Inspect (200 count): ${costInspect200}⚡ (Expected: 10 floor)`);
if (costInspect0 !== 16 || costInspect15 !== 14 || costInspect35 !== 12 || costInspect75 !== 11 || costInspect200 !== 10) {
  throw new Error('Inspection energy cost calculation error!');
}

const costDeal0 = BALANCE_CONFIG.getActionEnergyCost('MAKE_DEAL', { bargainsCount: 0 });
const costDeal15 = BALANCE_CONFIG.getActionEnergyCost('MAKE_DEAL', { bargainsCount: 15 });
const costDeal60 = BALANCE_CONFIG.getActionEnergyCost('MAKE_DEAL', { bargainsCount: 60 });
console.log(`   - Deal (0 count): ${costDeal0}⚡ (Expected: 12)`);
console.log(`   - Deal (15 count): ${costDeal15}⚡ (Expected: 10)`);
console.log(`   - Deal (60 count): ${costDeal60}⚡ (Expected: 6 floor)`);
if (costDeal0 !== 12 || costDeal15 !== 10 || costDeal60 !== 6) {
  throw new Error('Deal energy cost calculation error!');
}

const costRepair0 = BALANCE_CONFIG.getActionEnergyCost('REPAIR_PART', { repairsCount: 0 });
const costRepair20 = BALANCE_CONFIG.getActionEnergyCost('REPAIR_PART', { repairsCount: 20 });
const costRepair50 = BALANCE_CONFIG.getActionEnergyCost('REPAIR_PART', { repairsCount: 50 });
const partsDiscount0 = BALANCE_CONFIG.getRepairPartsDiscount({ repairsCount: 0 });
const partsDiscount20 = BALANCE_CONFIG.getRepairPartsDiscount({ repairsCount: 20 });
const partsDiscount50 = BALANCE_CONFIG.getRepairPartsDiscount({ repairsCount: 50 });
console.log(`   - Repair energy (0 count): ${costRepair0}⚡, parts discount: ${partsDiscount0 * 100}%`);
console.log(`   - Repair energy (20 count): ${costRepair20}⚡, parts discount: ${partsDiscount20 * 100}%`);
console.log(`   - Repair energy (50 count): ${costRepair50}⚡, parts discount: ${partsDiscount50 * 100}%`);
if (costRepair0 !== 20 || costRepair20 !== 16 || costRepair50 !== 12 || partsDiscount20 !== 0.10 || partsDiscount50 !== 0.20) {
  throw new Error('Repair energy/discount calculation error!');
}

console.log('\n3. Travel Logistics Calculation Test:');
const planeTravel = BALANCE_CONFIG.calculateTravel('plane', 1000);
const trainTravel = BALANCE_CONFIG.calculateTravel('train', 1000);
const carTravel = BALANCE_CONFIG.calculateTravel('car', 1000);
console.log('   - Plane (1000km):', planeTravel);
console.log('   - Train (1000km):', trainTravel);
console.log('   - Poputka (1000km):', carTravel);
if (planeTravel.energy !== 15 || trainTravel.energy < 25 || carTravel.energy < 45) {
  throw new Error('Travel calculation error!');
}

console.log('\n4. Overnight Deductions & Night Transition Test:');
const mockPlayer = {
  garageTier: 'yard',
  garageCars: [{ id: 1 }, { id: 2 }],
  bankLoan: 100000,
  subscribers: 200
};
const overnight = BALANCE_CONFIG.calculateOvernightDeductions(mockPlayer);
console.log('   - Overnight deductions for player with yard, 2 cars, 100k loan, 200 subs:');
console.log('     * Rent:', overnight.rent, '₽ (Expected: 150)');
console.log('     * Holding fee:', overnight.holdingFee, '₽ (Expected: 100 for 2 cars)');
console.log('     * Loan interest (0.8%):', overnight.loanInterest, '₽ (Expected: 800)');
console.log('     * Blog income (3₽/sub):', overnight.blogIncome, '₽ (Expected: 600)');
console.log('     * Total expenses:', overnight.totalExpenses, '₽ (Expected: 1050)');
console.log('     * Net flow:', overnight.netFlow, '₽ (Expected: 600 - 1050 = -450)');

if (overnight.rent !== 150 || overnight.holdingFee !== 100 || overnight.loanInterest !== 800 || overnight.blogIncome !== 600 || overnight.netFlow !== -450) {
  throw new Error('Overnight deductions calculation mismatch!');
}

console.log('\n5. UI Components & Symbols Verification:');
const requiredSymbols = [
  'BALANCE_CONFIG',
  'performAction',
  'handleBuyCoffee',
  'handleWatchAdForEnergy',
  'handleNightTransition',
  'handleDetailing',
  'exhaustionModal',
  'dailyReportModal',
  'dailyStats',
  'Чек перекупа',
  'Суточный финансовый аудит',
  'Закончилась энергия',
  'Лечь спать 🛏',
  'Бодрость:'
];

requiredSymbols.forEach(sym => {
  const exists = html.includes(sym);
  console.log(`   - Symbol "${sym}": ${exists ? '✓ PRESENT' : '✗ MISSING'}`);
  if (!exists) throw new Error(`Required UI symbol "${sym}" is missing in index.html!`);
});

console.log('\n✓ ВСЕ ТЕСТЫ ПРОЙДЕНЫ УСПЕШНО!');
